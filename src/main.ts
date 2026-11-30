import './style.css';
import { MagicSpireEngine } from './game';
import { Card, CreatureInstance } from './types';
import { getAllCardsList } from './cards';
import { getCardArtSvg } from './cardArt';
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
const menuSoundText = document.getElementById('menu-sound-text')!;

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

// --- Vintage Illustrated Card Renderer ---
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

  el.className = `vintage-card ${typeClass} ${rarityClass} ${castClass} ${purgeClass}`;

  const isShield = card.keywords?.includes('DEFENDER') || card.keywords?.includes('SHIELD') || (card.type === 'CREATURE' && card.power === 0);

  const typeLabel = card.type === 'CREATURE'
    ? (isShield ? `🛡️ Shield Guard • ${card.subType || 'Wall'}` : `⚔️ Creature • ${card.subType || 'Minion'}`)
    : (card.type === 'SPELL' ? `✨ Spell • ${card.subType || 'Magic'}`
    : (card.type === 'ARTIFACT' ? `🏺 Artifact • ${card.subType || 'Relic'}`
    : `🔮 ${card.type} • ${card.subType || 'Magic'}`));

  const ptHtml = card.type === 'CREATURE'
    ? (isShield
      ? `<div class="vintage-pt-plaque is-shield-plaque" title="Shield Protection (Cannot attack)">🛡️ ${card.toughness}</div>`
      : `<div class="vintage-pt-plaque" title="Power / Toughness">⚔️ ${card.power} / 🛡️ ${card.toughness}</div>`)
    : '';

  const artSvgHtml = getCardArtSvg(card.key || '', card.name);

  const keywordsPills = card.keywords && card.keywords.length > 0
    ? `<div class="vintage-keywords-row">
        ${card.keywords.map(k => {
          const isDef = k === 'DEFENDER' || k === 'SHIELD';
          return `<span class="vintage-keyword-tag ${isDef ? 'shield-tag' : ''}">${isDef ? '🛡️ SHIELD (CANNOT ATTACK)' : k}</span>`;
        }).join('')}
       </div>`
    : '';

  el.innerHTML = `
    <!-- Gilded Corner Brackets -->
    <div class="card-filigree tl">⚜</div>
    <div class="card-filigree tr">⚜</div>

    <!-- Title Banner & Mana Seal -->
    <div class="vintage-card-header">
      <span class="vintage-card-title">${card.name}</span>
      <div class="vintage-mana-seal" title="Mana Cost: ${card.manaCost}">
        <span class="mana-value">${card.manaCost}</span>
      </div>
    </div>

    <!-- Illustrated Artwork Window -->
    <div class="vintage-art-window">
      ${artSvgHtml}
    </div>

    <!-- Type Ribbon Scroll -->
    <div class="vintage-type-ribbon">
      <span class="ribbon-text">${typeLabel}</span>
    </div>

    <!-- Parchment Rules & Description Box -->
    <div class="vintage-card-textbox">
      ${keywordsPills}
      <div class="vintage-card-description">${card.description}</div>
    </div>

    <!-- Power / Toughness Crest -->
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
    buyBtn.className = 'btn-vintage-buy';
    const canAfford = engine.playerHero.gold >= (options.price || 0);
    buyBtn.disabled = !canAfford;
    buyBtn.innerHTML = `<span>${options.priceActionLabel || 'Acquire'}</span> 🪙 ${options.price}`;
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

  token.className = `creature-token vintage-token ${canAttack ? 'can-attack' : ''} ${isShield ? 'is-shield' : ''} ${isSelectedAttacker ? 'selected-attacker' : ''} ${isTapped ? 'tapped' : ''} ${isTargetable ? 'targetable' : ''}`;

  const shieldTagHtml = isShield ? '<div class="shield-tag-badge">🛡️ SHIELD (Cannot Attack)</div>' : '';
  const artSvgHtml = getCardArtSvg(creature.key || '', creature.name);

  token.innerHTML = `
    <div class="token-header">${creature.name}</div>
    <div class="token-art-window">${artSvgHtml}</div>
    <div class="token-keywords">${creature.keywords.filter(k => k !== 'DEFENDER' && k !== 'SHIELD').join(' • ') || 'Defender'}</div>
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
  arenaFloorLabel.innerText = `Sanctum ${['I', 'II', 'III', 'IV', 'V'][engine.currentFloorIndex] || engine.currentFloorIndex + 1} / V`;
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
    shopCardsGrid.innerHTML = '<p style="color: #94a3b8; font-style: italic; font-family: serif;">All arcane wares have been purchased! Restock or ascend.</p>';
  } else {
    engine.shopStock.forEach(card => {
      const cardEl = renderCardElement(card, {
        showPrice: true,
        price: card.price,
        priceActionLabel: 'Acquire',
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
  modalBtnAction.innerText = 'Close Grimoire';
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
  modalTitle.innerText = '📜 Archive of Arcane Cards & Arts';
  modalSubtitle.innerText = 'Examine all illustrated cards, their mana costs, and keywords:';
  modalTabs.style.display = 'flex';
  modalBtnAction.innerText = 'Close Archive';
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
    ? 'Select 1 card to permanently burn from your grimoire for 🪙 40:'
    : `Total Inscriptions: ${engine.masterDeck.length} Cards | Hero HP: ${engine.playerHero.currentHp}/${engine.playerHero.maxHp}`;

  openModal(
    isPurgeMode ? '🔥 Purge Card from Grimoire' : '🎴 Current Grimoire Deck',
    subtitle,
    (container) => {
      engine.masterDeck.forEach((card, index) => {
        const el = renderCardElement(card, {
          isPurgeMode,
          onClick: () => {
            if (isPurgeMode) {
              if (confirm(`Burn [${card.name}] for 🪙 40?`)) {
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
    '📖 Grimoire of Laws & Combat',
    'Ancient tenets and strategic guidance for ascending the Spire:',
    (container) => {
      container.innerHTML = `
        <div class="guide-content vintage-guide-content">
          <div class="guide-section">
            <h3>🧙‍♂️ I. The Mana Curve & Leyline Channeling</h3>
            <p>• Every card commands a distinct Mana cost (0 to 8 Mana).<br/>
            • <strong>⚡ Channel Mana:</strong> Draw ambient energy for <strong>+1 Mana FREE</strong> once each turn, or channel 10 Gold for +2 Mana!<br/>
            • <strong>Mana Crystals & Aether Surges:</strong> Play instant 0-cost mana cards for tactical burst.<br/>
            • <strong>Arcane Core:</strong> Purchase Arcane Mana Cores at the Merchant to expand your starting Max Mana permanently.</p>
          </div>
          <div class="guide-section">
            <h3>🛡️ II. Shields & Walls (Protection Only)</h3>
            <p>• <strong>Shield Guards & Walls:</strong> <em>Iron Shieldbearer</em>, <em>Stone Bulwark</em>, and <em>Ancient Treant Wall</em> <strong>CANNOT attack</strong>! Their sacred role is to guard your Hero. Adversaries must break your shields before harming your life force.<br/>
            • <strong>Shield Spells:</strong> Cast <em>Iron Shield</em> or <em>Tower Aegis</em> to summon instant Block barriers directly on your Hero.</p>
          </div>
          <div class="guide-section">
            <h3>⚔️ III. Warriors & Battlefield Clash</h3>
            <p>Summoned creatures suffer summoning sickness unless endowed with <strong>Haste</strong>. Attacking tilts the creature until next turn. <strong>Flying</strong> creatures soar over grounded shields!</p>
          </div>
          <div class="guide-section">
            <h3>🪙 IV. The Merchant Bazaar & Card Arts</h3>
            <p>Triumph over floor guardians to earn Gold. Spend gold in Grimvald's Emporium to acquire new illustrated cards, purge weak spells, or bolster your vitality.</p>
          </div>
        </div>
      `;
    }
  );
}

// --- Victory / Defeat Modals ---
function showVictoryModal() {
  openModal(
    '🏆 Sovereign of the Spire!',
    'You crushed the Dragon Overlord Nicol and inscribed your name in eternity!',
    (container) => {
      container.innerHTML = `
        <div style="text-align: center; padding: 20px;">
          <p style="font-size: 1.2rem; color: #d4af37; margin-bottom: 12px; font-family: 'Cinzel', serif;">Glorious Ascension!</p>
          <p style="color: #faedcd;">Master Grimoire: ${engine.masterDeck.length} Cards | Final Coffers: 🪙 ${engine.playerHero.gold}</p>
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
    '💀 Defeat in the Spire',
    `Your spark was extinguished on Sanctum ${engine.currentFloorIndex + 1}.`,
    (container) => {
      container.innerHTML = `
        <div style="text-align: center; padding: 20px;">
          <p style="color: #fca5a5; font-family: 'Cinzel', serif;">The ancient trials proved overwhelming. Reconstitute your spellbook and ascend anew!</p>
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
  menuSoundText.innerText = on ? 'LEYLINE AUDIO: ON' : 'LEYLINE AUDIO: MUTED';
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
  menuSoundText.innerText = on ? 'LEYLINE AUDIO: ON' : 'LEYLINE AUDIO: MUTED';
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
