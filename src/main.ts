import './style.css';
import { GameEngine } from './game';
import { Card } from './types';
import { sounds } from './sound';

const game = new GameEngine();

// DOM References
const floorIndicator = document.getElementById('floor-indicator')!;
const soundToggleBtn = document.getElementById('btn-sound')!;
const restartRunBtn = document.getElementById('btn-restart')!;

const playerNameEl = document.getElementById('player-name')!;
const playerHpBar = document.getElementById('player-hp-bar')!;
const playerHpText = document.getElementById('player-hp-text')!;
const playerBlockBadge = document.getElementById('player-block')!;
const playerStatusBadges = document.getElementById('player-statuses')!;

const enemyNameEl = document.getElementById('enemy-name')!;
const enemyAvatarEl = document.getElementById('enemy-avatar')!;
const enemyHpBar = document.getElementById('enemy-hp-bar')!;
const enemyHpText = document.getElementById('enemy-hp-text')!;
const enemyBlockBadge = document.getElementById('enemy-block')!;
const enemyIntentEl = document.getElementById('enemy-intent')!;
const enemyStatusBadges = document.getElementById('enemy-statuses')!;

const energyText = document.getElementById('energy-value')!;
const drawCountEl = document.getElementById('draw-count')!;
const discardCountEl = document.getElementById('discard-count')!;
const endTurnBtn = document.getElementById('btn-end-turn') as HTMLButtonElement;
const handContainer = document.getElementById('hand-container')!;
const battleFeed = document.getElementById('battle-feed')!;

const modalOverlay = document.getElementById('modal-overlay')!;
const modalTitle = document.getElementById('modal-title')!;
const modalSubtitle = document.getElementById('modal-subtitle')!;
const modalBody = document.getElementById('modal-body')!;
const modalActionPrimary = document.getElementById('modal-btn-primary') as HTMLButtonElement;
const modalActionSecondary = document.getElementById('modal-btn-secondary') as HTMLButtonElement;

// Helper to get card icon based on type
function getCardIcon(card: Card): string {
  if (card.name.includes('Strike')) return '⚔️';
  if (card.name.includes('Defend') || card.name.includes('Wall') || card.name.includes('Dodge')) return '🛡️';
  if (card.name.includes('Poison') || card.name.includes('Noxious')) return '🧪';
  if (card.name.includes('Sharpen')) return '✨';
  if (card.name.includes('Expose')) return '👁️';
  if (card.name.includes('Blood')) return '🩸';
  return '⚡';
}

function renderUI() {
  // Floor & Meta
  floorIndicator.innerText = `Floor ${game.currentFloorIndex + 1} / 5: ${game.enemy.name}`;

  // Player Stats
  playerNameEl.innerText = game.player.name;
  const playerHpPct = Math.max(0, (game.player.currentHp / game.player.maxHp) * 100);
  playerHpBar.style.width = `${playerHpPct}%`;
  playerHpText.innerText = `${game.player.currentHp} / ${game.player.maxHp} HP`;

  if (game.player.block > 0) {
    playerBlockBadge.style.display = 'inline-flex';
    playerBlockBadge.innerText = `🛡️ ${game.player.block} Block`;
  } else {
    playerBlockBadge.style.display = 'none';
  }

  // Player Statuses
  playerStatusBadges.innerHTML = '';
  if (game.player.strength > 0) {
    playerStatusBadges.innerHTML += `<span class="badge badge-strength">⚔️ +${game.player.strength} Str</span>`;
  }
  if (game.player.poison > 0) {
    playerStatusBadges.innerHTML += `<span class="badge badge-poison">🧪 ${game.player.poison} Poison</span>`;
  }
  if (game.player.vulnerable > 0) {
    playerStatusBadges.innerHTML += `<span class="badge badge-vulnerable">🎯 Vulnerable (${game.player.vulnerable})</span>`;
  }

  // Enemy Stats
  enemyNameEl.innerText = game.enemy.name;
  const enemyHpPct = Math.max(0, (game.enemy.currentHp / game.enemy.maxHp) * 100);
  enemyHpBar.style.width = `${enemyHpPct}%`;
  enemyHpText.innerText = `${game.enemy.currentHp} / ${game.enemy.maxHp} HP`;

  if (game.enemy.block > 0) {
    enemyBlockBadge.style.display = 'inline-flex';
    enemyBlockBadge.innerText = `🛡️ ${game.enemy.block} Block`;
  } else {
    enemyBlockBadge.style.display = 'none';
  }

  // Enemy Intent
  const intent = game.enemy.currentIntent;
  const intentIcon = intent.type === 'ATTACK' ? '⚔️' : intent.type === 'DEFEND' ? '🛡️' : '✨';
  enemyIntentEl.innerHTML = `${intentIcon} <span>${intent.description}</span>`;

  // Enemy Statuses
  enemyStatusBadges.innerHTML = '';
  if (game.enemy.strength > 0) {
    enemyStatusBadges.innerHTML += `<span class="badge badge-strength">⚔️ +${game.enemy.strength} Str</span>`;
  }
  if (game.enemy.poison > 0) {
    enemyStatusBadges.innerHTML += `<span class="badge badge-poison">🧪 ${game.enemy.poison} Poison</span>`;
  }
  if (game.enemy.vulnerable > 0) {
    enemyStatusBadges.innerHTML += `<span class="badge badge-vulnerable">🎯 Vulnerable (${game.enemy.vulnerable})</span>`;
  }

  // Energy & Deck Piles
  energyText.innerText = `${game.player.energy} / ${game.player.maxEnergy}`;
  drawCountEl.innerText = `${game.drawPile.length}`;
  discardCountEl.innerText = `${game.discardPile.length}`;

  endTurnBtn.disabled = game.phase !== 'PLAYER_TURN';

  // Render Hand
  handContainer.innerHTML = '';
  game.hand.forEach((card, index) => {
    const cardEl = document.createElement('div');
    const canPlay = game.phase === 'PLAYER_TURN' && game.player.energy >= card.cost;
    cardEl.className = `card-item card-${card.type} ${canPlay ? '' : 'cant-play'}`;

    cardEl.innerHTML = `
      <div class="card-top">
        <span class="card-cost">${card.cost}</span>
        <span class="card-name">${card.name}</span>
      </div>
      <div class="card-art">${getCardIcon(card)}</div>
      <div class="card-desc">${card.description}</div>
      <div class="card-footer">${card.type}</div>
    `;

    cardEl.addEventListener('click', () => {
      if (canPlay) {
        game.playCard(index);
      }
    });

    handContainer.appendChild(cardEl);
  });

  // Battle Feed / Logs
  battleFeed.innerHTML = '';
  game.logs.slice(0, 4).forEach((log, i) => {
    const item = document.createElement('div');
    item.className = `feed-item ${i === 0 ? 'latest' : ''}`;
    item.innerText = log;
    battleFeed.appendChild(item);
  });

  // Modals management
  if (game.phase === 'REWARD') {
    showRewardModal();
  } else if (game.phase === 'VICTORY') {
    showVictoryModal();
  } else if (game.phase === 'DEFEAT') {
    showDefeatModal();
  } else {
    modalOverlay.style.display = 'none';
  }
}

