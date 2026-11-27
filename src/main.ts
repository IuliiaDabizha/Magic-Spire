import './style.css';
import { MagicSpireEngine } from './game';
import { Card, CreatureInstance } from './types';
import { sound } from './sound';

const engine = new MagicSpireEngine();

// DOM elements
const floorLabel = document.getElementById('floor-label')!;
const btnSound = document.getElementById('btn-sound')!;
const btnRestart = document.getElementById('btn-restart')!;

const enemyAvatar = document.getElementById('enemy-avatar')!;
const enemyName = document.getElementById('enemy-name')!;
const enemyHpFill = document.getElementById('enemy-hp-fill')!;
const enemyHpText = document.getElementById('enemy-hp-text')!;
const enemyBattlefield = document.getElementById('enemy-battlefield')!;

const logText = document.getElementById('log-text')!;
const btnEndTurn = document.getElementById('btn-end-turn') as HTMLButtonElement;

const playerAvatar = document.getElementById('player-avatar')!;
const playerName = document.getElementById('player-name')!;
const playerHpFill = document.getElementById('player-hp-fill')!;
const playerHpText = document.getElementById('player-hp-text')!;
const playerManaText = document.getElementById('player-mana-text')!;
const playerBattlefield = document.getElementById('player-battlefield')!;
const playerHand = document.getElementById('player-hand')!;

const modalOverlay = document.getElementById('modal-overlay')!;
const modalTitle = document.getElementById('modal-title')!;
const modalSubtitle = document.getElementById('modal-subtitle')!;
const modalBody = document.getElementById('modal-body')!;
const modalBtnSkip = document.getElementById('modal-btn-skip') as HTMLButtonElement;
const modalBtnAction = document.getElementById('modal-btn-action') as HTMLButtonElement;

function renderMTGCardElement(card: Card, canCast: boolean, onCardClick: () => void): HTMLElement {
  const el = document.createElement('div');
  el.className = `mtg-card ${canCast ? '' : 'cant-cast'}`;

  const typeLabel = card.type === 'CREATURE'
    ? `Creature — ${card.subType || 'Minion'}`
    : `Spell — ${card.subType || 'Instant'}`;

  const ptHtml = card.type === 'CREATURE'
    ? `<div class="mtg-power-toughness">${card.power} / ${card.toughness}</div>`
    : '';

  el.innerHTML = `
    <div class="mtg-card-header">
      <span class="mtg-card-title">${card.name}</span>
      <span class="mtg-mana-cost">${card.manaCost}</span>
    </div>
    <div class="mtg-card-art">${card.artEmoji}</div>
    <div class="mtg-card-typebar">${typeLabel}</div>
    <div class="mtg-card-text">${card.description}</div>
    ${ptHtml}
  `;

  el.addEventListener('click', (e) => {
    e.stopPropagation();
    onCardClick();
  });

  return el;
}

function renderCreatureToken(creature: CreatureInstance, isEnemy: boolean): HTMLElement {
  const token = document.createElement('div');
  const isSelectedAttacker = engine.selectedAttacker?.instanceId === creature.instanceId;
  const isTapped = creature.isTapped;
  const canAttack = !isEnemy && !isTapped && creature.canAttack && engine.phase === 'PLAYER_TURN';

  // Determine if this creature is a valid target
  const isTargetable = isEnemy && (
    engine.selectedAttacker !== null ||
    (engine.selectedSpellToCast !== null && engine.selectedSpellToCast.spellTarget !== 'ENEMY_HERO')
  );

  token.className = `creature-token ${canAttack ? 'can-attack' : ''} ${isSelectedAttacker ? 'selected-attacker' : ''} ${isTapped ? 'tapped' : ''} ${isTargetable ? 'targetable' : ''}`;

  token.innerHTML = `
    <div class="token-header">${creature.name}</div>
    <div class="token-art">${creature.artEmoji}</div>
    <div class="token-keywords">${creature.keywords.join(' • ') || 'Standard'}</div>
    <div class="token-stats">${creature.power} / ${creature.currentToughness}</div>
  `;

  token.addEventListener('click', (e) => {
    e.stopPropagation();

    // Friendly creature click: select attacker or spell target
    if (!isEnemy) {
      if (engine.selectedSpellToCast && engine.selectedSpellToCast.spellTarget === 'FRIENDLY_CREATURE') {
        const spellIdx = engine.playerHand.indexOf(engine.selectedSpellToCast);
        if (spellIdx !== -1) {
          engine.playCardFromHand(spellIdx, creature.instanceId);
        }
        return;
      }
      engine.selectCreatureToAttack(creature);
    } else {
      // Enemy creature click: attack target or spell target
      if (engine.selectedSpellToCast) {
        const spellIdx = engine.playerHand.indexOf(engine.selectedSpellToCast);
        if (spellIdx !== -1) {
          engine.playCardFromHand(spellIdx, creature.instanceId);
        }
        return;
      }
      if (engine.selectedAttacker) {
        engine.executeAttack(creature);
      }
    }
  });

  return token;
}

