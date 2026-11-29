import './style.css';
import { MagicSpireEngine } from './game';
import { Card, CreatureInstance } from './types';
import { getAllCardsList } from './cards';
import { sound } from './sound';

const engine = new MagicSpireEngine();

// Screens
const screenMainMenu = document.getElementById('screen-main-menu')!;
const screenArena = document.getElementById('screen-arena')!;
const screenShop = document.getElementById('screen-shop')!;

// Main Menu Elements
const menuBtnStart = document.getElementById('menu-btn-start')!;
const menuBtnCodex = document.getElementById('menu-btn-codex')!;
const menuBtnGuide = document.getElementById('menu-btn-guide')!;
const menuBtnSound = document.getElementById('menu-btn-sound')!;

// Arena Elements
const arenaBtnMenu = document.getElementById('arena-btn-menu')!;
const arenaFloorLabel = document.getElementById('arena-floor-label')!;
const arenaGoldText = document.getElementById('arena-gold-text')!;
const arenaBtnDeck = document.getElementById('arena-btn-deck')!;
const arenaDeckCount = document.getElementById('arena-deck-count')!;
const arenaBtnSound = document.getElementById('arena-btn-sound')!;

const activePassivesTray = document.getElementById('active-passives-tray')!;
const activePassivesList = document.getElementById('active-passives-list')!;

const enemyAvatar = document.getElementById('enemy-avatar')!;
const enemyName = document.getElementById('enemy-name')!;
const enemyHpFill = document.getElementById('enemy-hp-fill')!;
const enemyHpText = document.getElementById('enemy-hp-text')!;
const enemyBattlefield = document.getElementById('enemy-battlefield')!;

const logText = document.getElementById('log-text')!;
const btnChannelMana = document.getElementById('btn-channel-mana') as HTMLButtonElement;
const btnEndTurn = document.getElementById('btn-end-turn') as HTMLButtonElement;

const playerAvatar = document.getElementById('player-avatar')!;
const playerName = document.getElementById('player-name')!;
const playerHpFill = document.getElementById('player-hp-fill')!;
const playerHpText = document.getElementById('player-hp-text')!;
const playerShieldBadge = document.getElementById('player-shield-badge')!;
const playerShieldText = document.getElementById('player-shield-text')!;
const playerManaText = document.getElementById('player-mana-text')!;
const playerGoldStatus = document.getElementById('player-gold-status')!;
const playerBattlefield = document.getElementById('player-battlefield')!;
const playerHand = document.getElementById('player-hand')!;

// Shop Elements
const shopGoldText = document.getElementById('shop-gold-text')!;
const shopBtnDeck = document.getElementById('shop-btn-deck')!;
const shopDeckCount = document.getElementById('shop-deck-count')!;
const shopBtnProceed = document.getElementById('shop-btn-proceed')!;
const shopBtnReroll = document.getElementById('shop-btn-reroll') as HTMLButtonElement;
const shopCardsGrid = document.getElementById('shop-cards-grid')!;

const serviceBtnMana = document.getElementById('service-btn-mana') as HTMLButtonElement;
const serviceBtnPurge = document.getElementById('service-btn-purge') as HTMLButtonElement;
const serviceBtnHeal = document.getElementById('service-btn-heal') as HTMLButtonElement;
const serviceBtnMaxHp = document.getElementById('service-btn-maxhp') as HTMLButtonElement;

// Modal Elements
const modalOverlay = document.getElementById('modal-overlay')!;
const modalTitle = document.getElementById('modal-title')!;
const modalCloseBtn = document.getElementById('modal-btn-close')!;
const modalSubtitle = document.getElementById('modal-subtitle')!;
const modalTabs = document.getElementById('modal-tabs')!;
const modalBody = document.getElementById('modal-body')!;
const modalBtnAction = document.getElementById('modal-btn-action') as HTMLButtonElement;