function showRewardModal() {
  modalOverlay.style.display = 'flex';
  modalTitle.innerText = 'Combat Victory!';
  modalSubtitle.innerText = 'Choose 1 card to add to your deck, or skip to proceed:';
  modalBody.innerHTML = '';

  const cardsRow = document.createElement('div');
  cardsRow.className = 'reward-cards-row';

  game.rewardCards.forEach(card => {
    const cardEl = document.createElement('div');
    cardEl.className = `card-item card-${card.type}`;
    cardEl.style.cursor = 'pointer';
    cardEl.innerHTML = `
      <div class="card-top">
        <span class="card-cost">${card.cost}</span>
        <span class="card-name">${card.name}</span>
      </div>
      <div class="card-art">${getCardIcon(card)}</div>
      <div class="card-desc">${card.description}</div>
      <div class="card-footer">${card.type}</div>
    `;

    cardEl.addEventListener('click', () => {
      game.draftCard(card);
    });

    cardsRow.appendChild(cardEl);
  });

  modalBody.appendChild(cardsRow);

  modalActionPrimary.style.display = 'none';
  modalActionSecondary.style.display = 'inline-block';
  modalActionSecondary.innerText = 'Skip Card Reward';
  modalActionSecondary.onclick = () => game.skipReward();
}

function showVictoryModal() {
  modalOverlay.style.display = 'flex';
  modalTitle.innerText = '🏆 You Conquered the Micro-Spire!';
  modalSubtitle.innerText = 'All 5 dungeon floors have been cleared! Master strategist.';
  modalBody.innerHTML = `
    <p style="margin-bottom: 16px; color: #a8dadc;">Final Deck Size: ${game.masterDeck.length} cards | Remaining HP: ${game.player.currentHp} / ${game.player.maxHp}</p>
  `;

  modalActionSecondary.style.display = 'none';
  modalActionPrimary.style.display = 'inline-block';
  modalActionPrimary.innerText = 'Play Again (Ascend Again)';
  modalActionPrimary.onclick = () => {
    game.startNewRun();
  };
}

function showDefeatModal() {
  modalOverlay.style.display = 'flex';
  modalTitle.innerText = '💀 Defeated!';
  modalSubtitle.innerText = `You perished on Floor ${game.currentFloorIndex + 1}.`;
  modalBody.innerHTML = `
    <p style="margin-bottom: 16px; color: #ffb4a2;">The monsters of the Spire proved too fierce this time.</p>
  `;

  modalActionSecondary.style.display = 'none';
  modalActionPrimary.style.display = 'inline-block';
  modalActionPrimary.innerText = 'Try Again';
  modalActionPrimary.onclick = () => {
    game.startNewRun();
  };
}

// Visual impact effects
game.onEntityHit = (target: 'player' | 'enemy') => {
  const el = target === 'player' ? document.getElementById('player-avatar') : enemyAvatarEl;
  if (el) {
    el.classList.remove('shake');
    // Force reflow
    void el.offsetWidth;
    el.classList.add('shake');
  }
};

game.onStateChange = () => {
  renderUI();
};

// Event Listeners
endTurnBtn.addEventListener('click', () => {
  game.endTurn();
});

restartRunBtn.addEventListener('click', () => {
  if (confirm('Restart current run from Floor 1?')) {
    game.startNewRun();
  }
});

let isAudioOn = true;
soundToggleBtn.addEventListener('click', () => {
  isAudioOn = sounds.toggleSound();
  soundToggleBtn.innerText = isAudioOn ? '🔊 Sound: On' : '🔇 Sound: Off';
});

// Initial Render
renderUI();
