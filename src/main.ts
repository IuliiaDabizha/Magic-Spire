import { FLOOR_BOSSES } from './enemies';
import { clearRun, readRun, writeRun } from './save';
import { DIFFICULTIES, unlockedTier, unlockTier } from './difficulty';
import './style.css';
import { MagicSpireEngine, SPARK_MAX, ULTIMATES } from './game';
import { music } from './music';
import { Card, CreatureInstance, HeroState } from './types';
import { getAllCardsList, HERO_CLASSES } from './cards';
import { getCardArtSvg, preloadCardArtwork } from './cardArt';
import { sound } from './sound';
import { initAmbientParticles } from './ambient';
import { auth, AVATAR_OPTIONS, NAME_MAX } from './auth';

const engine = new MagicSpireEngine();
let handIsStowed = false;
let wasArenaScreen = false;

// Global Header Elements
const headerBrandBtn = document.getElementById('header-brand-btn')!;
const headerCenterStats = document.getElementById('header-center-stats')!;
const globalFloorLabel = document.getElementById('global-floor-label')!;
const globalHpLabel = document.getElementById('global-hp-label')!;
const globalGoldLabel = document.getElementById('global-gold-label')!;
const globalDeckLabel = document.getElementById('global-deck-label')!;

const headerPlayerAvatar = document.getElementById('header-player-avatar') as HTMLImageElement;
const headerPlayerName = document.getElementById('header-player-name')!;
const headerPlayerScore = document.getElementById('header-player-score')!;
const headerBtnAccount = document.getElementById('header-btn-account')!;
const headerBtnLeaderboard = document.getElementById('header-btn-leaderboard')!;
const headerBtnAuth = document.getElementById('header-btn-auth')!;

const menuUserDisplay = document.getElementById('menu-user-display')!;
const menuBtnSwitchUser = document.getElementById('menu-btn-switch-user')!;
const menuBtnScores = document.getElementById('menu-btn-scores')!;

// Auth Modal Elements
const modalAuth = document.getElementById('modal-auth')!;
const modalAuthClose = document.getElementById('modal-auth-close')!;
const authModalTitle = document.getElementById('auth-modal-title')!;
const authModalContent = document.getElementById('auth-modal-content')!;
const authTabProfile = document.getElementById('auth-tab-profile')!;
const authTabSwitch = document.getElementById('auth-tab-switch')!;
const authTabLeaderboard = document.getElementById('auth-tab-leaderboard')!;

// Screens
const screenMainMenu = document.getElementById('screen-main-menu')!;
const screenClassSelect = document.getElementById('screen-class-select')!;
const screenMap = document.getElementById('screen-map')!;
const screenArena = document.getElementById('screen-arena')!;
const screenShop = document.getElementById('screen-shop')!;
const screenCampfire = document.getElementById('screen-campfire')!;

// Main Menu Elements
const menuBtnStart = document.getElementById('menu-btn-start')!;
const menuBtnContinue = document.getElementById('menu-btn-continue')!;
const tierPicker = document.getElementById('tier-picker')!;
const menuBtnCodex = document.getElementById('menu-btn-codex')!;
const menuBtnGuide = document.getElementById('menu-btn-guide')!;
const menuBtnSound = document.getElementById('menu-btn-sound')!;
const menuSoundText = document.getElementById('menu-sound-text')!;

// Class Select Elements
const classCardsContainer = document.getElementById('class-cards-container')!;
const classBtnBack = document.getElementById('class-btn-back')!;

// Map Elements
const mapFloorLabel = document.getElementById('map-floor-label')!;
const mapGoldText = document.getElementById('map-gold-text')!;
const mapHpText = document.getElementById('map-hp-text')!;
const mapDeckCount = document.getElementById('map-deck-count')!;
const mapBtnDeck = document.getElementById('map-btn-deck')!;
const mapBtnMenu = document.getElementById('map-btn-menu')!;
const mapPassivesTray = document.getElementById('map-passives-tray')!;
const mapPassivesList = document.getElementById('map-passives-list')!;
const mapSanctumNum = document.getElementById('map-sanctum-num')!;
const mapNodesContainer = document.getElementById('map-nodes-container')!;
const mapPathsSvg = document.getElementById('map-paths-svg') as SVGSVGElement | null;

// Campfire Elements
const campfireHealPreview = document.getElementById('campfire-heal-preview')!;
const campfireBtnRest = document.getElementById('campfire-btn-rest') as HTMLButtonElement;
const campfireBtnForge = document.getElementById('campfire-btn-forge') as HTMLButtonElement;

// Arena Elements
const arenaGrandChamber = document.getElementById('arena-grand-chamber');
const arenaTurnBanner = document.getElementById('arena-turn-banner');
const arenaBtnMenu = document.getElementById('arena-btn-menu')!;
const arenaFloorLabel = document.getElementById('arena-floor-label')!;
const arenaGoldText = document.getElementById('arena-gold-text')!;
const arenaBtnDeck = document.getElementById('arena-btn-deck')!;
const arenaDeckCount = document.getElementById('arena-deck-count')!;
const arenaBtnSound = document.getElementById('arena-btn-sound')!;

const activePassivesTray = document.getElementById('active-passives-tray')!;
const activePassivesList = document.getElementById('active-passives-list')!;

const enemyAvatar = document.getElementById('enemy-avatar')!;
const enemyHeroBanner = document.getElementById('enemy-hero-banner');
const enemyName = document.getElementById('enemy-name')!;
const enemyHpFill = document.getElementById('enemy-hp-fill')!;
const enemyHpText = document.getElementById('enemy-hp-text')!;
const enemyBattlefield = document.getElementById('enemy-battlefield')!;
const enemyEnrageBadge = document.getElementById('enemy-enrage-badge')!;
const enemyShieldBadge = document.getElementById('enemy-shield-badge')!;
const enemyShieldText = document.getElementById('enemy-shield-text')!;
const enemyRoleLabel = document.getElementById('enemy-role-label');

const combatTargetHint = document.getElementById('combat-target-hint');
const logText = document.getElementById('log-text')!;
const btnChannelMana = document.getElementById('btn-channel-mana') as HTMLButtonElement;
const btnEndTurn = document.getElementById('btn-end-turn') as HTMLButtonElement;
const btnToggleHand = document.getElementById('btn-toggle-hand') as HTMLButtonElement;
const arenaBottomDock = document.getElementById('arena-bottom-dock')!;
const handStowedMessage = document.getElementById('hand-stowed-message')!;

const playerAvatar = document.getElementById('player-avatar')!;
const playerHeroBanner = document.getElementById('player-hero-banner');
const playerName = document.getElementById('player-name')!;
const playerHpFill = document.getElementById('player-hp-fill')!;
const playerHpText = document.getElementById('player-hp-text')!;
const playerShieldBadge = document.getElementById('player-shield-badge')!;
const playerShieldText = document.getElementById('player-shield-text')!;
const playerManaText = document.getElementById('player-mana-text')!;
const playerGoldStatus = document.getElementById('player-gold-status')!;
const playerBattlefield = document.getElementById('player-battlefield')!;
const playerHand = document.getElementById('player-hand')!;
const arenaLibraryCount = document.getElementById('arena-library-count');
const arenaGraveyardCount = document.getElementById('arena-graveyard-count');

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

// General Modal Elements
const modalOverlay = document.getElementById('modal-overlay')!;
const modalTitle = document.getElementById('modal-title')!;
const modalCloseBtn = document.getElementById('modal-btn-close')!;
const modalSubtitle = document.getElementById('modal-subtitle')!;
const modalTabs = document.getElementById('modal-tabs')!;
const modalBody = document.getElementById('modal-body')!;
const modalBtnAction = document.getElementById('modal-btn-action') as HTMLButtonElement;

// Shrine Event Modal Elements
const modalEvent = document.getElementById('modal-event')!;
const eventIcon = document.getElementById('event-icon');
const eventTitle = document.getElementById('event-title')!;
const eventNarration = document.getElementById('event-narration')!;
const eventChoicesContainer = document.getElementById('event-choices-container')!;
const eventResultBox = document.getElementById('event-result-box')!;
const eventResultText = document.getElementById('event-result-text')!;
const eventBtnContinue = document.getElementById('event-btn-continue')!;

// Custom Confirm / Prompt Dialog Elements
const modalConfirm = document.getElementById('modal-confirm')!;
const confirmTitle = document.getElementById('confirm-title')!;
const confirmMessage = document.getElementById('confirm-message')!;
const confirmPromptInput = document.getElementById('confirm-prompt-input') as HTMLInputElement;
const confirmBtnCancel = document.getElementById('confirm-btn-cancel') as HTMLButtonElement;
const confirmBtnOk = document.getElementById('confirm-btn-ok') as HTMLButtonElement;

const enemyIntent = document.getElementById('enemy-intent')!;
const enemyStatus = document.getElementById('enemy-status')!;
const playerStatus = document.getElementById('player-status')!;
const btnUltimate = document.getElementById('btn-ultimate') as HTMLButtonElement;

// Floating Layer
const floatingLayer = document.getElementById('floating-effects-layer')!;

// --- Animation & Run Outcome State ---
let prevPlayerBoardIds = new Set<string>();
let prevEnemyBoardIds = new Set<string>();
let prevTappedIds = new Set<string>();
let prevTurnNumber = -1;
let prevCombatPhase = '';
let prevEncounterKey = '';
let turnBannerTimeout: number | null = null;
let lastMapNodeElements = new Map<string, HTMLElement>();
let outcomeRecordedForRun = false;

// --- In-Game Confirm / Prompt Helper (replaces window.confirm / window.prompt / window.alert) ---
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);

function showConfirmDialog(options: {
  title: string;
  message: string;
  okLabel?: string;
  cancelLabel?: string | null;
  withInput?: boolean;
  defaultValue?: string;
  onConfirm: (value?: string) => void;
}) {
  confirmTitle.innerText = options.title;
  confirmMessage.innerText = options.message;
  confirmBtnOk.innerText = options.okLabel || 'Confirm';

  if (options.cancelLabel === null) {
    confirmBtnCancel.style.display = 'none';
  } else {
    confirmBtnCancel.style.display = 'inline-flex';
    confirmBtnCancel.innerText = options.cancelLabel || 'Cancel';
  }

  if (options.withInput) {
    confirmPromptInput.style.display = 'block';
    confirmPromptInput.maxLength = NAME_MAX;
    confirmPromptInput.value = options.defaultValue || '';
    window.setTimeout(() => confirmPromptInput.focus(), 40);
  } else {
    confirmPromptInput.style.display = 'none';
  }

  modalConfirm.style.display = 'flex';

  const close = () => {
    modalConfirm.style.display = 'none';
  };

  confirmBtnCancel.onclick = close;
  confirmBtnOk.onclick = () => {
    const val = confirmPromptInput.value;
    close();
    options.onConfirm(options.withInput ? val : undefined);
  };
}

function getEnemyPortraitUrl(enemy: HeroState): string {
  if (enemy.avatarUrl) return enemy.avatarUrl;
  const n = (enemy.name || '').toLowerCase();
  if (n.includes('goblin')) return '/art/goblin_scout.png';
  if (n.includes('dryad')) return '/portraits/boss_malakor.png?v=pix';
  if (n.includes('crypt') || n.includes('revenant')) return '/art/ancient_lich.png';
  if (n.includes('automaton') || n.includes('sentry')) return '/art/obsidian_golem.png';
  if (n.includes('gorgon')) return '/art/deadly_recluse.png';
  if (n.includes('centurion') || n.includes('ironclad')) return '/art/iron_shieldbearer.png';
  if (n.includes('drake')) return '/art/shivan_hellkite.png';
  return '/portraits/boss_krenko.png?v=pix';
}

function triggerTransientClass(el: Element | null, className: string, ms: number = 420) {
  if (!el) return;
  el.classList.remove(className);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(className);
  window.setTimeout(() => el.classList.remove(className), ms);
}