// --- Card Renderer ---
function renderCardElement(
  card: Card,
  options: {
    canCast?: boolean;
    onClick?: () => void;
    showPrice?: boolean;
    price?: number;
    priceActionLabel?: string;
    onPriceAction?: () => void;
    isPurgeMode?: boolean;
  } = {}
): HTMLElement {
  const container = document.createElement('div');
  container.className = 'shop-card-item';

  const el = document.createElement('div');
  const typeClass = `type-${card.type.toLowerCase()}`;
  const rarityClass = `rarity-${card.rarity.toLowerCase()}`;
  const castClass = options.canCast === false ? 'cant-cast' : '';
  const purgeClass = options.isPurgeMode ? 'card-purge-prompt' : '';

  el.className = `mtg-card ${typeClass} ${rarityClass} ${castClass} ${purgeClass}`;

  const typeLabel = card.type === 'CREATURE'
    ? `Creature — ${card.subType || 'Minion'}`
    : `${card.type} — ${card.subType || 'Magic'}`;

  const ptHtml = card.type === 'CREATURE'
    ? `<div class="mtg-power-toughness">${card.power} / ${card.toughness}</div>`
    : '';

  el.innerHTML = `
    <div class="mtg-card-header">
      <span class="mtg-card-title">${card.name}</span>
      <span class="mtg-mana-cost" title="Mana Cost: ${card.manaCost}">${card.manaCost}</span>
    </div>
    <div class="mtg-card-art">${card.artEmoji}</div>
    <div class="mtg-card-typebar">${typeLabel}</div>
    <div class="mtg-card-text">${card.description}</div>
    ${ptHtml}
  `;

  if (options.onClick) {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      options.onClick!();
    });
  }

  container.appendChild(el);

  if (options.showPrice && options.onPriceAction) {
    const buyBtn = document.createElement('button');
    buyBtn.className = 'btn-buy-card';
    const canAfford = engine.playerHero.gold >= (options.price || 0);
    buyBtn.disabled = !canAfford;
    buyBtn.innerHTML = `${options.priceActionLabel || 'Buy'} 🪙 ${options.price}`;
    buyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      options.onPriceAction!();
    });
    container.appendChild(buyBtn);
  }

  return container;
}