function updateUI() {
  floorLabel.innerText = `Floor ${engine.currentFloorIndex + 1} / 5`;

  // Enemy Hero
  enemyName.innerText = engine.enemyHero.name;
  enemyAvatar.innerText = engine.enemyHero.avatarEmoji;
  const enemyPct = Math.max(0, (engine.enemyHero.currentHp / engine.enemyHero.maxHp) * 100);
  enemyHpFill.style.width = `${enemyPct}%`;
  enemyHpText.innerText = `${engine.enemyHero.currentHp} / ${engine.enemyHero.maxHp} HP`;

  // Highlight enemy hero as target if attacker selected
  const hasTaunt = engine.enemyBoard.some(c => c.keywords.includes('TAUNT'));
  const attackerCanHitHero = engine.selectedAttacker && (!hasTaunt || engine.selectedAttacker.keywords.includes('FLYING'));
  const spellCanHitHero = engine.selectedSpellToCast && (engine.selectedSpellToCast.spellTarget === 'ANY' || engine.selectedSpellToCast.spellTarget === 'ENEMY_HERO');

  if (attackerCanHitHero || spellCanHitHero) {
    enemyAvatar.classList.add('targetable');
  } else {
    enemyAvatar.classList.remove('targetable');
  }

  // Player Hero
  playerName.innerText = engine.playerHero.name;
  playerAvatar.innerText = engine.playerHero.avatarEmoji;
  const playerPct = Math.max(0, (engine.playerHero.currentHp / engine.playerHero.maxHp) * 100);
  playerHpFill.style.width = `${playerPct}%`;
  playerHpText.innerText = `${engine.playerHero.currentHp} / ${engine.playerHero.maxHp} HP`;
  playerManaText.innerText = `${engine.playerHero.mana} / ${engine.playerHero.maxMana} Mana`;

  // Enemy Battlefield
  enemyBattlefield.querySelectorAll('.creature-token').forEach(el => el.remove());
  engine.enemyBoard.forEach(c => {
    enemyBattlefield.appendChild(renderCreatureToken(c, true));
  });

  // Player Battlefield
  playerBattlefield.querySelectorAll('.creature-token').forEach(el => el.remove());
  engine.playerBoard.forEach(c => {
    playerBattlefield.appendChild(renderCreatureToken(c, false));
  });

  // Hand
  playerHand.innerHTML = '';
  engine.playerHand.forEach((card, index) => {
    const canCast = engine.phase === 'PLAYER_TURN' && engine.playerHero.mana >= card.manaCost;
    const cardEl = renderMTGCardElement(card, canCast, () => {
      if (canCast) {
        engine.playCardFromHand(index);
      }
    });
    playerHand.appendChild(cardEl);
  });

  // Combat Log & End Turn
  logText.innerText = engine.logs[0] || 'Ready for combat.';
  btnEndTurn.disabled = engine.phase !== 'PLAYER_TURN';

  // Modals
  if (engine.phase === 'REWARD') {
    showRewardModal();
  } else if (engine.phase === 'VICTORY') {
    showVictoryModal();
  } else if (engine.phase === 'DEFEAT') {
    showDefeatModal();
  } else {
    modalOverlay.style.display = 'none';
  }
}

function showRewardModal() {
  modalOverlay.style.display = 'flex';
  modalTitle.innerText = 'Floor Conquered!';
  modalSubtitle.innerText = 'Draft 1 spell or creature into your permanent deck:';
  modalBody.innerHTML = '';

  engine.rewardCards.forEach(card => {
    const cardEl = renderMTGCardElement(card, true, () => {
      engine.draftRewardCard(card);
    });
    modalBody.appendChild(cardEl);
  });

  modalBtnSkip.style.display = 'inline-block';
  modalBtnSkip.innerText = 'Skip Reward';
  modalBtnSkip.onclick = () => engine.skipReward();

  modalBtnAction.style.display = 'none';
}

function showVictoryModal() {
  modalOverlay.style.display = 'flex';
  modalTitle.innerText = '🏆 The Spire is Conquered!';
  modalSubtitle.innerText = 'You defeated the Elder Dragon Nicol and ascended to legendary Archmage!';
  modalBody.innerHTML = `<p style="font-size: 1rem; color: #caf0f8;">Master Deck: ${engine.masterDeck.length} cards | Remaining HP: ${engine.playerHero.currentHp} / ${engine.playerHero.maxHp}</p>`;

  modalBtnSkip.style.display = 'none';
  modalBtnAction.style.display = 'inline-block';
  modalBtnAction.innerText = 'Ascend Again (New Run)';
  modalBtnAction.onclick = () => engine.startNewRun();
}

function showDefeatModal() {
  modalOverlay.style.display = 'flex';
  modalTitle.innerText = '💀 Defeated';
  modalSubtitle.innerText = `You fell on Floor ${engine.currentFloorIndex + 1}.`;
  modalBody.innerHTML = '<p style="color: #ff99a8;">Your life force was exhausted by the creatures of the Spire.</p>';

  modalBtnSkip.style.display = 'none';
  modalBtnAction.style.display = 'inline-block';
  modalBtnAction.innerText = 'Try Again';
  modalBtnAction.onclick = () => engine.startNewRun();
}

// Event Listeners
btnEndTurn.addEventListener('click', () => {
  engine.endTurn();
});

btnRestart.addEventListener('click', () => {
  if (confirm('Restart run from Floor 1?')) {
    engine.startNewRun();
  }
});

btnSound.addEventListener('click', () => {
  const on = sound.toggle();
  btnSound.innerText = on ? '🔊 Audio: On' : '🔇 Audio: Off';
});

// Attacking enemy hero directly
enemyAvatar.addEventListener('click', () => {
  if (engine.selectedSpellToCast && (engine.selectedSpellToCast.spellTarget === 'ANY' || engine.selectedSpellToCast.spellTarget === 'ENEMY_HERO')) {
    const idx = engine.playerHand.indexOf(engine.selectedSpellToCast);
    if (idx !== -1) {
      engine.playCardFromHand(idx, 'enemy_hero');
    }
    return;
  }
  if (engine.selectedAttacker) {
    engine.executeAttack('enemy_hero');
  }
});

engine.onStateChange = () => {
  updateUI();
};

// Initial Render
updateUI();