function showTurnBanner(label: string, variant: 'player' | 'enemy' | 'start') {
  if (!arenaTurnBanner) return;
  if (turnBannerTimeout) window.clearTimeout(turnBannerTimeout);
  arenaTurnBanner.innerText = label;
  arenaTurnBanner.className = `arena-turn-banner banner-${variant}`;
  arenaTurnBanner.style.display = 'flex';
  turnBannerTimeout = window.setTimeout(() => {
    if (arenaTurnBanner) arenaTurnBanner.style.display = 'none';
  }, 1150);
}

// --- Classic Physical CCG Card Renderer ---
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
    isForgeMode?: boolean;
    isSelected?: boolean;
  } = {}
): HTMLElement {
  const container = document.createElement('div');
  container.className = 'shop-card-item';

  const el = document.createElement('div');
  const typeClass = `type-${card.type.toLowerCase()}`;
  const rarityClass = `rarity-${card.rarity.toLowerCase()}`;
  const castClass = options.canCast === false ? 'cant-cast' : '';
  const purgeClass = options.isPurgeMode ? 'card-purge-prompt' : '';
  const forgeClass = options.isForgeMode ? 'card-forge-prompt' : '';
  const upgradedClass = card.isUpgraded ? 'is-upgraded' : '';
  const selectedClass = options.isSelected ? 'selected-spell' : '';

  el.className = `vintage-card ${typeClass} ${rarityClass} ${castClass} ${purgeClass} ${forgeClass} ${upgradedClass} ${selectedClass}`;
  const cardDetails = [
    card.name,
    card.description,
    card.keywords?.length ? `Keywords: ${card.keywords.join(', ')}` : '',
    card.type === 'CREATURE' ? `${card.power ?? 0} Power / ${card.toughness ?? 0} Toughness` : ''
  ].filter(Boolean).join('\n');
  el.title = cardDetails;
  el.setAttribute('aria-label', cardDetails);

  const baseTypeName = card.type === 'CREATURE' ? 'Creature'
    : card.type === 'SPELL' ? 'Spell'
    : card.type === 'ARTIFACT' ? 'Artifact'
    : card.type === 'ENCHANTMENT' ? 'Enchantment'
    : card.type === 'POTION' ? 'Potion'
    : card.type === 'WARD' ? 'Ward'
    : 'Card';

  const fullTypeDisplay = card.subType && card.subType.toLowerCase() !== baseTypeName.toLowerCase()
    ? `${baseTypeName} — ${card.subType}`
    : baseTypeName;

  const typeIconSrc = card.type === 'CREATURE'
    ? '/icons/sword.png'
    : (card.type === 'ARTIFACT' || card.type === 'ENCHANTMENT'
      ? '/icons/shield.png'
      : '/icons/mana.png');

  const typeLabel = `<img src="${typeIconSrc}" class="card-type-icon" alt="" /> <span>${fullTypeDisplay}</span>`;

  const ptHtml = card.type === 'CREATURE'
    ? `<div class="vintage-pt-plaque" title="Power / Toughness"><img src="/icons/sword.png" class="plaque-icon" alt="" /> ${card.power} <span class="plaque-divider">/</span> <img src="/icons/shield.png" class="plaque-icon" alt="" /> ${card.toughness}</div>`
    : '';

  const artSvgHtml = getCardArtSvg(card.key || '', card.name, card.imageUrl);

  const displayKeywords = (card.keywords || []).filter(k => k !== 'DEFENDER' && k !== 'SHIELD');

  const keywordsPills = displayKeywords.length > 0
    ? `<div class="vintage-keywords-row">
        ${displayKeywords.map(k => `<span class="vintage-keyword-tag">${k}</span>`).join('')}
       </div>`
    : '';

  const upgradedBadge = card.isUpgraded
    ? `<div class="ensorcelled-star-crest" title="Ensorcelled (+)">+UPG</div>`
    : '';

  el.innerHTML = `
    ${upgradedBadge}

    <div class="vintage-card-header">
      <span class="vintage-card-title ${card.isUpgraded ? 'gold-title' : ''}">${card.name}</span>
      <div class="vintage-mana-seal" title="Mana Cost: ${card.manaCost}">
        <span class="mana-value">${card.manaCost}</span>
      </div>
    </div>

    <div class="vintage-art-window">
      ${artSvgHtml}
    </div>

    <div class="vintage-type-ribbon">
      <span class="ribbon-text">${typeLabel}</span>
    </div>

    <div class="vintage-card-textbox">
      ${keywordsPills}
      <div class="vintage-card-description">${card.description}</div>
    </div>

    ${ptHtml}
  `;

  if (options.onClick) {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      options.onClick!();
    });
  }

  container.appendChild(el);

  if (options.showPrice && options.price !== undefined) {
    const buyBtn = document.createElement('button');
    buyBtn.className = 'btn-vintage-buy';
    const canAfford = engine.playerHero.gold >= options.price;
    buyBtn.disabled = !canAfford;
    buyBtn.innerHTML = `<span>${options.priceActionLabel || 'Acquire'}</span> <span><img src="/icons/gold.png" class="mini-icon" alt="" /> ${options.price}</span>`;
    if (options.onPriceAction) {
      buyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        options.onPriceAction!();
      });
    }
    container.appendChild(buyBtn);
  }

  return container;
}

function statusHtml(burn?: number, poison?: number): string {
  return (burn ? `<span class="status-badge burn" title="Burn: takes ${burn} damage next turn (blocked by Shield), then loses 1 stack">BURN ${burn}</span>` : '') +
    (poison ? `<span class="status-badge poison" title="Poison: takes ${poison} damage next turn (ignores Shield), then loses 1 stack">POISON ${poison}</span>` : '');
}

// --- Creature Battlefield Token Renderer ---
function renderCreatureToken(
  creature: CreatureInstance,
  isEnemy: boolean,
  isNew: boolean,
  justTapped: boolean
): HTMLElement {
  // Friendly tokens show the card that was played; enemies describe only themselves
  const cardData: Card = creature.sourceCard || {
    id: creature.instanceId,
    name: creature.name,
    manaCost: 0,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 0,
    power: creature.power,
    toughness: creature.currentToughness,
    keywords: creature.keywords,
    description: creature.keywords.join(', ') || 'A creature on the battlefield.',
    artEmoji: creature.artEmoji,
    imageUrl: creature.imageUrl
  };
  const rendered = renderCardElement(cardData);
  const token = rendered.querySelector<HTMLElement>('.vintage-card')!;
  token.remove();
  const isSelectedAttacker = engine.selectedAttacker?.instanceId === creature.instanceId;
  const isTapped = creature.isTapped;
  const isShield = creature.keywords.includes('DEFENDER') || creature.keywords.includes('SHIELD') || creature.basePower === 0;
  const isSick = !isEnemy && !isShield && !isTapped && !creature.canAttack && engine.phase === 'PLAYER_TURN';
  const canAttack = !isEnemy && !isShield && !isTapped && creature.canAttack && engine.phase === 'PLAYER_TURN';
  const isFrozen = !!creature.isFrozen;

  const isTargetableEnemy = isEnemy && (
    engine.selectedAttacker !== null ||
    (engine.selectedSpellToCast !== null && (engine.selectedSpellToCast.spellTarget === 'ENEMY_CREATURE' || engine.selectedSpellToCast.spellTarget === 'ANY'))
  );
  const isTargetableFriendly = !isEnemy && (
    engine.selectedSpellToCast !== null && (engine.selectedSpellToCast.spellTarget === 'FRIENDLY_CREATURE' || engine.selectedSpellToCast.spellTarget === 'ANY')
  );

  const targetableClass = isTargetableEnemy ? 'targetable' : (isTargetableFriendly ? 'targetable-friendly' : '');
  const animClass = `${isNew ? 'creature-enter' : ''} ${justTapped ? 'creature-lunging' : ''}`;
  const sickClass = isSick ? 'summon-sick' : '';
  const frozenClass = isFrozen ? 'is-frozen' : '';
  token.className += ` creature-token vintage-token ${canAttack ? 'can-attack' : ''} ${isShield ? 'is-shield' : ''} ${isSelectedAttacker ? 'selected-attacker' : ''} ${isTapped ? 'tapped' : ''} ${sickClass} ${frozenClass} ${targetableClass} ${animClass}`;
  token.classList.add('battlefield-card');
  token.dataset.creature = creature.instanceId;
  if (lungingIds.has(creature.instanceId)) token.classList.add('is-lunging');
  const statPlaque = token.querySelector<HTMLElement>('.vintage-pt-plaque');
  if (statPlaque) {
    statPlaque.innerHTML = `<img src="/icons/sword.png" class="plaque-icon" alt="" /> ${creature.power} <span class="plaque-divider">/</span> <img src="/icons/hp.png" class="plaque-icon" alt="" /> ${creature.currentToughness}`;
  }
  token.setAttribute('aria-label', `${cardData.name}. ${cardData.description} Current stats: ${creature.power} power, ${creature.currentToughness} toughness.`);
  const stateTag = isFrozen
    ? `<div class="token-state-pip frozen-pip" title="Frozen by Glacial Breath: misses next turn">FROZEN</div>`
    : (isSick
      ? `<div class="token-state-pip sick-pip" title="Summoning sickness: attacks next turn">RESTING</div>`
      : (isShield ? `<div class="token-state-pip guard-pip" title="Defender Shield Guard">GUARD</div>` : ''));

  if (stateTag) token.insertAdjacentHTML('afterbegin', stateTag);
  const ailments = statusHtml(creature.burnStacks, creature.poisonStacks);
  if (ailments) token.insertAdjacentHTML('beforeend', `<div class="token-ailments">${ailments}</div>`);

  token.addEventListener('click', (e) => {
    e.stopPropagation();

    if (!isEnemy) {
      if (engine.selectedSpellToCast && (engine.selectedSpellToCast.spellTarget === 'FRIENDLY_CREATURE' || engine.selectedSpellToCast.spellTarget === 'ANY')) {
        const spellIdx = engine.playerHand.indexOf(engine.selectedSpellToCast);
        if (spellIdx !== -1) {
          engine.playCardFromHand(spellIdx, creature.instanceId);
        }
        return;
      }

      if (isShield) {
        engine.log(`${creature.name} is a Shield Guard! Defenders intercept enemy blows to protect your Hero.`);
        updateUI();
        return;
      }

      engine.selectCreatureToAttack(creature);
    } else {
      if (engine.selectedSpellToCast) {
        const spellIdx = engine.playerHand.indexOf(engine.selectedSpellToCast);
        if (spellIdx !== -1) {
          engine.playCardFromHand(spellIdx, creature.instanceId);
        }
      } else if (engine.selectedAttacker) {
        engine.executeAttack(creature);
      }
    }
  });

  return token;
}

// --- Screen Switching & UI Refresh ---
// Cards in hand show their whole rules text: give up picture height first, then type size.
// Below a readable size the text ends in "…" instead; hover or press and hold shows the rest.
const MIN_HAND_FONT = 9;
function fitHandText() {
  document.querySelectorAll<HTMLElement>('.hand-shelf-zone .vintage-card').forEach(card => {
    const art = card.querySelector<HTMLElement>('.vintage-art-window');
    const box = card.querySelector<HTMLElement>('.vintage-card-textbox');
    const text = card.querySelector<HTMLElement>('.vintage-card-description');
    if (!art || !box || !text || !box.clientHeight) return;
    art.style.height = '';
    text.style.fontSize = '';
    text.classList.remove('clamped');
    text.style.webkitLineClamp = '';
    const cut = () => box.scrollHeight > box.clientHeight + 1 || text.scrollHeight > text.clientHeight + 1;
    for (let height = art.offsetHeight - 4; height >= 26 && cut(); height -= 4) art.style.height = `${height}px`;
    for (let size = parseFloat(getComputedStyle(text).fontSize) - 0.5; size >= MIN_HAND_FONT && cut(); size -= 0.5) text.style.fontSize = `${size}px`;
    if (cut()) {
      text.classList.add('clamped');
      const line = parseFloat(getComputedStyle(text).lineHeight);
      let lines = Math.max(1, Math.floor(text.clientHeight / line));
      do text.style.webkitLineClamp = String(lines); while (cut() && --lines > 0);
    }
  });
}
// Runs whenever the hand changes size (window resized, hand reopened, screen rotated)
const handObserver = new ResizeObserver(() => requestAnimationFrame(fitHandText));
document.querySelectorAll('.hand-shelf-zone').forEach(zone => handObserver.observe(zone));
document.fonts.ready.then(fitHandText);