// --- Creature Token Renderer ---
function renderCreatureToken(creature: CreatureInstance, isEnemy: boolean): HTMLElement {
  const token = document.createElement('div');
  const isSelectedAttacker = engine.selectedAttacker?.instanceId === creature.instanceId;
  const isTapped = creature.isTapped;

  // Shields / Defenders CANNOT attack, only protect
  const isShield = creature.keywords.includes('DEFENDER') || creature.keywords.includes('SHIELD') || creature.basePower === 0;
  const canAttack = !isEnemy && !isShield && !isTapped && creature.canAttack && engine.phase === 'PLAYER_TURN';

  const isTargetable = isEnemy && (
    engine.selectedAttacker !== null ||
    (engine.selectedSpellToCast !== null && engine.selectedSpellToCast.spellTarget !== 'ENEMY_HERO')
  );

  token.className = `creature-token ${canAttack ? 'can-attack' : ''} ${isShield ? 'is-shield' : ''} ${isSelectedAttacker ? 'selected-attacker' : ''} ${isTapped ? 'tapped' : ''} ${isTargetable ? 'targetable' : ''}`;

  const shieldTagHtml = isShield ? '<div class="shield-tag-badge">🛡️ SHIELD (Cannot Attack)</div>' : '';

  token.innerHTML = `
    <div class="token-header">${creature.name}</div>
    <div class="token-art">${creature.artEmoji}</div>
    <div class="token-keywords">${creature.keywords.filter(k => k !== 'DEFENDER' && k !== 'SHIELD').join(' • ') || 'Protector'}</div>
    ${shieldTagHtml}
    <div class="token-stats">${creature.power} / ${creature.currentToughness}</div>
  `;

  token.addEventListener('click', (e) => {
    e.stopPropagation();

    if (!isEnemy) {
      if (isShield) {
        engine.log(`🛡️ ${creature.name} is a Shield guard! Shields cannot attack; they absorb blows to protect your Hero.`);
        return;
      }

      if (engine.selectedSpellToCast && engine.selectedSpellToCast.spellTarget === 'FRIENDLY_CREATURE') {
        const spellIdx = engine.playerHand.indexOf(engine.selectedSpellToCast);
        if (spellIdx !== -1) {
          engine.playCardFromHand(spellIdx, creature.instanceId);
        }
        return;
      }
      engine.selectCreatureToAttack(creature);
    } else {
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

// --- Screen Switching & UI Refresh ---
function updateUI() {
  // Screen visibility
  screenMainMenu.style.display = engine.currentScreen === 'MAIN_MENU' ? 'flex' : 'none';
  screenArena.style.display = engine.currentScreen === 'ARENA' ? 'flex' : 'none';
  screenShop.style.display = engine.currentScreen === 'SHOP' ? 'flex' : 'none';

  if (engine.currentScreen === 'ARENA') {
    renderArena();
  } else if (engine.currentScreen === 'SHOP') {
    renderShop();
  }
}

function renderArena() {
  arenaFloorLabel.innerText = `Floor ${engine.currentFloorIndex + 1} / 5`;
  arenaGoldText.innerText = `${engine.playerHero.gold} Gold`;
  playerGoldStatus.innerText = `${engine.playerHero.gold}`;
  arenaDeckCount.innerText = `${engine.masterDeck.length}`;

  // Active Relics & Enchantments
  const passives = [...engine.activeArtifacts, ...engine.activeEnchantments];
  if (passives.length > 0) {
    activePassivesTray.style.display = 'flex';
    activePassivesList.innerHTML = '';
    passives.forEach(item => {
      const chip = document.createElement('div');
      chip.className = `passive-chip ${item.type.toLowerCase()}`;
      chip.title = item.description;
      chip.innerHTML = `<span>${item.artEmoji}</span> <strong>${item.name}</strong>`;
      activePassivesList.appendChild(chip);
    });
  } else {
    activePassivesTray.style.display = 'none';
  }

  // Enemy Hero
  enemyName.innerText = engine.enemyHero.name;
  enemyAvatar.innerText = engine.enemyHero.avatarEmoji;
  const enemyPct = Math.max(0, (engine.enemyHero.currentHp / engine.enemyHero.maxHp) * 100);
  enemyHpFill.style.width = `${enemyPct}%`;
  enemyHpText.innerText = `${engine.enemyHero.currentHp} / ${engine.enemyHero.maxHp} HP`;

  // Highlight enemy hero as target
  const hasTaunt = engine.enemyBoard.some(c => c.keywords.includes('TAUNT') || c.keywords.includes('DEFENDER'));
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

  // Shield Badge
  if (engine.playerHero.shield > 0) {
    playerShieldBadge.style.display = 'flex';
    playerShieldText.innerText = `${engine.playerHero.shield} Block`;
  } else {
    playerShieldBadge.style.display = 'none';
  }

  playerManaText.innerText = `${engine.playerHero.mana} / ${engine.playerHero.maxMana} Mana`;

  // Channel Mana Button
  btnChannelMana.innerText = engine.channeledThisTurn ? '⚡ Channel Mana (10 🪙)' : '⚡ Channel Mana (Free)';
  btnChannelMana.disabled = engine.phase !== 'PLAYER_TURN' || (engine.channeledThisTurn && engine.playerHero.gold < 10);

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

  // Player Hand
  playerHand.innerHTML = '';
  engine.playerHand.forEach((card, index) => {
    const canCast = engine.phase === 'PLAYER_TURN' && engine.playerHero.mana >= card.manaCost;
    const cardEl = renderCardElement(card, {
      canCast,
      onClick: () => {
        if (canCast) {
          engine.playCardFromHand(index);
        }
      }
    });
    playerHand.appendChild(cardEl);
  });

  // Combat Log & End Turn button
  logText.innerText = engine.logs[0] || 'Ready for combat.';
  btnEndTurn.disabled = engine.phase !== 'PLAYER_TURN';

  // Game End Modals
  if (engine.phase === 'VICTORY') {
    showVictoryModal();
  } else if (engine.phase === 'DEFEAT') {
    showDefeatModal();
  }
}

function renderShop() {
  shopGoldText.innerText = `${engine.playerHero.gold} Gold`;
  shopDeckCount.innerText = `${engine.masterDeck.length}`;

  // Update Merchant Services
  serviceBtnMana.disabled = engine.playerHero.gold < 40;
  serviceBtnPurge.disabled = engine.playerHero.gold < 40 || engine.masterDeck.length <= 5;
  serviceBtnHeal.disabled = engine.playerHero.gold < 25 || engine.playerHero.currentHp >= engine.playerHero.maxHp;
  serviceBtnMaxHp.disabled = engine.playerHero.gold < 45;
  shopBtnReroll.disabled = engine.playerHero.gold < 15;

  // Render Cards For Sale
  shopCardsGrid.innerHTML = '';
  if (engine.shopStock.length === 0) {
    shopCardsGrid.innerHTML = '<p style="color: #64748b; font-style: italic;">All wares sold out! Reroll or proceed.</p>';
  } else {
    engine.shopStock.forEach(card => {
      const cardEl = renderCardElement(card, {
        showPrice: true,
        price: card.price,
        priceActionLabel: 'Buy',
        onPriceAction: () => {
          engine.buyCardFromShop(card.id);
        }
      });
      shopCardsGrid.appendChild(cardEl);
    });
  }
}

// --- Modals ---
function openModal(title: string, subtitle: string, renderContent: (container: HTMLElement) => void, onOk?: () => void) {
  modalOverlay.style.display = 'flex';
  modalTitle.innerText = title;
  modalSubtitle.innerText = subtitle;
  modalTabs.style.display = 'none';
  modalBody.innerHTML = '';
  renderContent(modalBody);

  modalBtnAction.style.display = 'inline-block';
  modalBtnAction.innerText = 'Close';
  modalBtnAction.onclick = () => {
    if (onOk) onOk();
    closeModal();
  };
}

function closeModal() {
  modalOverlay.style.display = 'none';
}

modalCloseBtn.addEventListener('click', closeModal);

// --- Card Codex Modal ---
function showCardCodexModal() {
  modalOverlay.style.display = 'flex';
  modalTitle.innerText = '📜 Card Codex (Encyclopedia)';
  modalSubtitle.innerText = 'Browse cards by type, rarity, and mana cost:';
  modalTabs.style.display = 'flex';
  modalBtnAction.innerText = 'Close';
  modalBtnAction.onclick = closeModal;

  const allCards = getAllCardsList();

  function renderCategory(filter: string) {
    modalBody.innerHTML = '';
    const filtered = filter === 'ALL' ? allCards : allCards.filter(c => c.type === filter);
    filtered.forEach(card => {
      const el = renderCardElement(card);
      modalBody.appendChild(el);
    });
  }

  const tabs = modalTabs.querySelectorAll('.modal-tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.getAttribute('data-filter') || 'ALL';
      renderCategory(filter);
    });
  });

  tabs.forEach(t => t.classList.remove('active'));
  tabs[0].classList.add('active');
  renderCategory('ALL');
}

// --- Deck Viewer & Purge Modal ---
function showDeckModal(isPurgeMode: boolean = false) {
  const subtitle = isPurgeMode
    ? 'Select 1 card to burn and remove permanently from your deck for 🪙 40:'
    : `Total Cards: ${engine.masterDeck.length} | Current Hero HP: ${engine.playerHero.currentHp}/${engine.playerHero.maxHp}`;

  openModal(
    isPurgeMode ? '🔥 Purge a Card from Deck' : '🎴 Current Spellbook Deck',
    subtitle,
    (container) => {
      engine.masterDeck.forEach((card, index) => {
        const el = renderCardElement(card, {
          isPurgeMode,
          onClick: () => {
            if (isPurgeMode) {
              if (confirm(`Purge [${card.name}] for 🪙 40?`)) {
                const success = engine.purgeCardFromDeck(index, 40);
                if (success) {
                  closeModal();
                }
              }
            }
          }
        });
        container.appendChild(el);
      });
    }
  );
}

// --- How To Play Modal ---
function showHowToPlayModal() {
  openModal(
    '📖 How to Play Magic Spire',
    'Core mechanics and strategic guide to conquering the Spire:',
    (container) => {
      container.innerHTML = `
        <div class="guide-content">
          <div class="guide-section">
            <h3>🧙‍♂️ 1. Mana Curve & Getting More Mana</h3>
            <p>• Each card costs a distinct amount of Mana (0 to 8 Mana).<br/>
            • <strong>⚡ Channel Mana Button:</strong> Click the Channel Mana button in combat to gain +1 Mana for FREE once per turn, or spend 10 Gold for +2 Mana!<br/>
            • <strong>Mana Crystals & Aether Surges:</strong> Play 0-mana ramp cards from your hand for instant mana boosts.<br/>
            • <strong>Arcane Core (Merchant):</strong> In the shop, attune with Arcane Cores to permanently increase your starting Max Mana!</p>
          </div>
          <div class="guide-section">
            <h3>🛡️ 2. Shields Cannot Attack (Protection Only)</h3>
            <p>• <strong>Shield Guards & Walls:</strong> Creatures like <em>Iron Shieldbearer</em>, <em>Stone Bulwark</em>, and <em>Ancient Treant Wall</em> <strong>CANNOT attack</strong>! Their sole sacred duty is to absorb incoming enemy attacks and protect your Hero.<br/>
            • <strong>Shield Spells:</strong> Cast <em>Iron Shield</em> or <em>Tower Aegis</em> to raise Block directly on your Hero.</p>
          </div>
          <div class="guide-section">
            <h3>⚔️ 3. Creatures & Battlefield Combat</h3>
            <p>Attackers tap upon striking and must wait out summoning sickness unless they possess <strong>Haste</strong>. Flying attackers soar over grounded shields directly into enemy lines!</p>
          </div>
          <div class="guide-section">
            <h3>🪙 4. Gold & The Merchant Bazaar</h3>
            <p>Conquer bosses to earn Gold Coins. Visit the Spire Merchant to buy new cards of various mana costs, purge weak starter cards, or expand your mana capacity!</p>
          </div>
        </div>
      `;
    }
  );
}

// --- Victory / Defeat Modals ---
function showVictoryModal() {
  openModal(
    '🏆 Ascended Sovereign of the Spire!',
    'You crushed the Dragon Overlord Nicol and mastered the Arcane Spire!',
    (container) => {
      container.innerHTML = `
        <div style="text-align: center; padding: 20px;">
          <p style="font-size: 1.1rem; color: #ffd700; margin-bottom: 12px;">Glorious Victory!</p>
          <p style="color: #caf0f8;">Master Deck: ${engine.masterDeck.length} Cards | Final Gold: 🪙 ${engine.playerHero.gold}</p>
        </div>
      `;
    },
    () => {
      engine.setScreen('MAIN_MENU');
    }
  );
}

function showDefeatModal() {
  openModal(
    '💀 Defeated in the Spire',
    `Your life force was snuffed out on Floor ${engine.currentFloorIndex + 1}.`,
    (container) => {
      container.innerHTML = `
        <div style="text-align: center; padding: 20px;">
          <p style="color: #ff99a8;">The guardians of the Spire proved too fierce. Refine your deck strategy and ascend once more!</p>
        </div>
      `;
    },
    () => {
      engine.setScreen('MAIN_MENU');
    }
  );
}

// ==================== EVENT LISTENERS ====================

// Main Menu
menuBtnStart.addEventListener('click', () => {
  engine.startNewRun();
});

menuBtnCodex.addEventListener('click', () => {
  showCardCodexModal();
});

menuBtnGuide.addEventListener('click', () => {
  showHowToPlayModal();
});

menuBtnSound.addEventListener('click', () => {
  const on = sound.toggle();
  menuBtnSound.innerText = on ? '🔊 Sound: On' : '🔇 Sound: Off';
  arenaBtnSound.innerText = on ? '🔊 Audio' : '🔇 Mute';
});

// Arena
arenaBtnMenu.addEventListener('click', () => {
  if (confirm('Return to Main Menu? Current run progress will be reset.')) {
    engine.setScreen('MAIN_MENU');
  }
});

arenaBtnDeck.addEventListener('click', () => {
  showDeckModal(false);
});

arenaBtnSound.addEventListener('click', () => {
  const on = sound.toggle();
  arenaBtnSound.innerText = on ? '🔊 Audio' : '🔇 Mute';
  menuBtnSound.innerText = on ? '🔊 Sound: On' : '🔇 Sound: Off';
});

btnChannelMana.addEventListener('click', () => {
  engine.channelMana();
});

btnEndTurn.addEventListener('click', () => {
  engine.endTurn();
});

// Direct Hero Target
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

// Shop Actions
shopBtnDeck.addEventListener('click', () => {
  showDeckModal(false);
});

shopBtnReroll.addEventListener('click', () => {
  engine.rerollShop(15);
});

serviceBtnMana.addEventListener('click', () => {
  engine.buyManaCapacity(40);
});

serviceBtnPurge.addEventListener('click', () => {
  showDeckModal(true);
});

serviceBtnHeal.addEventListener('click', () => {
  engine.buyHealthRestoration(10, 25);
});

serviceBtnMaxHp.addEventListener('click', () => {
  engine.buyMaxHpBoost(5, 45);
});

shopBtnProceed.addEventListener('click', () => {
  engine.leaveShopAndProceed();
});

// Engine event hook
engine.onStateChange = () => {
  updateUI();
};

// Initial Render
updateUI();