// Touch screens have no hover: press and hold a card to read it
let peekTimer = 0;
let peeked = false;
const stopPeek = () => window.clearTimeout(peekTimer);
document.addEventListener('pointerdown', event => {
  peeked = false;
  const card = (event.target as HTMLElement).closest<HTMLElement>('.vintage-card');
  if (event.pointerType === 'mouse' || !card || card.closest('.card-peek')) return;
  peekTimer = window.setTimeout(() => {
    peeked = true;
    const overlay = document.createElement('div');
    overlay.className = 'card-peek';
    const copy = card.cloneNode(true) as HTMLElement;
    copy.querySelectorAll<HTMLElement>('[style]').forEach(el => el.removeAttribute('style'));
    overlay.appendChild(copy);
    overlay.addEventListener('click', () => overlay.remove());
    document.body.appendChild(overlay);
  }, 450);
});
for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, stopPeek);
document.addEventListener('scroll', stopPeek, true);
// The press that opened the preview must not also play the card
document.addEventListener('click', event => {
  if (!peeked) return;
  peeked = false;
  event.stopPropagation();
  event.preventDefault();
}, true);
document.addEventListener('contextmenu', event => {
  if ((event.target as HTMLElement).closest('.vintage-card, .card-peek') && matchMedia('(hover: none)').matches) event.preventDefault();
});

// A mouse wheel scrolls the relic row sideways
document.addEventListener('wheel', event => {
  const row = (event.target as HTMLElement).closest<HTMLElement>('#active-passives-list');
  if (row) row.scrollLeft += event.deltaY;
}, { passive: true });

function updateUI() {
  requestAnimationFrame(fitHandText);
  syncHeaderProfile();
  document.body.classList.toggle('arena-active', engine.currentScreen === 'ARENA');

  if (engine.currentScreen === 'ARENA') {
    if (!wasArenaScreen) handIsStowed = false;
    wasArenaScreen = true;
  } else {
    wasArenaScreen = false;
  }

  screenMainMenu.style.display = engine.currentScreen === 'MAIN_MENU' ? 'flex' : 'none';
  screenClassSelect.style.display = engine.currentScreen === 'CLASS_SELECT' ? 'flex' : 'none';
  screenMap.style.display = engine.currentScreen === 'MAP' ? 'flex' : 'none';
  screenCampfire.style.display = engine.currentScreen === 'CAMPFIRE' ? 'flex' : 'none';
  screenArena.style.display = engine.currentScreen === 'ARENA' ? 'flex' : 'none';
  screenShop.style.display = engine.currentScreen === 'SHOP' ? 'flex' : 'none';

  if (engine.currentScreen !== 'MAIN_MENU' && engine.currentScreen !== 'CLASS_SELECT') {
    headerCenterStats.style.display = 'flex';
    const roman = ['I', 'II', 'III', 'IV', 'V'][engine.currentFloorIndex] || `${engine.currentFloorIndex + 1}`;
    globalFloorLabel.innerText = `Sanctum ${roman} / V`;
    globalHpLabel.innerText = `${engine.playerHero.currentHp} / ${engine.playerHero.maxHp}`;
    globalGoldLabel.innerText = `${engine.playerHero.gold}`;
    globalDeckLabel.innerText = `${engine.masterDeck.length} Cards`;
  } else {
    headerCenterStats.style.display = 'none';
  }

  // Ensure outcome screen never collides with shrine modal
  if (engine.phase === 'DEFEAT' || engine.phase === 'VICTORY') {
    modalEvent.style.display = 'none';
  }

  if (engine.currentScreen === 'CLASS_SELECT') {
    renderClassSelect();
  } else if (engine.currentScreen === 'MAP') {
    renderMap();
  } else if (engine.currentScreen === 'CAMPFIRE') {
    renderCampfire();
  } else if (engine.currentScreen === 'ARENA') {
    renderArena();
  } else if (engine.currentScreen === 'SHOP') {
    renderShop();
  }

  const screen = engine.currentScreen;
  music.setMood(screen === 'ARENA'
    ? (engine.currentMapNode?.type === 'BOSS' || engine.currentMapNode?.type === 'ELITE' ? 'boss' : 'combat')
    : (screen === 'MAIN_MENU' || screen === 'CLASS_SELECT' ? 'menu' : 'map'));

  if (screen === 'MAP' && engine.pendingReward && !rewardModalOpen) showRewardModal();
  persistRun();
}

// --- Saved Run ---
function persistRun() {
  if (engine.currentScreen === 'MAIN_MENU') {
    menuBtnContinue.style.display = readRun(auth.getCurrentUser().id) ? '' : 'none';
    return;
  }
  if (engine.phase === 'DEFEAT' || engine.phase === 'VICTORY') {
    clearRun(engine.runOwner);
    return;
  }
  const run = engine.serializeRun();
  if (run) writeRun(engine.runOwner, run);
}

engine.onBattleStart = (type, name) => {
  const run = engine.serializeRun({ type, name });
  if (run) writeRun(engine.runOwner, run);
};

function abandonRun() {
  clearRun(engine.runOwner);
  engine.setScreen('MAIN_MENU');
}

function continueRun() {
  const owner = auth.getCurrentUser().id;
  const run = readRun(owner);
  if (!run) return;
  engine.runOwner = owner;
  outcomeRecordedForRun = false;
  rewardModalOpen = false;
  try {
    engine.restoreRun(run);
  } catch (error) {
    console.warn('Saved run could not be loaded', error);
    clearRun(owner);
    engine.setScreen('MAIN_MENU');
    showConfirmDialog({
      title: 'Save Lost',
      message: 'The saved run could not be read and was discarded.',
      cancelLabel: null,
      onConfirm: () => {}
    });
  }
}

// --- Class Selection Renderer ---
let chosenTier = 0;

function renderTierPicker() {
  const unlocked = unlockedTier(auth.getCurrentUser().id);
  chosenTier = Math.min(chosenTier, unlocked);
  tierPicker.innerHTML = '';
  DIFFICULTIES.forEach((tier, i) => {
    const btn = document.createElement('button');
    btn.className = `btn-secondary-action btn-sm tier-option ${i === chosenTier ? 'selected' : ''}`;
    btn.disabled = i > unlocked;
    btn.innerText = i > unlocked ? `${tier.name} (locked)` : tier.name;
    btn.title = i > unlocked ? `Win a run on ${DIFFICULTIES[i - 1].name} to unlock` : tier.summary;
    btn.onclick = () => {
      chosenTier = i;
      renderTierPicker();
    };
    tierPicker.appendChild(btn);
  });
  const summary = document.createElement('span');
  summary.className = 'tier-summary';
  summary.innerText = DIFFICULTIES[chosenTier].summary;
  tierPicker.appendChild(summary);
}

function renderClassSelect() {
  renderTierPicker();
  classCardsContainer.innerHTML = '';
  const themeClasses: Record<string, string> = {
    aether_mage: 'class-theme-arcanist',
    solar_paladin: 'class-theme-templar',
    chaos_berserker: 'class-theme-berserker'
  };

  HERO_CLASSES.forEach(heroClass => {
    const card = document.createElement('div');
    const themeCls = themeClasses[heroClass.id] || '';
    card.className = `class-select-card ${themeCls}`;
    card.innerHTML = `
      <div class="class-banner-crest"></div>
      <div class="class-avatar-frame">
        <img src="${heroClass.avatarUrl || '/portraits/player_arcanist.png?v=pix'}" alt="${heroClass.title}" class="class-avatar-portrait-img" />
      </div>
      <h2 class="class-title">${heroClass.title}</h2>
      <h4 class="class-subtitle">${heroClass.name}</h4>
      <p class="class-desc">${heroClass.description}</p>

      <div class="class-passive-box">
        <span class="passive-badge"><img src="/icons/mana.png" class="mini-icon" alt="" /> PASSIVE TRAIT</span>
        <strong>${heroClass.passiveName}</strong>
        <p>${heroClass.passiveDesc}</p>
        <p><strong>Ultimate — ${ULTIMATES[heroClass.id].name}:</strong> ${ULTIMATES[heroClass.id].desc}</p>
      </div>

      <div class="class-stats-row">
        <span><img src="/icons/hp.png" class="mini-icon" alt="" /> ${heroClass.startingHp} HP</span>
        <span><img src="/icons/gold.png" class="mini-icon" alt="" /> ${heroClass.startingGold} Gold</span>
        <span><img src="/icons/book.png" class="mini-icon" alt="" /> ${heroClass.starterDeckKeys.length} Cards</span>
      </div>

      <button class="btn-primary-action btn-class-select">Embark as ${heroClass.title}</button>
    `;

    card.querySelector('.btn-class-select')!.addEventListener('click', () => {
      sound.playCoin();
      outcomeRecordedForRun = false;
      preloadCardArtwork(heroClass.starterDeckKeys);
      engine.runOwner = auth.getCurrentUser().id;
      engine.difficulty = chosenTier;
      engine.selectClass(heroClass.id);
    });

    classCardsContainer.appendChild(card);
  });
}

// --- SVG Inked Map Connections Drawer ---
function drawMapConnections() {
  if (!mapPathsSvg || !mapNodesContainer) return;
  const wrap = mapNodesContainer.parentElement;
  if (!wrap) return;

  const wrapRect = wrap.getBoundingClientRect();
  if (wrapRect.width === 0 || wrapRect.height === 0) return;

  mapPathsSvg.setAttribute('viewBox', `0 0 ${wrapRect.width} ${wrapRect.height}`);
  mapPathsSvg.setAttribute('width', `${wrapRect.width}`);
  mapPathsSvg.setAttribute('height', `${wrapRect.height}`);
  mapPathsSvg.innerHTML = '';

  const allNodes = engine.floorMap.steps.flat();
  const nodeById = new Map(allNodes.map(n => [n.id, n]));

  allNodes.forEach(node => {
    const fromEl = lastMapNodeElements.get(node.id);
    if (!fromEl) return;
    const fromCircle = fromEl.querySelector('.map-node-icon') || fromEl;
    const r1 = fromCircle.getBoundingClientRect();
    const x1 = r1.left - wrapRect.left + r1.width / 2;
    const y1 = r1.top - wrapRect.top + r1.height / 2;

    node.nextNodes.forEach(nextId => {
      const targetNode = nodeById.get(nextId);
      const toEl = lastMapNodeElements.get(nextId);
      if (!targetNode || !toEl) return;

      const toCircle = toEl.querySelector('.map-node-icon') || toEl;
      const r2 = toCircle.getBoundingClientRect();
      const x2 = r2.left - wrapRect.left + r2.width / 2;
      const y2 = r2.top - wrapRect.top + r2.height / 2;

      const midY = (y1 + y2) / 2;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`);

      let cls = 'map-trail-dormant';
      if (node.isCompleted && targetNode.isCompleted) {
        cls = 'map-trail-completed';
      } else if (node.isCompleted && targetNode.isAvailable) {
        cls = 'map-trail-active';
      } else if (node.isAvailable) {
        cls = 'map-trail-preview';
      }
      path.setAttribute('class', cls);
      mapPathsSvg.appendChild(path);
    });
  });
}

window.addEventListener('resize', () => {
  if (engine.currentScreen === 'MAP') {
    requestAnimationFrame(drawMapConnections);
  }
});

// --- Spire Map Renderer ---
function renderMap() {
  const roman = ['I', 'II', 'III', 'IV', 'V'][engine.currentFloorIndex] || `${engine.currentFloorIndex + 1}`;
  mapFloorLabel.innerText = `Sanctum ${roman} / V`;
  mapSanctumNum.innerText = roman;
  mapGoldText.innerText = `${engine.playerHero.gold} Gold`;
  mapHpText.innerText = `${engine.playerHero.currentHp} / ${engine.playerHero.maxHp} HP`;
  mapDeckCount.innerText = `${engine.masterDeck.length}`;

  renderPassivesTray(mapPassivesTray, mapPassivesList);

  mapNodesContainer.innerHTML = '';
  lastMapNodeElements.clear();

  const stepLabels = ['I — GATE', 'II — ASCENT', 'III — HALLS', 'IV — HEIGHTS', 'V — THRESHOLD', 'ARCHON'];

  for (let s = engine.floorMap.steps.length - 1; s >= 0; s--) {
    const stepNodes = engine.floorMap.steps[s];
    const stepRow = document.createElement('div');
    stepRow.className = `map-step-row ${stepNodes[0].type === 'BOSS' ? 'boss-row' : ''}`;

    const stepBadge = document.createElement('div');
    stepBadge.className = 'map-step-badge';
    stepBadge.innerText = stepLabels[s] || `Step ${s + 1}`;
    stepRow.appendChild(stepBadge);

    const nodesGrid = document.createElement('div');
    nodesGrid.className = 'map-step-nodes';

    stepNodes.forEach(node => {
      const nodeEl = document.createElement('div');
      const statusClass = node.isCompleted ? 'completed' : (node.isAvailable ? 'available' : 'locked');
      nodeEl.className = `map-node-item ${statusClass} type-${node.type.toLowerCase()}`;
      const bossTrick = node.type === 'BOSS' ? FLOOR_BOSSES[node.floor]?.trick : undefined;
      nodeEl.title = `${node.title} (${node.type})` + (bossTrick ? `\n${bossTrick.name}: ${bossTrick.text}` : '');

      const iconHtml = node.icon.startsWith('/')
        ? `<img src="${node.icon}" alt="${node.title}" class="map-node-img" />`
        : node.icon;

      const statusLabel = node.isCompleted ? 'CLEARED' : (node.isAvailable ? 'ENTER' : 'SEALED');
      const sealStamp = node.isCompleted ? `<span class="node-wax-stamp" title="Encounter Cleared">✓</span>` : '';

      nodeEl.innerHTML = `
        <div class="map-node-icon">${iconHtml}${sealStamp}</div>
        <div class="map-node-name">${node.title}</div>
        <div class="map-node-status">${statusLabel}</div>
      `;

      if (node.isAvailable && !node.isCompleted) {
        nodeEl.addEventListener('click', () => {
          sound.playDraw();
          engine.selectMapNode(node);
        });
      }

      lastMapNodeElements.set(node.id, nodeEl);
      nodesGrid.appendChild(nodeEl);
    });

    stepRow.appendChild(nodesGrid);
    mapNodesContainer.appendChild(stepRow);
  }

  requestAnimationFrame(drawMapConnections);
}

// --- Campfire Haven Renderer ---
function renderCampfire() {
  const healAmount = Math.round(engine.playerHero.maxHp * engine.tier.campfireHeal);
  campfireHealPreview.innerText = `+${healAmount} HP`;
  document.getElementById('campfire-heal-share')!.innerText = `${Math.round(engine.tier.campfireHeal * 100)}% Max HP`;

  const hasUpgradeable = engine.masterDeck.some(c => !c.isUpgraded);
  campfireBtnForge.disabled = !hasUpgradeable;
  campfireBtnForge.innerText = hasUpgradeable ? 'Forge a Card (+)' : 'All Cards Ensorcelled';

  campfireBtnRest.onclick = () => {
    engine.campfireRest();
  };

  campfireBtnForge.onclick = () => {
    if (hasUpgradeable) showDeckModal(false, true);
  };
}

// --- Passives Tray Helper ---
function renderPassivesTray(trayEl: HTMLElement, listEl: HTMLElement) {
  const wards = engine.currentScreen === 'ARENA' ? engine.activeWards : [];
  const passives = [...engine.activeArtifacts, ...engine.activeEnchantments, ...wards];
  trayEl.style.display = passives.length > 0 ? 'flex' : 'none';
  listEl.innerHTML = '';
  passives.forEach(item => {
    const chip = document.createElement('button');
    chip.type = 'button';
    const max = item.maxCharges || 3;
    const ready = !!item.isChargeRelic && (item.charges || 0) >= max && engine.currentScreen === 'ARENA' && engine.phase === 'PLAYER_TURN';
    chip.className = `passive-chip ${item.type.toLowerCase()} ${ready ? 'ready' : ''}`;
    chip.title = `${item.name}: ${item.description}`;
    const chipImg = item.imageUrl || '/icons/shield.png';
    const note = item.isChargeRelic ? (ready ? 'USE!' : `${item.charges || 0}/${max}`) : (item.type === 'WARD' ? 'ARMED' : '');
    chip.innerHTML = `<img src="${chipImg}" class="chip-icon" alt="" /> <strong>${item.name}</strong>${note ? `<span class="chip-note">${note}</span>` : ''}`;
    if (ready) chip.addEventListener('click', () => engine.activateRelic(item.id));
    listEl.appendChild(chip);
  });
}

// --- Combat Arena Renderer ---
function renderArena() {
  const stowedCount = engine.playerHand.length;
  arenaGrandChamber?.classList.toggle('hand-stowed', handIsStowed);
  arenaBottomDock.classList.toggle('hand-stowed', handIsStowed);
  handStowedMessage.innerText = `Hand stowed · ${stowedCount} card${stowedCount === 1 ? '' : 's'}`;
  btnToggleHand.innerText = handIsStowed ? `Show Hand (${stowedCount})` : 'Stow Hand';
  btnToggleHand.setAttribute('aria-expanded', String(!handIsStowed));
  btnToggleHand.title = handIsStowed
    ? 'Bring your hand back from the side deck'
    : 'Stow your hand to see the full battlefield';

  const roman = ['I', 'II', 'III', 'IV', 'V'][engine.currentFloorIndex] || `${engine.currentFloorIndex + 1}`;
  arenaFloorLabel.innerText = `Sanctum ${roman} / V`;
  arenaGoldText.innerText = `${engine.playerHero.gold} Gold`;
  playerGoldStatus.innerText = `${engine.playerHero.gold}`;
  arenaDeckCount.innerText = `${engine.masterDeck.length}`;
  if (arenaLibraryCount) arenaLibraryCount.innerText = `${engine.playerLibrary.length}`;
  if (arenaGraveyardCount) arenaGraveyardCount.innerText = `${engine.playerGraveyard.length}`;

  const encounterKey = `${engine.currentFloorIndex}_${engine.enemyHero.name}`;
  if (encounterKey !== prevEncounterKey) {
    prevEncounterKey = encounterKey;
    prevTurnNumber = engine.turn;
    prevCombatPhase = engine.phase;
    prevPlayerBoardIds.clear();
    prevEnemyBoardIds.clear();
    prevTappedIds.clear();
    showTurnBanner(`SANCTUM ${roman} — BATTLE START`, 'start');
  } else if (engine.phase !== prevCombatPhase || engine.turn !== prevTurnNumber) {
    prevCombatPhase = engine.phase;
    prevTurnNumber = engine.turn;
    if (engine.phase === 'PLAYER_TURN') {
      showTurnBanner(`TURN ${engine.turn} — YOUR MOVE`, 'player');
    } else if (engine.phase === 'ENEMY_TURN') {
      showTurnBanner(`ADVERSARY ACTS...`, 'enemy');
    } else if (engine.phase === 'FLOOR_WON') {
      showTurnBanner(`${engine.enemyHero.name.split(',')[0].toUpperCase()} DEFEATED!`, 'start');
      arenaTurnBanner?.classList.add('active');
    }
  }

  renderPassivesTray(activePassivesTray, activePassivesList);

  const [foeName, ...foeTitle] = engine.enemyHero.name.split(', ');
  enemyName.innerHTML = `${foeName}<small class="foe-title">${foeTitle.join(', ')}</small>`;
  const enemyImg = getEnemyPortraitUrl(engine.enemyHero);
  enemyAvatar.innerHTML = `<img src="${enemyImg}" alt="${engine.enemyHero.name}" class="avatar-portrait-img" />`;
  const enemyPct = Math.max(0, (engine.enemyHero.currentHp / engine.enemyHero.maxHp) * 100);
  enemyHpFill.style.width = `${enemyPct}%`;
  enemyHpText.innerHTML = `<img src="/icons/hp.png" class="mini-icon" alt="" /> ${engine.enemyHero.currentHp} / ${engine.enemyHero.maxHp} HP`;
  if (enemyRoleLabel) {
    const nodeType = engine.currentMapNode?.type;
    enemyRoleLabel.innerText = nodeType === 'BOSS' ? 'Sanctum Archon' : (nodeType === 'ELITE' ? 'Elite Champion' : 'Spire Adversary');
  }

  if (engine.enemyHero.shield > 0) {
    enemyShieldBadge.style.display = 'inline-flex';
    enemyShieldText.innerText = `${engine.enemyHero.shield}`;
  } else {
    enemyShieldBadge.style.display = 'none';
  }

  enemyEnrageBadge.style.display = engine.enemyHero.isEnraged ? 'inline-block' : 'none';
  enemyStatus.innerHTML = statusHtml(engine.enemyHero.burnStacks, engine.enemyHero.poisonStacks);
  playerStatus.innerHTML = statusHtml(engine.playerHero.burnStacks, engine.playerHero.poisonStacks);

  const intent = engine.enemyHero.intent;
  enemyIntent.style.display = intent ? 'block' : 'none';
  if (intent) {
    enemyIntent.className = `enemy-intent intent-${intent.type.toLowerCase()}`;
    const trick = engine.currentEncounter?.trick;
    enemyIntent.innerHTML = `<span class="intent-kind">NEXT: ${intent.type}</span> ${intent.label}`
      + (trick ? `<span class="boss-trick" title="${trick.text}"><b>${trick.name}:</b> ${trick.text}</span>` : '');
  }

  const ultimate = ULTIMATES[engine.selectedHeroClass?.id || ''];
  if (ultimate) {
    const full = engine.spark >= SPARK_MAX;
    btnUltimate.disabled = !full || engine.phase !== 'PLAYER_TURN';
    btnUltimate.classList.toggle('ready', full);
    btnUltimate.style.setProperty('--spark', `${(engine.spark / SPARK_MAX) * 100}%`);
    btnUltimate.innerText = full ? `${ultimate.name}! [U]` : `${ultimate.name} ${engine.spark}/${SPARK_MAX}`;
    btnUltimate.title = `${ultimate.desc} Charges by playing cards and slaying creatures.`;
  }

  const hasTaunt = engine.enemyBoard.some(c => c.keywords.includes('TAUNT') || c.keywords.includes('DEFENDER'));
  const attackerBypass = engine.selectedAttacker && (engine.selectedAttacker.keywords.includes('FLYING') || !!engine.selectedAttacker.canBypassTaunt);
  const attackerCanHitHero = engine.selectedAttacker && (!hasTaunt || attackerBypass);
  const spellCanHitHero = engine.selectedSpellToCast && (engine.selectedSpellToCast.spellTarget === 'ANY' || engine.selectedSpellToCast.spellTarget === 'ENEMY_HERO');
  const spellCanTargetFriendly = engine.selectedSpellToCast && (engine.selectedSpellToCast.spellTarget === 'FRIENDLY_CREATURE' || engine.selectedSpellToCast.spellTarget === 'ANY');

  if (attackerCanHitHero || spellCanHitHero) {
    enemyAvatar.classList.add('targetable');
    if (enemyHeroBanner) enemyHeroBanner.classList.add('targetable-banner');
  } else {
    enemyAvatar.classList.remove('targetable');
    if (enemyHeroBanner) enemyHeroBanner.classList.remove('targetable-banner');
  }

  if (spellCanTargetFriendly) {
    playerAvatar.classList.add('targetable-friendly');
  } else {
    playerAvatar.classList.remove('targetable-friendly');
  }

  playerName.innerText = engine.playerHero.name;
  const playerImg = engine.playerHero.avatarUrl || auth.getCurrentUser().avatar || '/portraits/player_arcanist.png?v=pix';
  playerAvatar.innerHTML = `<img src="${playerImg}" alt="${engine.playerHero.name}" class="avatar-portrait-img" />`;
  const playerPct = Math.max(0, (engine.playerHero.currentHp / engine.playerHero.maxHp) * 100);
  playerHpFill.style.width = `${playerPct}%`;
  playerHpText.innerHTML = `<img src="/icons/hp.png" class="mini-icon" alt="" /> ${engine.playerHero.currentHp} / ${engine.playerHero.maxHp} HP`;

  if (engine.playerHero.shield > 0) {
    playerShieldBadge.style.display = 'flex';
    playerShieldText.innerText = `${engine.playerHero.shield}`;
  } else {
    playerShieldBadge.style.display = 'none';
  }

  const orbsHtml = '<span class="mana-orb full"></span>'.repeat(Math.min(engine.playerHero.mana, 8)) +
                   '<span class="mana-orb empty"></span>'.repeat(Math.max(0, Math.min(engine.playerHero.maxMana, 8) - engine.playerHero.mana));
  playerManaText.innerHTML = `<span class="mana-crystal-orbs">${orbsHtml}</span> <span>${engine.playerHero.mana} / ${engine.playerHero.maxMana}</span>`;

  btnChannelMana.disabled = engine.phase !== 'PLAYER_TURN';
  btnEndTurn.disabled = engine.phase !== 'PLAYER_TURN';

  if (!engine.channeledThisTurn) {
    btnChannelMana.innerHTML = `<img src="/icons/mana.png" class="mini-icon" alt="" /> Channel (+1)`;
    btnChannelMana.title = 'Gain +1 Mana free once this turn!';
  } else {
    btnChannelMana.innerHTML = `<img src="/icons/gold.png" class="mini-icon" alt="" /> Transmute (10G)`;
    btnChannelMana.title = 'Transmute 10 Gold Coins into +2 Mana!';
  }

  if (combatTargetHint) {
    if (engine.selectedAttacker) {
      const a = engine.selectedAttacker;
      combatTargetHint.style.display = 'block';
      combatTargetHint.className = 'combat-target-hint hint-attack';
      combatTargetHint.innerText = hasTaunt && !attackerBypass
        ? `STRIKING WITH ${a.name.toUpperCase()} (${a.power}/${a.currentToughness}) — Guard blocking Hero! Click a highlighted enemy unit. [Esc/Right-Click cancel]`
        : `STRIKING WITH ${a.name.toUpperCase()} (${a.power}/${a.currentToughness}) — Click an enemy unit or the Adversary Portrait above! [Esc/Right-Click cancel]`;
    } else if (engine.selectedSpellToCast) {
      combatTargetHint.style.display = 'block';
      combatTargetHint.className = 'combat-target-hint hint-spell';
      combatTargetHint.innerText = `CASTING ${engine.selectedSpellToCast.name.toUpperCase()} — Click a glowing target! [Esc/Right-Click cancel]`;
    } else if (engine.phase === 'ENEMY_TURN') {
      combatTargetHint.style.display = 'block';
      combatTargetHint.className = 'combat-target-hint hint-enemy';
      combatTargetHint.innerText = `${engine.enemyHero.name} is acting...`;
    } else {
      combatTargetHint.style.display = 'none';
    }
  }

  logText.innerHTML = engine.logs.slice(0, 2).map(m => `<div>${m}</div>`).join('') || 'Play creatures, cast spells, and end turn.';

  const nextEnemyIds = new Set<string>();
  const nextPlayerIds = new Set<string>();
  const nextTappedIds = new Set<string>();

  enemyBattlefield.innerHTML = '';
  engine.enemyBoard.forEach(c => {
    nextEnemyIds.add(c.instanceId);
    if (c.isTapped) nextTappedIds.add(c.instanceId);
    const isNew = !prevEnemyBoardIds.has(c.instanceId);
    const justTapped = c.isTapped && !prevTappedIds.has(c.instanceId);
    enemyBattlefield.appendChild(renderCreatureToken(c, true, isNew, justTapped));
  });

  playerBattlefield.innerHTML = '';
  engine.playerBoard.forEach(c => {
    nextPlayerIds.add(c.instanceId);
    if (c.isTapped) nextTappedIds.add(c.instanceId);
    const isNew = !prevPlayerBoardIds.has(c.instanceId);
    const justTapped = c.isTapped && !prevTappedIds.has(c.instanceId);
    playerBattlefield.appendChild(renderCreatureToken(c, false, isNew, justTapped));
  });

  prevEnemyBoardIds = nextEnemyIds;
  prevPlayerBoardIds = nextPlayerIds;
  prevTappedIds = nextTappedIds;

  playerHand.innerHTML = '';
  const handCount = engine.playerHand.length;
  engine.playerHand.forEach((card, idx) => {
    const canCast = engine.phase === 'PLAYER_TURN' && engine.playerHero.mana >= card.manaCost;
    const isSelected = engine.selectedSpellToCast === card;
    const cardEl = renderCardElement(card, {
      canCast,
      isSelected,
      onClick: () => {
        if (!canCast) {
          engine.log(`Requires ${card.manaCost} Mana! Channel energy or end turn.`);
          updateUI();
          return;
        }
        engine.playCardFromHand(idx);
      }
    });

    if (handCount > 1) {
      const defaultTransform = isSelected
        ? 'translateY(-8px) scale(1.03)'
        : 'none';

      cardEl.style.transform = defaultTransform;
      cardEl.style.zIndex = `${idx + 1}`;
      cardEl.dataset.defaultTransform = defaultTransform;
      cardEl.dataset.defaultZIndex = `${idx + 1}`;

      cardEl.addEventListener('mouseenter', () => {
        if (engine.selectedSpellToCast !== card) {
          cardEl.style.transform = 'translateY(-8px) scale(1.03)';
          cardEl.style.zIndex = '90';
        }
      });
      cardEl.addEventListener('mouseleave', () => {
        if (engine.selectedSpellToCast !== card) {
          cardEl.style.transform = cardEl.dataset.defaultTransform || '';
          cardEl.style.zIndex = cardEl.dataset.defaultZIndex || `${idx + 1}`;
        }
      });
    }

    playerHand.appendChild(cardEl);
  });

  if (engine.phase === 'VICTORY' && !outcomeRecordedForRun) {
    outcomeRecordedForRun = true;
    showVictoryModal();
  } else if (engine.phase === 'DEFEAT' && !outcomeRecordedForRun) {
    outcomeRecordedForRun = true;
    showDefeatModal();
  }
}

// --- Shop Renderer ---
function renderShop() {
  shopGoldText.innerText = `${engine.playerHero.gold} Gold`;
  shopDeckCount.innerText = `${engine.masterDeck.length}`;

  shopCardsGrid.innerHTML = '';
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

  serviceBtnPurge.disabled = engine.playerHero.gold < engine.price(40) || engine.masterDeck.length <= 5;
  serviceBtnMana.disabled = engine.playerHero.gold < engine.price(40);
  serviceBtnHeal.disabled = engine.playerHero.gold < engine.price(25) || engine.playerHero.currentHp >= engine.playerHero.maxHp;
  serviceBtnMaxHp.disabled = engine.playerHero.gold < engine.price(45);
  shopBtnReroll.disabled = engine.playerHero.gold < engine.price(15);
  serviceBtnMana.innerText = `Attune (${engine.price(40)} Gold)`;
  serviceBtnPurge.innerText = `Purge (${engine.price(40)} Gold)`;
  serviceBtnHeal.innerText = `Drink (${engine.price(25)} Gold)`;
  serviceBtnMaxHp.innerText = `Imbibe (${engine.price(45)} Gold)`;
  shopBtnReroll.innerHTML = `<img src="/icons/gold.png" class="mini-icon" alt="" /> Restock Goods (${engine.price(15)} Gold)`;
}

// --- Floating Combat FX ---
// Numbers queue in an empty column of the board, one slot each, so none covers another or any text:
// the hero's above their panel, the enemy's under the control strip at the right edge.
const FX_SLOT_PX = 38;
function showFloatingEffect(type: 'damage' | 'heal' | 'shield' | 'combo', text: string, target: 'player' | 'enemy') {
  const el = document.createElement('div');
  el.className = `floating-fx fx-${type} fx-on-${target}`;
  el.innerText = text;

  const targetEl = target === 'player' ? playerAvatar : enemyAvatar;
  const targetBanner = target === 'player' ? playerHeroBanner : enemyHeroBanner;
  const rect = targetEl.getBoundingClientRect();

  const active = [...floatingLayer.querySelectorAll<HTMLElement>(`.fx-on-${target}`)];
  // A repeat of a message still on screen is counted rather than stacked
  const same = active.find(e => e.dataset.text === text);
  const count = same ? Number(same.dataset.count) + 1 : 1;
  el.dataset.text = text;
  el.dataset.count = String(count);
  if (count > 1) el.innerText = `${text} ×${count}`;

  const column = target === 'player' ? 6 : 5;
  const taken = new Set(active.filter(e => e !== same).map(e => Number(e.dataset.slot)));
  let slot = same ? Number(same.dataset.slot) : 0;
  same?.remove();
  if (!same) {
    while (taken.has(slot)) slot += 1;
    // Column full: the oldest message makes way
    if (slot >= column) {
      slot = Number(active[0].dataset.slot);
      active[0].remove();
    }
  }
  el.dataset.slot = String(slot);

  if (target === 'player') {
    const panel = playerHeroBanner!.getBoundingClientRect();
    el.style.left = `${panel.left + 4}px`;
    el.style.top = `${panel.top - 22 - slot * FX_SLOT_PX}px`;
  } else {
    const strip = document.getElementById('arena-control-strip')!.getBoundingClientRect();
    el.style.right = '18px';
    el.style.top = `${strip.bottom + 40 + slot * FX_SLOT_PX}px`;
  }
  floatingLayer.appendChild(el);
  window.setTimeout(() => el.remove(), 1250);

  if (type === 'damage') {
    triggerTransientClass(targetBanner, 'rostrum-hit', 420);
    if (target === 'player') {
      triggerTransientClass(arenaGrandChamber, 'arena-shake', 380);
    } else {
      const slash = document.createElement('div');
      slash.className = 'fx-slash-burst';
      slash.style.left = `${rect.left + rect.width / 2 - 36}px`;
      slash.style.top = `${rect.top + rect.height / 2 - 36}px`;
      floatingLayer.appendChild(slash);
      window.setTimeout(() => slash.remove(), 420);
    }
  } else if (type === 'shield') {
    triggerTransientClass(targetBanner, 'rostrum-shield-pulse', 450);
  } else if (type === 'heal') {
    triggerTransientClass(targetBanner, 'rostrum-heal-pulse', 450);
  }
}

// --- Attack animation ---
const lungingIds = new Set<string>();
const LUNGE_MS = 440;

function fighterElement(id: string): HTMLElement | null {
  if (id === 'enemy_hero') return enemyAvatar;
  if (id === 'player_hero') return playerAvatar;
  return document.querySelector<HTMLElement>(`[data-creature="${id}"]`);
}

// A still copy that survives the board being redrawn underneath it
function ghostOf(el: HTMLElement, rect: DOMRect): HTMLElement {
  const ghost = el.cloneNode(true) as HTMLElement;
  ghost.removeAttribute('data-creature');
  ghost.classList.add('attack-ghost');
  Object.assign(ghost.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
  floatingLayer.appendChild(ghost);
  return ghost;
}

function hitNumber(rect: DOMRect, amount: number, dies: boolean) {
  const el = document.createElement('div');
  el.className = 'floating-fx fx-damage fx-creature';
  el.innerText = dies ? `-${amount} ☠` : `-${amount}`;
  el.style.left = `${rect.left + rect.width / 2}px`;
  el.style.top = `${rect.top + rect.height / 2}px`;
  floatingLayer.appendChild(el);
  window.setTimeout(() => el.remove(), 900);
}

engine.onAttack = ({ attackerId, targetId, dealt, taken, targetDies, attackerDies }) => {
  const attacker = fighterElement(attackerId);
  const target = fighterElement(targetId);
  if (!attacker || !target) return;
  const from = attacker.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const isCreature = !targetId.endsWith('_hero');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (isCreature) hitNumber(to, dealt, targetDies);
    if (taken > 0) hitNumber(from, taken, attackerDies);
    return;
  }

  const victim = isCreature ? ghostOf(target, to) : null;
  const ghost = ghostOf(attacker, from);
  const ids = isCreature ? [attackerId, targetId] : [attackerId];
  ids.forEach(id => lungingIds.add(id));
  attacker.classList.add('is-lunging');
  if (isCreature) target.classList.add('is-lunging');

  // Stop just short of the middle of the target
  const dx = (to.left + to.width / 2 - (from.left + from.width / 2)) * 0.85;
  const dy = (to.top + to.height / 2 - (from.top + from.height / 2)) * 0.85;
  ghost.animate(
    [
      { transform: 'translate(0, 0) scale(1)' },
      { transform: `translate(${dx}px, ${dy}px) scale(1.12)`, offset: 0.45, easing: 'ease-in' },
      { transform: `translate(${dx}px, ${dy}px) scale(1.12)`, offset: 0.6 },
      { transform: 'translate(0, 0) scale(1)' }
    ],
    { duration: LUNGE_MS, fill: 'forwards' }
  );

  window.setTimeout(() => {
    if (isCreature) hitNumber(to, dealt, targetDies);
    if (taken > 0) hitNumber(from, taken, attackerDies);
    victim?.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 160 });
  }, LUNGE_MS * 0.45);

  window.setTimeout(() => {
    ids.forEach(id => {
      lungingIds.delete(id);
      fighterElement(id)?.classList.remove('is-lunging');
    });
    for (const [el, dies] of [[ghost, attackerDies], [victim, targetDies]] as const) {
      if (!el) continue;
      if (!dies) el.remove();
      else el.animate([{ opacity: 1 }, { opacity: 0, filter: 'grayscale(1) brightness(0.4)' }], { duration: 320 }).onfinish = () => el.remove();
    }
  }, LUNGE_MS);
};

engine.onFloatingEffect = (type, text, target) => {
  showFloatingEffect(type, text, target);
};

// --- Shrine Event Modal Handler ---
engine.onTriggerEvent = (event) => {
  modalEvent.style.display = 'flex';
  if (eventIcon instanceof HTMLImageElement) {
    eventIcon.src = '/icons/node_event.png';
  }
  eventTitle.innerText = event.title;
  eventNarration.innerText = event.narration;
  eventResultBox.style.display = 'none';
  eventChoicesContainer.style.display = 'flex';
  eventChoicesContainer.innerHTML = '';

  event.choices.forEach(choice => {
    const btn = document.createElement('button');
    btn.className = 'event-choice-btn';
    const isBlocked = choice.condition ? !choice.condition(engine) : false;
    btn.disabled = isBlocked;

    btn.innerHTML = `
      <div class="choice-label">${choice.label}</div>
      <div class="choice-desc">${choice.description}</div>
    `;

    btn.onclick = () => {
      const outcome = choice.effect(engine);
      engine.activeShrineEvent = null; // taken: a reload must not offer it again
      eventChoicesContainer.style.display = 'none';
      eventResultBox.style.display = 'flex';
      eventResultText.innerText = outcome;
      updateUI();
    };

    eventChoicesContainer.appendChild(btn);
  });
};

eventBtnContinue.onclick = () => {
  sound.playDraw();
  modalEvent.style.display = 'none';
  engine.activeShrineEvent = null;
  engine.setScreen('MAP');
};

// --- Modal Helper ---
function openModal(title: string, subtitle: string, renderContent: (container: HTMLElement) => void, onOk?: () => void) {
  modalTitle.innerText = title;
  modalSubtitle.innerText = subtitle;
  modalTabs.style.display = 'none';
  modalBody.innerHTML = '';
  modalOverlay.style.display = 'flex';

  renderContent(modalBody);

  modalBtnAction.innerText = 'OK';
  modalBtnAction.onclick = () => {
    if (onOk) onOk();
    closeModal();
  };
}

let modalOnClose: (() => void) | null = null;

function closeModal() {
  modalOverlay.style.display = 'none';
  const hook = modalOnClose;
  modalOnClose = null;
  hook?.();
}

// --- Post-Battle Draft ---
let rewardModalOpen = false;

function showRewardModal() {
  const reward = engine.pendingReward;
  if (!reward) return;
  rewardModalOpen = true;

  const finish = (cardId: string | null) => {
    rewardModalOpen = false;
    modalOnClose = null;
    modalOverlay.style.display = 'none';
    engine.claimReward(cardId);
  };

  openModal(
    'Victory Spoils',
    `+${reward.gold} Gold${reward.relicName ? ` and the relic ${reward.relicName}` : ''}. Draft one card, or skip for ${reward.skipGold} more Gold.`,
    (container) => {
      const grid = document.createElement('div');
      grid.className = 'modal-cards-grid reward-grid';
      reward.cards.forEach(card => grid.appendChild(renderCardElement(card, { onClick: () => finish(card.id) })));
      container.appendChild(grid);
    }
  );
  modalBtnAction.innerText = `Skip (+${reward.skipGold} Gold)`;
  modalBtnAction.onclick = () => finish(null);
  modalOnClose = () => finish(null);
}

modalCloseBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  // A stray click must not throw away the draft
  if (e.target === modalOverlay && !rewardModalOpen) closeModal();
});
modalAuth.addEventListener('click', (e) => {
  if (e.target === modalAuth) closeAuthModal();
});

// --- Card Codex Modal ---
function showCardCodexModal() {
  preloadCardArtwork();
  modalOverlay.style.display = 'flex';
  modalTitle.innerText = 'Archive of Arcane Cards & Arts';
  
  modalTabs.style.display = 'flex';
  modalBtnAction.innerText = 'Close Archive';
  modalBtnAction.onclick = closeModal;

  const allCards = getAllCardsList();

  function renderCategory(filter: string) {
    modalSubtitle.innerText = `${allCards.length} cards. Vault Gold: ${auth.getVaultGold()} (earned by finishing runs; unlocked cards appear in shops and drafts).`;
    modalBody.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'modal-cards-grid';
    const filtered = filter === 'ALL'
      ? allCards
      : (filter === 'ARTIFACT'
        ? allCards.filter(c => c.type === 'ARTIFACT' || c.type === 'ENCHANTMENT')
        : allCards.filter(c => c.type === filter));
    filtered.forEach(card => {
      const el = renderCardElement(card);
      if (card.unlockRequired && !auth.isCardUnlocked(card.key!)) {
        const cost = card.unlockCost || 50;
        const btn = document.createElement('button');
        btn.className = 'btn-vintage-buy';
        btn.disabled = auth.getVaultGold() < cost;
        btn.innerText = `Unlock (${cost} Vault Gold)`;
        btn.addEventListener('click', () => {
          if (auth.purchaseCardUnlock(card.key!, cost)) {
            sound.playUpgrade();
            renderCategory(filter);
          }
        });
        el.classList.add('vault-locked');
        el.appendChild(btn);
      }
      grid.appendChild(el);
    });
    modalBody.appendChild(grid);
  }

  const tabs = modalTabs.querySelectorAll('.modal-tab-btn');
  tabs.forEach(tab => {
    (tab as HTMLElement).onclick = () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.getAttribute('data-filter') || 'ALL';
      renderCategory(filter);
    };
  });

  tabs.forEach(t => t.classList.remove('active'));
  tabs[0].classList.add('active');
  renderCategory('ALL');
}

// --- Deck Viewer, Purge & Forge Modal ---
function showDeckModal(isPurgeMode: boolean = false, isForgeMode: boolean = false) {
  let title = 'Current Grimoire Spellbook';
  let subtitle = `Total Cards: ${engine.masterDeck.length} | Hero HP: ${engine.playerHero.currentHp}/${engine.playerHero.maxHp}`;

  if (isPurgeMode) {
    title = 'Purge Card from Grimoire';
    subtitle = `Select 1 card to permanently burn from your grimoire for ${engine.price(40)} Gold:`;
  } else if (isForgeMode) {
    title = 'Sacred Campfire Forge';
    subtitle = 'Select 1 card to permanently forge into its Ensorcelled (+) form:';
  }

  openModal(title, subtitle, (container) => {
    const grid = document.createElement('div');
    grid.className = 'modal-cards-grid';
    engine.masterDeck.forEach((card) => {
      const el = renderCardElement(card, {
        isPurgeMode,
        isForgeMode: isForgeMode && !card.isUpgraded,
        onClick: () => {
          if (isPurgeMode) {
            showConfirmDialog({
              title: 'Purge Card',
              message: `Permanently burn [${card.name}] from your Grimoire for ${engine.price(40)} Gold?`,
              okLabel: 'Burn Card',
              onConfirm: () => {
                if (engine.purgeCardFromDeck(card.id)) closeModal();
              }
            });
          } else if (isForgeMode) {
            if (card.isUpgraded) {
              showConfirmDialog({
                title: 'Already Ensorcelled',
                message: `[${card.name}] is already forged to (+) rank.`,
                okLabel: 'OK',
                cancelLabel: null,
                onConfirm: () => {}
              });
              return;
            }
            showConfirmDialog({
              title: 'Forge Card (+)',
              message: `Forge [${card.name}] into its upgraded (+) version?`,
              okLabel: 'Forge (+)',
              onConfirm: () => {
                engine.campfireForge(card.id);
                closeModal();
              }
            });
          }
        }
      });
      grid.appendChild(el);
    });
    container.appendChild(grid);
  });
}

// --- How To Play Modal ---
function showHowToPlayModal() {
  openModal(
    'Grimoire of Laws & Tactical Guide',
    'Rules and mechanics for ascending the Spire:',
    (container) => {
      container.innerHTML = `
        <div class="vintage-guide-cards-grid">
          <div class="guide-rule-card">
            <div class="guide-card-header">
              <img src="/icons/node_boss.png" class="guide-card-icon" alt="" />
              <h4>I. Sanctum Pathfinding</h4>
            </div>
            <ul class="guide-rule-list">
              <li><span class="rule-tag skirmish">Skirmish</span> Defeat spire minions for gold spoils and card draft picks.</li>
              <li><span class="rule-tag elite">Elite Champion</span> Tough foes guarding legendary relics and big bounties.</li>
              <li><span class="rule-tag haven">Campfire Haven</span> Rest for 35% Max HP, or permanently Forge a card (+).</li>
              <li><span class="rule-tag shrine">Mystic Shrine</span> Occult narrative encounters offering blessings or gambles.</li>
              <li><span class="rule-tag merchant">Grimvald's Bazaar</span> Buy cards, boost mana/HP, or purge weak draws.</li>
              <li><span class="rule-tag boss">Sanctum Apex</span> Defeat the Floor Archon to advance to the next Sanctum.</li>
            </ul>
          </div>

          <div class="guide-rule-card">
            <div class="guide-card-header">
              <img src="/icons/sword.png" class="guide-card-icon" alt="" />
              <h4>II. Mage Classes</h4>
            </div>
            <ul class="guide-rule-list">
              <li><strong>Aether Arcanist:</strong> Gains +1 Shield per spell. Every 3rd spell in a turn deals 3 direct damage!</li>
              <li><strong>Solar Templar:</strong> Starts battle with 8 Shield. Healing in combat adds +2 bonus Shield.</li>
              <li><strong>Chaos Berserker:</strong> Newly summoned units gain +1 Power on their first turn. Kills heal +3 HP.</li>
            </ul>
          </div>

          <div class="guide-rule-card">
            <div class="guide-card-header">
              <img src="/icons/shield.png" class="guide-card-icon" alt="" />
              <h4>III. Combat &amp; Keywords</h4>
            </div>
            <ul class="guide-rule-list">
              <li><strong>Mana Flow:</strong> Max Mana rises every turn. Use Channel (+1 free) or Transmute (10G for +2) for bursts.</li>
              <li><strong>Taunt Guards:</strong> Must be slain before non-Flying units can hit the enemy Sovereign.</li>
              <li><strong>Flying &amp; Void Shift:</strong> Flies over ground blockers to strike the enemy Sovereign directly.</li>
              <li><strong>Haste / Deathtouch / Lifelink:</strong> Attack turn 1 / Kill in 1 hit / Heal Hero on hit.</li>
            </ul>
          </div>

          <div class="guide-rule-card">
            <div class="guide-card-header">
              <img src="/icons/mana.png" class="guide-card-icon" alt="" />
              <h4>IV. Forging &amp; Deck Thinning</h4>
            </div>
            <ul class="guide-rule-list">
              <li><strong>Ensorcelled (+):</strong> Campfire forging raises creature +2/+2 and upgrades spell values/costs.</li>
              <li><strong>Deck Thinning:</strong> Burning weak cards at the Bazaar helps you draw your strongest threats every hand.</li>
              <li><strong>Adversary Intents:</strong> Read the NEXT banner to know whether to raise Shields or push lethal!</li>
              <li><strong>Burn / Poison:</strong> Damage each turn, then fade by 1. Shields stop Burn, not Poison.</li>
              <li><strong>Shields:</strong> Halve at the start of each turn (the Solar Templar only loses a quarter).</li>
              <li><strong>Wards &amp; Charge Relics:</strong> Wards spring when the enemy acts. Click a full relic to use it.</li>
              <li><strong>Ultimate:</strong> Play cards and slay creatures to charge it.</li>
              <li><strong>Keys:</strong> 1-8 play a card, E end turn, U ultimate, M music, Esc cancel.</li>
            </ul>
          </div>
        </div>
      `;
    }
  );
}

// --- Player Profile & Auth Modal Controller ---
let currentAuthTab: 'profile' | 'switch' | 'leaderboard' = 'profile';

function syncHeaderProfile() {
  queueMicrotask(persistRun); // the Continue button follows the profile
  const user = auth.getCurrentUser();
  if (headerPlayerAvatar) headerPlayerAvatar.src = user.avatar;
  if (headerPlayerName) headerPlayerName.innerText = user.username;
  if (headerPlayerScore) headerPlayerScore.innerHTML = `<img src="/icons/gold.png" class="mini-icon" alt="" /> Best: ${user.highScore}`;
  if (menuUserDisplay) menuUserDisplay.innerText = user.username;
  const menuAvatar = document.getElementById('menu-user-avatar') as HTMLImageElement;
  if (menuAvatar) menuAvatar.src = user.avatar;
}

function openAuthModal(tab: 'profile' | 'switch' | 'leaderboard' = 'profile') {
  currentAuthTab = tab;
  modalAuth.style.display = 'flex';
  renderAuthModalContent();
}

function closeAuthModal() {
  modalAuth.style.display = 'none';
}

function renderAuthModalContent() {
  const user = auth.getCurrentUser();
  [authTabProfile, authTabSwitch, authTabLeaderboard].forEach(t => t.classList.remove('active'));

  if (currentAuthTab === 'profile') {
    authTabProfile.classList.add('active');
    authModalTitle.innerText = `${user.username}'s Career & Achievements`;

    const runsHtml = user.runHistory.length === 0
      ? '<p class="empty-hint">No past runs recorded yet. Ascend the Spire to forge your legend!</p>'
      : `
        <table class="runs-history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Class</th>
              <th>Sanctum</th>
              <th>Outcome</th>
              <th>Deck</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            ${user.runHistory.map(r => `
              <tr class="${r.outcome.toLowerCase()}">
                <td>${r.timestamp.split(',')[0]}</td>
                <td>${r.heroClass}</td>
                <td>Sanctum ${r.floorReached}</td>
                <td><span class="outcome-pill ${r.outcome.toLowerCase()}">${r.outcome}</span></td>
                <td>${r.deckSize} cards</td>
                <td><strong>${r.score} pts</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;

    authModalContent.innerHTML = `
      <div class="user-hero-card">
        <img src="${user.avatar}" alt="${escapeHtml(user.username)}" class="user-avatar-large" />
        <div class="user-identity">
          <h3>${escapeHtml(user.username)}</h3>
          <p class="joined-date">Initiated into the Order: ${user.joinedDate}</p>
          <button id="btn-edit-username" class="btn-text-link">Rename Mage</button>
        </div>
      </div>

      <div class="career-stats-grid">
        <div class="career-stat-card">
          <span class="stat-number">${user.highScore}</span>
          <span class="stat-title"><img src="/icons/node_boss.png" class="mini-icon" alt="" /> High Score</span>
        </div>
        <div class="career-stat-card">
          <span class="stat-number">Sanctum ${user.highestFloor}</span>
          <span class="stat-title"><img src="/icons/sword.png" class="mini-icon" alt="" /> Deepest Ascent</span>
        </div>
        <div class="career-stat-card">
          <span class="stat-number">${user.totalWins} / ${user.totalRuns}</span>
          <span class="stat-title"><img src="/icons/hp.png" class="mini-icon" alt="" /> Victories / Runs</span>
        </div>
        <div class="career-stat-card">
          <span class="stat-number">${user.totalBossesSlain}</span>
          <span class="stat-title"><img src="/icons/node_elite.png" class="mini-icon" alt="" /> Bosses Slain</span>
        </div>
      </div>

      <h4 class="section-title">Ascension Chronicle (Past Runs)</h4>
      ${runsHtml}
    `;

    document.getElementById('btn-edit-username')?.addEventListener('click', () => {
      showConfirmDialog({
        title: 'Rename Mage',
        message: 'Enter a new title for your current profile:',
        okLabel: 'Save Name',
        withInput: true,
        defaultValue: user.username,
        onConfirm: (newName) => {
          if (newName && newName.trim()) {
            try {
              auth.rename(newName);
              syncHeaderProfile();
              renderAuthModalContent();
            } catch (error) {
              // after this dialog has closed
              window.setTimeout(() => showConfirmDialog({ title: 'Name Unavailable', message: (error as Error).message, cancelLabel: null, onConfirm: () => {} }));
            }
          }
        }
      });
    });

  } else if (currentAuthTab === 'switch') {
    authTabSwitch.classList.add('active');
    authModalTitle.innerText = 'Switch Player or Create New Hero';

    const allUsers = auth.getHumanUsers();
    const switchListHtml = allUsers.map(u => `
      <div class="switch-user-card ${u.id === user.id ? 'active-user' : ''}" data-user-id="${u.id}">
        <img src="${u.avatar}" class="switch-avatar" alt="${escapeHtml(u.username)}" />
        <div class="switch-details">
          <strong>${escapeHtml(u.username)}</strong>
          <span>High Score: ${u.highScore} pts | Sanctum ${u.highestFloor} | Runs: ${u.totalRuns}</span>
        </div>
        ${u.id === user.id ? '<span class="active-badge">Active</span>' : '<button class="btn-sm btn-secondary-action">Select</button>'}
      </div>
    `).join('');

    authModalContent.innerHTML = `
      <div class="auth-create-section">
        <h4>Enlist New Mage</h4>
        <div class="form-row">
          <input type="text" id="new-user-name-input" placeholder="Enter Mage Name..." class="game-input" maxlength="${NAME_MAX}" />
        </div>
        <p class="input-label">Select Your Character Portrait:</p>
        <div class="avatar-select-grid">
          ${AVATAR_OPTIONS.map((opt, i) => `
            <div class="avatar-option ${i === 0 ? 'selected' : ''}" data-avatar-url="${opt.url}" title="${opt.name}">
              <img src="${opt.url}" alt="${opt.name}" />
            </div>
          `).join('')}
        </div>
        <button id="btn-create-account" class="btn-primary-action" style="margin-top: 12px;">
          Create &amp; Play
        </button>
      </div>

      <div class="saved-profiles-section">
        <h4>Saved Mages on this Device</h4>
        <div class="switch-users-grid">
          ${switchListHtml}
        </div>
      </div>
    `;

    let selectedAvatarUrl = AVATAR_OPTIONS[0].url;
    authModalContent.querySelectorAll('.avatar-option').forEach(el => {
      el.addEventListener('click', () => {
        authModalContent.querySelectorAll('.avatar-option').forEach(a => a.classList.remove('selected'));
        el.classList.add('selected');
        selectedAvatarUrl = el.getAttribute('data-avatar-url') || AVATAR_OPTIONS[0].url;
      });
    });

    document.getElementById('btn-create-account')?.addEventListener('click', () => {
      const input = document.getElementById('new-user-name-input') as HTMLInputElement;
      const val = input.value.trim();
      if (!val) {
        input.focus();
        input.style.borderColor = '#ef4444';
        return;
      }
      auth.register(val, selectedAvatarUrl);
      syncHeaderProfile();
      currentAuthTab = 'profile';
      renderAuthModalContent();
    });

    authModalContent.querySelectorAll('.switch-user-card').forEach(el => {
      el.addEventListener('click', () => {
        const uName = auth.getHumanUsers().find(u => u.id === el.getAttribute('data-user-id'))?.username;
        if (uName) {
          auth.login(uName);
          syncHeaderProfile();
          currentAuthTab = 'profile';
          renderAuthModalContent();
        }
      });
    });

  } else if (currentAuthTab === 'leaderboard') {
    authTabLeaderboard.classList.add('active');
    authModalTitle.innerText = 'Spire Hall of Fame & Legends';

    const leaderboard = auth.getLeaderboard();
    const userRankIndex = leaderboard.findIndex(u => u.id === user.id);
    const userRank = userRankIndex >= 0 ? userRankIndex + 1 : leaderboard.length;

    const top1 = leaderboard[0];
    const top2 = leaderboard[1];
    const top3 = leaderboard[2];

    const podiumHtml = `
      <div class="hof-podium-zone">
        ${top2 ? `
          <div class="hof-podium-card rank-2 ${top2.id === user.id ? 'is-me' : ''}">
            <div class="podium-crown silver">2ND PLACE</div>
            <div class="podium-avatar-frame silver">
              <img src="${top2.avatar}" class="podium-avatar" alt="" />
            </div>
            <h4 class="podium-name">${escapeHtml(top2.username)}</h4>
            <div class="podium-score">${top2.highScore} PTS</div>
            <span class="podium-subtitle">Sanctum ${top2.highestFloor} • ${top2.totalWins} Wins</span>
          </div>
        ` : ''}

        ${top1 ? `
          <div class="hof-podium-card rank-1 ${top1.id === user.id ? 'is-me' : ''}">
            <div class="podium-crown gold">1ST PLACE</div>
            <div class="podium-avatar-frame gold">
              <img src="${top1.avatar}" class="podium-avatar" alt="" />
            </div>
            <h4 class="podium-name">${escapeHtml(top1.username)}</h4>
            <div class="podium-score">${top1.highScore} PTS</div>
            <span class="podium-subtitle">Sanctum ${top1.highestFloor} • ${top1.totalWins} Wins</span>
          </div>
        ` : ''}

        ${top3 ? `
          <div class="hof-podium-card rank-3 ${top3.id === user.id ? 'is-me' : ''}">
            <div class="podium-crown bronze">3RD PLACE</div>
            <div class="podium-avatar-frame bronze">
              <img src="${top3.avatar}" class="podium-avatar" alt="" />
            </div>
            <h4 class="podium-name">${escapeHtml(top3.username)}</h4>
            <div class="podium-score">${top3.highScore} PTS</div>
            <span class="podium-subtitle">Sanctum ${top3.highestFloor} • ${top3.totalWins} Wins</span>
          </div>
        ` : ''}
      </div>
    `;

    const standingHtml = `
      <div class="hof-standing-banner">
        <div class="standing-tag">YOUR STANDING: <strong>#${userRank}</strong></div>
        <div class="standing-info">
          <img src="${user.avatar}" class="standing-avatar" alt="" />
          <span><strong>${escapeHtml(user.username)}</strong> — ${user.highScore} High Score • Sanctum ${user.highestFloor} • ${user.totalWins} Victories</span>
        </div>
      </div>
    `;

    const rowsHtml = leaderboard.map((u, idx) => {
      const isCurrent = u.id === user.id;
      let rankBadge = `<span class="rank-badge rank-other">#${idx + 1}</span>`;
      if (idx === 0) rankBadge = `<span class="rank-badge rank-1">1st</span>`;
      else if (idx === 1) rankBadge = `<span class="rank-badge rank-2">2nd</span>`;
      else if (idx === 2) rankBadge = `<span class="rank-badge rank-3">3rd</span>`;

      return `
        <tr class="${isCurrent ? 'current-player-row' : ''}">
          <td class="col-rank">${rankBadge}</td>
          <td class="col-player">
            <img src="${u.avatar}" class="leaderboard-avatar" alt="" />
            <span class="player-name">
              ${escapeHtml(u.username)}
              ${u.isLegend ? '<span class="legend-tag">LEGEND</span>' : (isCurrent ? '<span class="you-tag">YOU</span>' : '')}
            </span>
          </td>
          <td class="col-score"><strong>${u.highScore} pts</strong></td>
          <td class="col-sanctum">Sanctum ${u.highestFloor}</td>
          <td class="col-wins"><span class="badge-win">${u.totalWins} Wins</span></td>
          <td class="col-runs">${u.totalRuns} Runs</td>
        </tr>
      `;
    }).join('');

    authModalContent.innerHTML = `
      <div class="hof-container">
        ${podiumHtml}
        ${standingHtml}
        <div class="hof-table-wrap">
          <table class="leaderboard-table">
            <thead>
              <tr>
                <th class="col-rank">Rank</th>
                <th class="col-player">Mage</th>
                <th class="col-score">High Score</th>
                <th class="col-sanctum">Peak Floor</th>
                <th class="col-wins">Victories</th>
                <th class="col-runs">Total Runs</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
}

authTabProfile.addEventListener('click', () => openAuthModal('profile'));
authTabSwitch.addEventListener('click', () => openAuthModal('switch'));
authTabLeaderboard.addEventListener('click', () => openAuthModal('leaderboard'));
modalAuthClose.addEventListener('click', closeAuthModal);

headerBtnAccount?.addEventListener('click', () => openAuthModal('profile'));
headerBtnLeaderboard?.addEventListener('click', () => openAuthModal('leaderboard'));
headerBtnAuth?.addEventListener('click', () => openAuthModal('switch'));
menuBtnSwitchUser?.addEventListener('click', () => openAuthModal('switch'));
menuBtnScores?.addEventListener('click', () => openAuthModal('leaderboard'));
headerBrandBtn?.addEventListener('click', () => {
  if (engine.currentScreen !== 'MAIN_MENU' && engine.currentScreen !== 'CLASS_SELECT') {
    showConfirmDialog({
      title: 'Return to Title Screen',
      message: 'Return to the main title? Current run progress will be abandoned.',
      okLabel: 'Abandon Run',
      onConfirm: abandonRun
    });
  } else {
    engine.setScreen('MAIN_MENU');
  }
});

// --- Victory / Defeat Modals ---
function showVictoryModal() {
  const score = (5 * 250) + engine.playerHero.gold + 500;
  auth.recordRun({
    heroClass: engine.selectedHeroClass?.title || 'Arcanist',
    floorReached: 5,
    score,
    outcome: 'VICTORY',
    deckSize: engine.masterDeck.length,
    goldLeft: engine.playerHero.gold
  });
  auth.addVaultGold(150);
  const next = DIFFICULTIES[engine.difficulty + 1];
  const newlyUnlocked = !!next && unlockedTier(engine.runOwner) <= engine.difficulty;
  unlockTier(engine.runOwner, engine.difficulty + 1);
  syncHeaderProfile();

  openModal(
    'Sovereign of the Spire!',
    'You crushed the Dragon Overlord Vharzul and inscribed your name in the Hall of Fame!',
    (container) => {
      container.innerHTML = `
        <div class="outcome-summary-box">
          <p class="victory-title">Glorious Ascension!</p>
          <p class="outcome-desc">Master Grimoire: ${engine.masterDeck.length} Cards | Final Gold: <img src="/icons/gold.png" class="mini-icon" alt="" /> ${engine.playerHero.gold}</p>
          <p class="outcome-score">Recorded Score: <strong>${score} pts</strong> · +150 Vault Gold</p>
          ${newlyUnlocked ? `<p class="outcome-score">New difficulty unlocked: <strong>${next.name}</strong></p>` : ''}
        </div>
      `;
    },
    () => {
      engine.setScreen('MAIN_MENU');
    }
  );
  modalOnClose = () => engine.setScreen('MAIN_MENU');
}

function showDefeatModal() {
  const score = (engine.currentFloorIndex * 150) + engine.playerHero.gold;
  auth.recordRun({
    heroClass: engine.selectedHeroClass?.title || 'Arcanist',
    floorReached: engine.currentFloorIndex + 1,
    score,
    outcome: 'DEFEATED',
    deckSize: engine.masterDeck.length,
    goldLeft: engine.playerHero.gold
  });
  const vaultEarned = 10 + engine.currentFloorIndex * 20;
  auth.addVaultGold(vaultEarned);
  syncHeaderProfile();

  openModal(
    'Defeat in the Spire',
    `Your spark was extinguished on Sanctum ${engine.currentFloorIndex + 1}.`,
    (container) => {
      container.innerHTML = `
        <div class="outcome-summary-box">
          <p class="defeat-title">The Spire Claims Another</p>
          <p class="outcome-desc">The ancient trials proved overwhelming. Reconstitute your spellbook and ascend anew.</p>
          <p class="outcome-score">Run Score: <strong>${score} pts</strong> recorded to your Profile. +${vaultEarned} Vault Gold.</p>
        </div>
      `;
    },
    () => {
      engine.setScreen('MAIN_MENU');
    }
  );
  modalOnClose = () => engine.setScreen('MAIN_MENU');
}

// ==================== EVENT LISTENERS ====================
menuBtnStart.addEventListener('click', () => {
  sound.playDraw();
  if (!readRun(auth.getCurrentUser().id)) return engine.startNewRun();
  showConfirmDialog({
    title: 'Start a New Run?',
    message: 'Your saved run will be replaced once you pick a hero.',
    okLabel: 'New Run',
    onConfirm: () => engine.startNewRun()
  });
});

menuBtnContinue.addEventListener('click', () => {
  sound.playDraw();
  continueRun();
});

menuBtnCodex.addEventListener('click', () => {
  sound.playDraw();
  showCardCodexModal();
});

menuBtnGuide.addEventListener('click', () => {
  sound.playDraw();
  showHowToPlayModal();
});

menuBtnSound.addEventListener('click', () => {
  const on = sound.toggle();
  menuSoundText.innerText = on ? 'Audio: ON' : 'Audio: MUTED';
  arenaBtnSound.innerHTML = on ? '<img src="/icons/volume.png" class="mini-icon" alt="" /> Audio' : '<img src="/icons/volume.png" class="mini-icon" alt="" /> Muted';
});

classBtnBack.addEventListener('click', () => {
  sound.playDraw();
  engine.setScreen('MAIN_MENU');
});

mapBtnMenu.addEventListener('click', () => {
  showConfirmDialog({
    title: 'Abandon Expedition',
    message: 'Return to Title Screen? Current expedition progress will be reset.',
    okLabel: 'Abandon Run',
    onConfirm: abandonRun
  });
});

mapBtnDeck.addEventListener('click', () => {
  sound.playDraw();
  showDeckModal(false);
});

arenaBtnMenu.addEventListener('click', () => {
  showConfirmDialog({
    title: 'Retreat to Title Screen',
    message: 'Abandon the current combat and expedition?',
    okLabel: 'Retreat',
    onConfirm: abandonRun
  });
});

arenaBtnDeck.addEventListener('click', () => {
  sound.playDraw();
  showDeckModal(false);
});

arenaBtnSound.addEventListener('click', () => {
  const on = sound.toggle();
  arenaBtnSound.innerHTML = on ? '<img src="/icons/volume.png" class="mini-icon" alt="" /> Audio' : '<img src="/icons/volume.png" class="mini-icon" alt="" /> Muted';
  menuSoundText.innerText = on ? 'Audio: ON' : 'Audio: MUTED';
});

btnChannelMana.addEventListener('click', () => {
  engine.channelMana();
});

btnEndTurn.addEventListener('click', () => {
  engine.endTurn();
});

btnToggleHand.addEventListener('click', () => {
  handIsStowed = !handIsStowed;
  sound.playDraw();
  updateUI();
});

const targetEnemyHeroAction = () => {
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
};

enemyAvatar.addEventListener('click', (e) => {
  e.stopPropagation();
  targetEnemyHeroAction();
});

if (enemyHeroBanner) {
  enemyHeroBanner.addEventListener('click', () => {
    targetEnemyHeroAction();
  });
}

playerAvatar.addEventListener('click', (e) => {
  e.stopPropagation();
  if (engine.selectedSpellToCast && engine.selectedSpellToCast.spellTarget === 'FRIENDLY_CREATURE') {
    const idx = engine.playerHand.indexOf(engine.selectedSpellToCast);
    if (idx !== -1) {
      engine.playCardFromHand(idx, 'player_hero');
    }
  }
});

btnUltimate.addEventListener('click', () => engine.useUltimate());
window.addEventListener('pointerdown', () => music.start(), { once: true });

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement) return;
  if (e.key.toLowerCase() === 'm') music.toggle();

  const modalUp = [modalOverlay, modalAuth, modalConfirm, modalEvent].some(m => m.style.display === 'flex');
  if (engine.currentScreen === 'ARENA' && !modalUp && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
    if (e.key.toLowerCase() === 'e') engine.endTurn();
    else if (e.key.toLowerCase() === 'u') engine.useUltimate();
    else if (/^[1-8]$/.test(e.key)) engine.playCardFromHand(Number(e.key) - 1);
  }

  if (e.key === 'Escape') {
    engine.cancelTargeting();
    if (modalConfirm.style.display === 'flex') modalConfirm.style.display = 'none';
    if (modalOverlay.style.display === 'flex' && !rewardModalOpen) closeModal();
    if (modalAuth.style.display === 'flex') closeAuthModal();
  }
});

const arenaElement = document.querySelector('.arena-grand-chamber');
if (arenaElement) {
  arenaElement.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (target === arenaElement || target?.classList?.contains('battlefield-mat') || target?.classList?.contains('arena-battleground-table')) {
      engine.cancelTargeting();
    }
  });
  arenaElement.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    engine.cancelTargeting();
  });
}

shopBtnDeck.addEventListener('click', () => {
  sound.playDraw();
  showDeckModal(false);
});

shopBtnReroll.addEventListener('click', () => {
  engine.rerollShop();
});

serviceBtnMana.addEventListener('click', () => {
  engine.buyManaCapacity();
});

serviceBtnPurge.addEventListener('click', () => {
  showDeckModal(true);
});

serviceBtnHeal.addEventListener('click', () => {
  engine.buyHealthRestoration();
});

serviceBtnMaxHp.addEventListener('click', () => {
  engine.buyMaxHpBoost();
});

shopBtnProceed.addEventListener('click', () => {
  sound.playDraw();
  engine.setScreen('MAP');
});

engine.notifyUpdateFallback = () => updateUI();
engine.onStateChange = () => {
  updateUI();
};
if (import.meta.env.DEV) (window as any).engine = engine; // console access in development only

// Initial Render, Ambient Embers & Gentle Art Preload
syncHeaderProfile();
updateUI();
initAmbientParticles();
document.getElementById("codex-count")!.textContent = String(getAllCardsList().length);
window.setTimeout(() => preloadCardArtwork(), 250);
