import { BattleReward, BossConfig, Card, ChargeTrigger, CreatureInstance, EnemyIntent, GameContext, GamePhase, HeroClass, HeroState, MapNode, ScreenView, ShrineEvent } from './types';
import { createStarterDeck, generateShopInventory, getRandomRewardCards, HERO_CLASSES, instantiateCard, upgradeCard, isGuard, buffCreature } from './cards';
import { getEncounterForNode } from './enemies';
import { FloorMap, generateFloorMap } from './map';
import { getRandomShrineEvent, SHRINE_EVENTS } from './events';
import { RunSave, SavedCard } from './save';
import { DIFFICULTIES } from './difficulty';
import { sound } from './sound';

export interface AttackBlow {
  attackerId: string;
  targetId: string; // a creature, 'enemy_hero' or 'player_hero'
  dealt: number;
  taken: number;
  targetDies: boolean;
  attackerDies: boolean;
}

let instanceCounter = 0;

export const BOARD_LIMIT = 5;
const ENEMY_BOARD_LIMIT = 4;
export const SPARK_MAX = 8;

export const ULTIMATES: Record<string, { name: string; desc: string }> = {
  aether_mage: { name: 'Aether Storm', desc: '3 damage to all enemy creatures, 6 to the enemy Hero, draw 2.' },
  solar_paladin: { name: "Dawn's Judgment", desc: '+12 Shield, heal 6, your creatures gain +1/+1.' },
  chaos_berserker: { name: 'Rampage', desc: 'Your creatures gain +3 Power and can attack again. 5 damage to the enemy Hero.' }
};


function cardIdentity(card: { key?: string; name: string }): string {
  return (card.key || card.name).trim().toLowerCase();
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function uniqueCards(cards: Card[]): Card[] {
  const seen = new Set<string>();
  return cards.filter(card => {
    const identity = cardIdentity(card);
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
}

export class MagicSpireEngine {
  public currentScreen: ScreenView = 'MAIN_MENU';
  public currentFloorIndex: number = 0;
  public turn: number = 1;
  public phase: GamePhase = 'PLAYER_TURN';
  public currentEncounter: BossConfig | null = null;

  // Guard stale async timers across battles & navigation
  private combatSessionId: number = 0;
  private turnTimers: number[] = [];

  // Selected Class & Archetype
  public selectedHeroClass: HeroClass | null = null;
  public difficulty: number = 0;
  public runOwner: string = 'guest'; // profile the run is saved under
  public onBattleStart?: (type: 'BATTLE' | 'ELITE' | 'BOSS', name: string) => void;

  // Spire Map & Node Progress
  public floorMap: FloorMap = generateFloorMap(0);
  public currentMapNode: MapNode | null = null;
  public activeShrineEvent: ShrineEvent | null = null;
  public pendingNextBattleShield: number = 0;

  // Armed wards, ultimate gauge, pending post-combat draft
  public activeWards: Card[] = [];
  public spark: number = 0;
  public pendingReward: BattleReward | null = null;

  // Spells combo counter
  public spellsCastThisTurn: number = 0;
  private enemyHpAtTurnStart: number = 0;

  public playerHero: HeroState = {
    name: 'Planeswalker',
    avatarEmoji: '',
    currentHp: 25,
    maxHp: 25,
    mana: 1,
    maxMana: 1,
    bonusMaxMana: 0,
    shield: 0,
    gold: 50
  };

  public enemyHero: HeroState = {
    name: 'Krenko',
    avatarEmoji: '',
    currentHp: 20,
    maxHp: 20,
    mana: 1,
    maxMana: 1,
    bonusMaxMana: 0,
    shield: 0,
    gold: 0
  };

  public playerBoard: CreatureInstance[] = [];
  public enemyBoard: CreatureInstance[] = [];

  // Active passives during run
  public activeArtifacts: Card[] = [];
  public activeEnchantments: Card[] = [];

  // Decks & Zones
  public masterDeck: Card[] = [];
  public playerLibrary: Card[] = [];
  public playerHand: Card[] = [];
  public playerGraveyard: Card[] = [];

  // Channeling state
  public channeledThisTurn: boolean = false;

  // Shop
  public shopStock: Card[] = [];
  public lastGoldEarned: number = 0;

  public logs: string[] = [];

  // Selection states for target clicks
  public selectedAttacker: CreatureInstance | null = null;
  public selectedSpellToCast: Card | null = null;

  public onStateChange?: () => void;
  // Fired before damage lands, while both fighters are still on screen
  public onAttack?: (blow: AttackBlow) => void;
  public onTriggerEvent?: (event: ShrineEvent) => void;
  public onFloatingEffect?: (type: 'damage' | 'heal' | 'shield' | 'combo', text: string, target: 'player' | 'enemy') => void;
  public notifyUpdateFallback?: () => void;

  constructor() {
    this.masterDeck = createStarterDeck();
    this.currentScreen = 'MAIN_MENU';
  }

  private clearPendingTimers() {
    this.turnTimers.forEach(t => window.clearTimeout(t));
    this.turnTimers = [];
  }

  private scheduleTimer(fn: () => void, ms: number) {
    const id = window.setTimeout(fn, ms);
    this.turnTimers.push(id);
  }

  public setScreen(screen: ScreenView) {
    if (screen !== 'ARENA') {
      this.clearPendingTimers();
      this.combatSessionId += 1;
      this.selectedAttacker = null;
      this.selectedSpellToCast = null;
    }
    this.currentScreen = screen;
    this.notifyUpdate();
  }

  public startNewRun() {
    this.clearPendingTimers();
    this.combatSessionId += 1;
    this.setScreen('CLASS_SELECT');
  }

  public selectClass(classId: string) {
    this.clearPendingTimers();
    this.combatSessionId += 1;
    const heroClass = HERO_CLASSES.find(c => c.id === classId) || HERO_CLASSES[0];
    this.selectedHeroClass = heroClass;
    this.currentFloorIndex = 0;
    this.activeShrineEvent = null;
    this.shopStock = [];
    this.floorMap = generateFloorMap(0);
    this.currentMapNode = null;
    this.pendingNextBattleShield = 0;
    this.activeArtifacts = [];
    this.activeEnchantments = [];
    this.activeWards = [];
    this.spark = 0;
    this.pendingReward = null;
    this.phase = 'PLAYER_TURN';
    this.logs = [];

    this.masterDeck = uniqueCards(heroClass.starterDeckKeys.map(k => instantiateCard(k)));

    if (heroClass.startingRelicKey) {
      const relic = instantiateCard(heroClass.startingRelicKey);
      this.activeArtifacts.push(relic);
    }

    this.playerHero = {
      name: heroClass.name,
      avatarEmoji: heroClass.avatarEmoji,
      avatarUrl: heroClass.avatarUrl,
      currentHp: heroClass.startingHp,
      maxHp: heroClass.startingHp,
      mana: 1,
      maxMana: 1,
      bonusMaxMana: 0,
      shield: 0,
      gold: heroClass.startingGold
    };

    sound.playUpgrade();
    this.log(`Chosen Path: ${heroClass.name}, the ${heroClass.title}.`);
    this.log(`Passive: ${heroClass.passiveName} — ${heroClass.passiveDesc}`);
    this.setScreen('MAP');
  }

  public selectMapNode(node: MapNode) {
    if (!node.isAvailable || node.isCompleted) return;
    this.currentMapNode = node;
    node.isCompleted = true;

    const allNodes = this.floorMap.steps.flat();
    allNodes.forEach(n => (n.isAvailable = false));
    node.nextNodes.forEach(nextId => {
      const next = allNodes.find(n => n.id === nextId);
      if (next) next.isAvailable = true;
    });

    if (node.type === 'BATTLE' || node.type === 'ELITE' || node.type === 'BOSS') {
      this.startCombatEncounter(node.type);
    } else if (node.type === 'CAMPFIRE') {
      sound.playCampfire();
      this.setScreen('CAMPFIRE');
    } else if (node.type === 'SHOP') {
      this.shopStock = this.stockShop();
      this.setScreen('SHOP');
    } else if (node.type === 'EVENT') {
      this.activeShrineEvent = getRandomShrineEvent();
      this.setScreen('MAP');
      if (this.onTriggerEvent) {
        this.onTriggerEvent(this.activeShrineEvent);
      }
    }
  }

  public get tier() {
    return DIFFICULTIES[this.difficulty] || DIFFICULTIES[0];
  }

  public price(base: number): number {
    return Math.round(base * this.tier.prices);
  }

  // Relics in play count as owned even when they were never in the grimoire
  public ownedKeys(): string[] {
    return [...this.masterDeck, ...this.activeArtifacts, ...this.activeEnchantments].map(cardIdentity);
  }

  private stockShop(): Card[] {
    return generateShopInventory(4, undefined, this.ownedKeys())
      .map(card => ({ ...card, price: this.price(card.price) }));
  }

  // Everything needed to resume between two actions. During a fight only the
  // checkpoint taken as it began is kept, so this returns null then.
  public serializeRun(battle: RunSave['battle'] = null): RunSave | null {
    if (!this.selectedHeroClass || this.currentScreen === 'MAIN_MENU' || this.currentScreen === 'CLASS_SELECT') return null;
    const won = this.currentScreen === 'ARENA' && this.phase === 'FLOOR_WON';
    if (this.currentScreen === 'ARENA' && !won && !battle) return null;
    const pack = (cards: Card[]): SavedCard[] => cards.map(c => ({ k: c.key!, u: c.isUpgraded || undefined }));
    const reward = this.pendingReward;
    return {
      v: 1,
      classId: this.selectedHeroClass.id,
      difficulty: this.difficulty,
      floorIndex: this.currentFloorIndex,
      floorMap: this.floorMap,
      mapNodeId: this.currentMapNode?.id ?? null,
      screen: this.currentScreen === 'SHOP' ? 'SHOP' : this.currentScreen === 'CAMPFIRE' ? 'CAMPFIRE' : 'MAP',
      hero: this.playerHero,
      deck: pack(this.masterDeck),
      artifacts: pack(this.activeArtifacts),
      enchantments: pack(this.activeEnchantments),
      spark: this.spark,
      pendingShield: this.pendingNextBattleShield,
      shop: pack(this.shopStock),
      eventId: this.activeShrineEvent?.id ?? null,
      reward: reward && { ...reward, cards: pack(reward.cards) },
      battle
    };
  }

  // Throws if the save names a card or class that no longer exists
  public restoreRun(run: RunSave) {
    const heroClass = HERO_CLASSES.find(c => c.id === run.classId);
    if (!heroClass) throw new Error('Unknown hero class in save');
    const unpack = (cards: SavedCard[]) => cards.map(s => (s.u ? upgradeCard(instantiateCard(s.k)) : instantiateCard(s.k)));
    const deck = unpack(run.deck);
    const artifacts = unpack(run.artifacts);
    const enchantments = unpack(run.enchantments);
    const shop = unpack(run.shop).map(c => ({ ...c, price: Math.round(c.price * (DIFFICULTIES[run.difficulty]?.prices ?? 1)) }));
    const reward = run.reward && { ...run.reward, cards: unpack(run.reward.cards) };

    this.clearPendingTimers();
    this.combatSessionId += 1;
    this.selectedHeroClass = heroClass;
    this.difficulty = run.difficulty || 0;
    this.currentFloorIndex = run.floorIndex;
    this.floorMap = run.floorMap;
    this.currentMapNode = run.floorMap.steps.flat().find(n => n.id === run.mapNodeId) ?? null;
    this.playerHero = { ...run.hero };
    this.masterDeck = deck;
    this.activeArtifacts = artifacts;
    this.activeEnchantments = enchantments;
    this.activeWards = [];
    this.spark = run.spark;
    this.pendingNextBattleShield = run.pendingShield;
    this.shopStock = shop.filter(c => !this.ownedKeys().includes(cardIdentity(c)));
    this.activeShrineEvent = SHRINE_EVENTS.find(e => e.id === run.eventId) ?? null;
    this.pendingReward = reward;
    this.selectedAttacker = null;
    this.selectedSpellToCast = null;
    this.phase = 'PLAYER_TURN';
    this.logs = [];

    if (run.battle) {
      this.startCombatEncounter(run.battle.type, run.battle.name);
    } else {
      this.setScreen(run.screen);
      if (this.activeShrineEvent) this.onTriggerEvent?.(this.activeShrineEvent);
    }
  }

  public startCombatEncounter(nodeType: 'BATTLE' | 'ELITE' | 'BOSS', resumeName?: string) {
    this.clearPendingTimers();
    this.combatSessionId += 1;

    const encounter = getEncounterForNode(nodeType, this.currentFloorIndex, resumeName);
    this.onBattleStart?.(nodeType, encounter.name); // checkpoint before anything changes
    encounter.maxHp = Math.round(encounter.maxHp * this.tier.enemyHp);
    this.currentEncounter = encounter;
    this.turn = 1;
    this.phase = 'PLAYER_TURN';
    this.spellsCastThisTurn = 0;
    this.currentScreen = 'ARENA';

    this.enemyHero = {
      name: `${encounter.name}, ${encounter.title}`,
      avatarEmoji: encounter.avatarEmoji,
      avatarUrl: encounter.avatarUrl,
      currentHp: encounter.maxHp,
      maxHp: encounter.maxHp,
      mana: 1,
      maxMana: 1,
      bonusMaxMana: 0,
      shield: 0,
      gold: encounter.goldReward,
      isEnraged: false
    };

    this.playerBoard = [];
    this.enemyBoard = [];
    this.selectedAttacker = null;
    this.selectedSpellToCast = null;
    this.playerHero.shield = 0;
    this.playerHero.burnStacks = 0;
    this.playerHero.poisonStacks = 0;
    this.playerHero.battleMana = 0;
    this.activeWards = [];
    this.activeArtifacts.forEach(a => { if (a.isChargeRelic) a.charges = 1; });

    if (this.pendingNextBattleShield > 0) {
      this.playerHero.shield += this.pendingNextBattleShield;
      this.onFloatingEffect?.('shield', `+${this.pendingNextBattleShield} SHIELD`, 'player');
      this.pendingNextBattleShield = 0;
    }

    if (this.selectedHeroClass?.id === 'solar_paladin') {
      this.playerHero.shield += 8;
      this.onFloatingEffect?.('shield', '+8 SHIELD', 'player');
    }

    // Relics and auras already in play are not drawn again
    const inPlay = new Set([...this.activeArtifacts, ...this.activeEnchantments].map(cardIdentity));
    this.playerLibrary = shuffle(this.masterDeck.filter(c => !inPlay.has(cardIdentity(c))));
    this.playerHand = [];
    this.playerGraveyard = [];

    for (let i = 0; i < 4; i++) {
      this.drawCardFromLibrary('player');
    }

    this.log(`Encountered ${this.enemyHero.name} (${nodeType}).`);
    this.startPlayerTurn(true);
  }

  public hasArtifact(effectId: string): boolean {
    return this.activeArtifacts.some(a => a.passiveEffectId === effectId);
  }

  public hasEnchantment(effectId: string): boolean {
    return this.activeEnchantments.some(e => e.passiveEffectId === effectId);
  }

  private getEnchantmentBuffTotal(): number {
    let total = 0;
    this.activeEnchantments.forEach(e => {
      if (e.passiveEffectId === 'GLORIOUS_ANTHEM_PLUS') total += 2;
      else if (e.passiveEffectId === 'GLORIOUS_ANTHEM') total += 1;
    });
    return total;
  }

  public startPlayerTurn(isFirstTurn: boolean = false) {
    if (this.currentScreen !== 'ARENA' || this.enemyHero.currentHp <= 0 || this.playerHero.currentHp <= 0) {
      return;
    }

    this.phase = 'PLAYER_TURN';
    this.selectedAttacker = null;
    this.selectedSpellToCast = null;
    this.channeledThisTurn = false;
    this.spellsCastThisTurn = 0;
    this.enemyHpAtTurnStart = this.enemyHero.currentHp;

    if (!isFirstTurn) {
      this.turn += 1;
      this.decayShield('player');
      if (!this.tickStatuses('player')) return;
      this.drawCardFromLibrary('player');
    }

    this.checkEnrage();
    this.refreshIntent();

    let baseMana = Math.min(10, this.turn + this.playerHero.bonusMaxMana);
    if (this.hasArtifact('MANA_VAULT_PLUS')) baseMana += 2;
    else if (this.hasArtifact('MANA_VAULT')) baseMana += 1;
    this.playerHero.maxMana = Math.min(12, baseMana + (this.playerHero.battleMana || 0));
    this.playerHero.mana = this.playerHero.maxMana;

    // Untap friendly units and remove temporary first-turn Bloodfrenzy buff once turn 1 passes
    this.playerBoard.forEach(c => {
      if (!isFirstTurn && c.firstTurnBonusPower && c.firstTurnBonusPower > 0) {
        c.power = Math.max(0, c.power - c.firstTurnBonusPower);
        c.firstTurnBonusPower = 0;
      }
      if (c.isFrozen) {
        c.isFrozen = false;
        c.isTapped = true;
        c.canAttack = false;
        this.log(`${c.name} thaws, losing this turn.`);
      } else {
        c.isTapped = false;
        c.canAttack = !isGuard(c);
      }
    });

    this.activeArtifacts.forEach(art => art.onTurnStart?.(this.getContext()));
    this.activeEnchantments.forEach(ench => ench.onTurnStart?.(this.getContext()));
    if (!isFirstTurn) this.addCharge('TURN_START');

    this.log(`Turn ${this.turn}: ${this.playerHero.mana} Mana.`);
    this.notifyUpdate();
  }

  private refreshIntent() {
    this.enemyHero.intent = this.currentEncounter?.getIntent?.(this.getContext(), this.turn);
  }

  private checkEnrage() {
    const hero = this.enemyHero;
    if (hero.isEnraged || hero.currentHp <= 0 || hero.currentHp > Math.floor(hero.maxHp / 2)) return false;
    hero.isEnraged = true;
    this.log(`ENRAGE: ${hero.name} dropped below half health!`);
    sound.playSpell();
    this.onFloatingEffect?.('damage', 'ENRAGED!', 'enemy');
    return true;
  }

  private decayShield(target: 'player' | 'enemy') {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    // The Solar Templar's shields fade far more slowly
    const slow = target === 'player' && this.selectedHeroClass?.id === 'solar_paladin';
    hero.shield = Math.floor(hero.shield * (slow ? 0.75 : 0.5));
  }

  // Burn is stopped by Shield, Poison is not. Both lose 1 stack per tick.
  // Returns false if the battle ended.
  private tickStatuses(side: 'player' | 'enemy'): boolean {
    const session = this.combatSessionId;
    const hero = side === 'player' ? this.playerHero : this.enemyHero;
    const burn = hero.burnStacks || 0;
    const poison = hero.poisonStacks || 0;
    if (burn) {
      hero.burnStacks = burn - 1;
      this.log(`${hero.name} burns for ${burn}.`);
      this.damageHero(side, burn);
    }
    if (poison && session === this.combatSessionId) {
      hero.poisonStacks = poison - 1;
      this.log(`${hero.name} suffers ${poison} Poison.`);
      this.damageHero(side, poison, true);
    }
    if (session !== this.combatSessionId) return false;

    const board = side === 'player' ? this.playerBoard : this.enemyBoard;
    [...board].forEach(c => {
      const dmg = (c.burnStacks || 0) + (c.poisonStacks || 0);
      if (!dmg) return;
      c.burnStacks = Math.max(0, (c.burnStacks || 0) - 1);
      c.poisonStacks = Math.max(0, (c.poisonStacks || 0) - 1);
      c.currentToughness -= dmg;
      if (c.currentToughness <= 0) this.killCreature(c.instanceId);
    });
    return true;
  }

  private addCharge(trigger: ChargeTrigger) {
    this.activeArtifacts.forEach(relic => {
      if (relic.isChargeRelic && relic.chargeTrigger === trigger) {
        relic.charges = Math.min(relic.maxCharges || 3, (relic.charges || 0) + 1);
      }
    });
  }

  public activateRelic(cardId: string): boolean {
    if (this.phase !== 'PLAYER_TURN' || this.currentScreen !== 'ARENA') return false;
    const relic = this.activeArtifacts.find(a => a.id === cardId);
    if (!relic?.isChargeRelic || (relic.charges || 0) < (relic.maxCharges || 3)) return false;
    relic.charges = 0;
    relic.onActivate?.(this.getContext());
    this.notifyUpdate();
    return true;
  }

  private gainSpark(amount: number = 1) {
    this.spark = Math.min(SPARK_MAX, this.spark + amount);
  }

  public useUltimate(): boolean {
    const id = this.selectedHeroClass?.id;
    if (this.phase !== 'PLAYER_TURN' || this.currentScreen !== 'ARENA' || !id || this.spark < SPARK_MAX) return false;
    this.spark = 0;
    this.selectedAttacker = null;
    this.selectedSpellToCast = null;
    this.onFloatingEffect?.('combo', `${ULTIMATES[id].name.toUpperCase()}!`, 'player');
    this.log(`ULTIMATE: ${ULTIMATES[id].name}!`);
    sound.playUltimate();

    if (id === 'aether_mage') {
      [...this.enemyBoard].forEach(c => {
        c.currentToughness -= 3;
        if (c.currentToughness <= 0) this.killCreature(c.instanceId);
      });
      this.drawCardFromLibrary('player');
      this.drawCardFromLibrary('player');
      this.damageHero('enemy', 6);
    } else if (id === 'solar_paladin') {
      this.addShieldToHero('player', 12);
      this.healHero('player', 6);
      this.playerBoard.forEach(c => {
        buffCreature(c, 1, 1);
      });
    } else {
      this.playerBoard.forEach(c => {
        if (isGuard(c) || c.isFrozen) return;
        c.power += 3;
        c.isTapped = false;
        c.canAttack = true;
      });
      this.damageHero('enemy', 5);
    }
    this.notifyUpdate();
    return true;
  }

  public channelMana(): boolean {
    if (this.phase !== 'PLAYER_TURN') return false;

    if (!this.channeledThisTurn) {
      this.channeledThisTurn = true;
      this.playerHero.mana += 1;
      sound.playArtifact();
      this.onFloatingEffect?.('combo', '+1 MANA', 'player');
      this.log('Channeled ambient leyline energy: Gained +1 Mana for this turn.');
      this.notifyUpdate();
      return true;
    } else {
      if (this.playerHero.gold < 10) {
        this.log('Not enough Gold to transmute mana (requires 10 Gold).');
        this.notifyUpdate();
        return false;
      }
      this.playerHero.gold -= 10;
      this.playerHero.mana += 2;
      sound.playArtifact();
      this.onFloatingEffect?.('combo', '+2 MANA', 'player');
      this.log('Transmuted 10 Gold into +2 Mana.');
      this.notifyUpdate();
      return true;
    }
  }

  public playCardFromHand(cardIndex: number, targetId: string | null = null): boolean {
    if (this.phase !== 'PLAYER_TURN') return false;
    const card = this.playerHand[cardIndex];
    if (!card) return false;

    if (card.type === 'CREATURE' && this.playerBoard.some(c => cardIdentity(c) === cardIdentity(card))) {
      this.log(`Only one copy of ${card.name} can be on your battlefield.`);
      this.notifyUpdate();
      return false;
    }

    if (card.type === 'CREATURE' && this.playerBoard.length >= BOARD_LIMIT) {
      this.log(`Your battlefield is full (${BOARD_LIMIT} creatures).`);
      this.notifyUpdate();
      return false;
    }

    if (this.playerHero.mana < card.manaCost) {
      this.log(`Not enough Mana for ${card.name}! Needs ${card.manaCost} Mana (you have ${this.playerHero.mana}).`);
      this.notifyUpdate();
      return false;
    }

    // Targeted spell validation & target selection mode
    if (card.type === 'SPELL' && card.spellTarget && card.spellTarget !== 'NONE' && targetId === null) {
      if (card.spellTarget === 'ENEMY_CREATURE' && this.enemyBoard.length === 0) {
        this.log(`Cannot cast ${card.name}: no enemy creatures on the battlefield!`);
        this.notifyUpdate();
        return false;
      }

      // Friendly buff spell: if board has no creatures, immediately resolve hero-heal fallback
      if (card.spellTarget === 'FRIENDLY_CREATURE' && this.playerBoard.length === 0) {
        targetId = 'player_hero';
      } else {
        if (this.selectedSpellToCast === card) {
          this.selectedSpellToCast = null;
          this.log(`Cancelled casting [${card.name}].`);
          this.notifyUpdate();
          return true;
        }
        this.selectedAttacker = null;
        this.selectedSpellToCast = card;
        this.log(`Select a target for [${card.name}]...`);
        this.notifyUpdate();
        return true;
      }
    }

    this.playerHero.mana -= card.manaCost;
    this.playerHand.splice(cardIndex, 1);
    this.selectedSpellToCast = null;

    this.gainSpark();

    if (card.type === 'WARD') {
      this.activeWards.push(card);
      sound.playWard();
      this.addCharge('SUMMON');
      this.log(`Set ward [${card.name}]. It springs when the enemy acts.`);
    } else if (card.type === 'CREATURE') {
      const instance = this.spawnCreature(card, 'player')!;
      const isShield = card.keywords?.includes('DEFENDER') || card.keywords?.includes('SHIELD');
      if (isShield) {
        this.log(`Deployed Shield Guard ${card.name} (0/${instance.maxToughness}) to protect your Hero.`);
      } else {
        this.log(`Summoned ${card.name} (${instance.power}/${instance.maxToughness}) to the battlefield.`);
      }
      if (card.onPlay) {
        card.onPlay(targetId, this.getContext());
      }
    } else if (card.type === 'ARTIFACT') {
      this.activeArtifacts.push(card);
      sound.playArtifact();
      if (card.onPlay) card.onPlay(targetId, this.getContext());
      this.log(`Deployed Relic: [${card.name}].`);
    } else if (card.type === 'ENCHANTMENT') {
      this.activeEnchantments.push(card);
      sound.playSpell();
      if (card.onPlay) card.onPlay(targetId, this.getContext());
      this.log(`Cast Enchantment: [${card.name}].`);
    } else {
      this.playerGraveyard.push(card);
      if (card.onPlay) {
        card.onPlay(targetId, this.getContext());
      }

      if (card.type === 'SPELL') {
        this.spellsCastThisTurn += 1;
        this.addCharge('SPELL_CAST');
        this.currentEncounter?.trick?.onSpell?.(this.getContext(), this.spellsCastThisTurn);
        if (this.selectedHeroClass?.id === 'aether_mage') {
          this.addShieldToHero('player', 1);
          if (this.spellsCastThisTurn % 3 === 0) {
            this.damageHero('enemy', 3);
            this.onFloatingEffect?.('combo', '3-SPELL COMBO!', 'enemy');
            this.log('Arcane Resonance: 3rd spell blasted enemy Sovereign for 3 bonus damage!');
          }
        }
      }
    }

    this.notifyUpdate();
    return true;
  }

  public selectCreatureToAttack(creature: CreatureInstance) {
    if (this.phase !== 'PLAYER_TURN') return;
    if (creature.owner !== 'player') return;

    if (creature.keywords.includes('DEFENDER') || creature.keywords.includes('SHIELD') || creature.power === 0) {
      this.log('Shield guards absorb enemy blows to safeguard your Hero.');
      this.notifyUpdate();
      return;
    }

    if (creature.isTapped) {
      this.log(`${creature.name} is tapped (already acted this turn).`);
      this.notifyUpdate();
      return;
    }
    if (!creature.canAttack) {
      this.log(`${creature.name} has summoning sickness and will attack next turn.`);
      this.notifyUpdate();
      return;
    }

    if (this.selectedAttacker?.instanceId === creature.instanceId) {
      this.selectedAttacker = null;
      this.log('Deselected attacker.');
    } else {
      this.selectedSpellToCast = null;
      this.selectedAttacker = creature;
      this.log(`Ready to strike with ${creature.name} (${creature.power}/${creature.currentToughness}). Pick a target!`);
    }
    this.notifyUpdate();
  }

  public cancelTargeting() {
    if (this.selectedAttacker || this.selectedSpellToCast) {
      this.selectedAttacker = null;
      this.selectedSpellToCast = null;
      this.log('Targeting cancelled.');
      this.notifyUpdate();
    }
  }

  private announceAttack(attacker: CreatureInstance, target: CreatureInstance | 'enemy_hero' | 'player_hero', power: number) {
    const creature = typeof target === 'string' ? null : target;
    const lethal = (hit: number, from: CreatureInstance, to: CreatureInstance) =>
      hit > 0 && (from.keywords.includes('DEATHTOUCH') || hit >= to.currentToughness);
    this.onAttack?.({
      attackerId: attacker.instanceId,
      targetId: creature ? creature.instanceId : (target as string),
      dealt: power,
      taken: creature ? creature.power : 0,
      targetDies: !!creature && lethal(power, attacker, creature),
      attackerDies: !!creature && lethal(creature.power, creature, attacker)
    });
  }

  private resolveCreatureClash(attacker: CreatureInstance, defender: CreatureInstance, attackerPower: number) {
    const attackerHasDeathtouch = attacker.keywords.includes('DEATHTOUCH');
    const defenderHasDeathtouch = defender.keywords.includes('DEATHTOUCH');

    if (attackerHasDeathtouch && attackerPower > 0) {
      defender.currentToughness = 0;
    } else {
      defender.currentToughness -= attackerPower;
    }

    if (defender.power > 0) {
      if (defenderHasDeathtouch) {
        attacker.currentToughness = 0;
      } else {
        attacker.currentToughness -= defender.power;
      }
    }

    if (attacker.owner === 'player' && attacker.keywords.includes('LIFELINK') && attackerPower > 0) {
      this.healHero('player', attackerPower);
    }

    if (defender.currentToughness <= 0) {
      this.killCreature(defender.instanceId);
    }
    if (attacker.currentToughness <= 0) {
      this.killCreature(attacker.instanceId);
    }
  }

  public executeAttack(target: CreatureInstance | 'enemy_hero') {
    if (!this.selectedAttacker || this.phase !== 'PLAYER_TURN') return;
    const attacker = this.selectedAttacker;

    let attackPower = attacker.power;
    if (this.hasArtifact('WAR_HORN_PLUS')) {
      attackPower += 2;
    } else if (this.hasArtifact('WAR_HORN')) {
      attackPower += 1;
    }

    const enemyTauntCreatures = this.enemyBoard.filter(c => c.keywords.includes('TAUNT') || c.keywords.includes('DEFENDER'));
    const bypassesGuards = attacker.keywords.includes('FLYING') || !!attacker.canBypassTaunt;
    const isTauntEnforced = enemyTauntCreatures.length > 0 && !bypassesGuards;

    if (isTauntEnforced) {
      if (target === 'enemy_hero' || !(target.keywords.includes('TAUNT') || target.keywords.includes('DEFENDER'))) {
        this.log(`Enemy guards protect their Sovereign! Destroy ${enemyTauntCreatures[0].name} first.`);
        this.notifyUpdate();
        return;
      }
    }

    attacker.isTapped = true;
    attacker.canAttack = false;
    sound.playAttack();
    this.announceAttack(attacker, target, attackPower);

    if (target === 'enemy_hero') {
      this.damageHero('enemy', attackPower);
      this.log(`${attacker.name} struck enemy Sovereign directly for ${attackPower} damage!`);

      if (attacker.keywords.includes('LIFELINK')) {
        this.healHero('player', attackPower);
        this.log(`Lifelink restored ${attackPower} HP to your Hero.`);
      }
    } else {
      const defender = target;
      this.log(`${attacker.name} clashed with ${defender.name}!`);
      this.resolveCreatureClash(attacker, defender, attackPower);
    }

    this.selectedAttacker = null;
    this.notifyUpdate();
  }

  public endTurn() {
    if (this.phase !== 'PLAYER_TURN') return;
    this.clearPendingTimers();
    const session = this.combatSessionId;

    this.phase = 'ENEMY_TURN';
    this.selectedAttacker = null;
    this.selectedSpellToCast = null;
    this.currentEncounter?.trick?.onTurnEnd?.(this.getContext(), this.enemyHero.currentHp < this.enemyHpAtTurnStart);
    this.log('--- Enemy Turn Begins ---');
    this.notifyUpdate();

    this.scheduleTimer(() => {
      if (session === this.combatSessionId && this.phase === 'ENEMY_TURN') {
        this.resolveEnemyTurn(session);
      }
    }, 550);
  }

  private resolveEnemyTurn(session: number) {
    if (session !== this.combatSessionId || this.phase !== 'ENEMY_TURN') return;

    this.decayShield('enemy');
    if (!this.tickStatuses('enemy')) return;

    // Long fights end: from turn 20 the Spire itself turns on you
    if (this.turn >= 20) {
      this.log('The Spire grows impatient...');
      this.damageHero('player', this.turn - 19, true);
      if (session !== this.combatSessionId) return;
    }
    if (this.checkEnrage()) this.refreshIntent();

    // Untap non-frozen enemy units; mark summoned/unfrozen units ready
    this.enemyBoard.forEach(c => {
      if (c.isFrozen) {
        c.canAttack = false;
        c.isTapped = true;
        c.isFrozen = false;
        this.log(`${c.name} is frozen and cannot act this turn.`);
      } else {
        c.isTapped = false;
        c.canAttack = !isGuard(c);
      }
    });

    // Wards spring first; a counter can cancel the enemy's action entirely
    const intent: EnemyIntent = this.enemyHero.intent || { type: 'SPECIAL', icon: '', label: 'Unknown' };
    let countered = false;
    for (const ward of this.activeWards.splice(0)) {
      this.onFloatingEffect?.('combo', 'WARD!', 'player');
      if (ward.onWardTrigger?.(intent, this.getContext())) countered = true;
      this.playerGraveyard.push(ward);
      if (session !== this.combatSessionId) return;
    }

    if (!countered) this.currentEncounter?.act(this.getContext());
    this.notifyUpdate();
    if (session !== this.combatSessionId) return;

    this.scheduleTimer(() => this.enemyAttackStep(session, [...this.enemyBoard]), 600);
  }

  // Enemies strike one at a time so each blow can be read
  private enemyAttackStep(session: number, queue: CreatureInstance[]) {
    if (session !== this.combatSessionId || this.phase !== 'ENEMY_TURN') return;

    let attacker: CreatureInstance | undefined;
    while ((attacker = queue.shift())) {
      if (attacker.canAttack && !attacker.isTapped && attacker.currentToughness > 0 && attacker.power > 0 && this.enemyBoard.includes(attacker)) break;
    }

    if (!attacker) {
      this.scheduleTimer(() => {
        if (session === this.combatSessionId && this.phase === 'ENEMY_TURN') this.startPlayerTurn(false);
      }, 450);
      return;
    }

    attacker.isTapped = true;
    attacker.canAttack = false;
    sound.playAttack();

    // Flyers soar past guards that cannot fly
    const flies = attacker.keywords.includes('FLYING') || !!attacker.canBypassTaunt;
    const guard = this.playerBoard.find(c =>
      (isGuard(c) || c.keywords.includes('TAUNT')) && (!flies || c.keywords.includes('FLYING'))
    );

    this.announceAttack(attacker, guard || 'player_hero', attacker.power);

    if (guard) {
      this.log(`Guard ${guard.name} intercepted ${attacker.name}!`);
      this.onFloatingEffect?.('shield', `-${attacker.power} BLOCK`, 'player');
      this.resolveCreatureClash(attacker, guard, attacker.power);
    } else {
      this.log(`${attacker.name} struck your Hero for ${attacker.power}!`);
      this.damageHero('player', attacker.power);
      if (attacker.keywords.includes('LIFELINK') && session === this.combatSessionId) {
        this.healHero('enemy', attacker.power);
      }
    }

    if (session !== this.combatSessionId) return;
    this.notifyUpdate();
    this.scheduleTimer(() => this.enemyAttackStep(session, queue), 480);
  }

  private handleFloorVictory() {
    this.clearPendingTimers();
    this.combatSessionId += 1;
    sound.playVictory();
    const goldEarned = this.enemyHero.gold || 30;
    this.lastGoldEarned = goldEarned;
    this.playerHero.gold += goldEarned;
    sound.playCoin();

    this.log(`Victory! Defeated ${this.enemyHero.name}! Earned +${goldEarned} Gold Coins.`);

    // Elite Encounters award an unowned Relic
    let relicName: string | undefined;
    if (this.currentMapNode?.type === 'ELITE') {
      const pool = ['war_horn', 'ring_of_regeneration', 'mana_vault_relic', 'ember_core_relic', 'aegis_reactor'];
      const unowned = pool.filter(k => !this.ownedKeys().includes(k));
      if (unowned.length > 0) {
        const relic = instantiateCard(unowned[Math.floor(Math.random() * unowned.length)]);
        this.activeArtifacts.push(relic);
        relicName = relic.name;
        this.log(`Elite Spoils: Acquired Relic [${relic.name}]!`);
      } else {
        this.playerHero.gold += 35;
        this.log('Elite Spoils: +35 bonus Gold.');
      }
    }

    const isBoss = this.currentMapNode?.type === 'BOSS';
    this.activeWards = [];

    if (isBoss && this.currentFloorIndex >= 4) {
      this.phase = 'VICTORY';
      this.currentScreen = 'ARENA';
      this.log('GLORY! You have conquered the Magic Spire!');
      this.notifyUpdate();
      return;
    }

    this.phase = 'FLOOR_WON';
    this.pendingReward = {
      gold: goldEarned,
      skipGold: 15,
      relicName,
      cards: getRandomRewardCards(3, undefined, this.ownedKeys())
    };
    if (isBoss) {
      this.currentFloorIndex += 1;
      this.floorMap = generateFloorMap(this.currentFloorIndex);
      this.healHero('player', Math.round(this.playerHero.maxHp * this.tier.bossHeal));
      this.log(`Ascended to Sanctum ${this.currentFloorIndex + 1}!`);
    }

    // Stay on the battlefield long enough to see the killing blow land
    const session = this.combatSessionId;
    this.notifyUpdate();
    this.scheduleTimer(() => {
      if (session !== this.combatSessionId) return;
      this.setScreen('MAP');
      this.notifyUpdate();
    }, 2000);
  }

  // Take one drafted card, or pass for gold
  public claimReward(cardId: string | null) {
    const reward = this.pendingReward;
    if (!reward) return;
    this.pendingReward = null;
    const card = reward.cards.find(c => c.id === cardId);
    if (card) {
      this.masterDeck.push(card);
      sound.playBuy();
      this.log(`Drafted [${card.name}].`);
    } else {
      this.playerHero.gold += reward.skipGold;
      sound.playCoin();
    }
    this.notifyUpdate();
  }

  public campfireRest(): void {
    const healAmount = Math.round(this.playerHero.maxHp * this.tier.campfireHeal);
    this.healHero('player', healAmount);
    sound.playHeal();
    this.log(`Rested by the campfire embers: Restored +${healAmount} HP.`);
    this.setScreen('MAP');
  }

  // A relic or aura already in play is upgraded along with the grimoire copy
  public forgeDeckCard(index: number): Card {
    const forged = upgradeCard(this.masterDeck[index]);
    this.masterDeck[index] = forged;
    for (const inPlay of [this.activeArtifacts, this.activeEnchantments]) {
      const i = inPlay.findIndex(c => cardIdentity(c) === cardIdentity(forged));
      if (i !== -1) inPlay[i] = { ...forged, charges: Math.min(inPlay[i].charges ?? 0, forged.maxCharges ?? 3) };
    }
    return forged;
  }

  public campfireForge(cardId: string): boolean {
    const idx = this.masterDeck.findIndex(c => c.id === cardId);
    if (idx === -1) return false;
    const original = this.masterDeck[idx];
    if (original.isUpgraded) return false;

    this.forgeDeckCard(idx);
    sound.playUpgrade();
    this.log(`Ensorcelled [${original.name}] into [${this.masterDeck[idx].name}]!`);
    this.setScreen('MAP');
    return true;
  }

  public buyCardFromShop(cardId: string): boolean {
    const cardIndex = this.shopStock.findIndex(c => c.id === cardId);
    if (cardIndex === -1) return false;
    const card = this.shopStock[cardIndex];

    if (this.ownedKeys().includes(cardIdentity(card))) {
      this.log(`[${card.name}] is already yours; copies are not allowed.`);
      this.notifyUpdate();
      return false;
    }

    if (this.playerHero.gold < card.price) {
      this.log(`Not enough Gold to buy [${card.name}]! Costs ${card.price}, you have ${this.playerHero.gold}.`);
      this.notifyUpdate();
      return false;
    }

    this.playerHero.gold -= card.price;
    this.shopStock.splice(cardIndex, 1);
    this.masterDeck.push(card);
    sound.playBuy();
    this.log(`Purchased [${card.name}] for ${card.price} Gold! Added to Grimoire.`);
    this.notifyUpdate();
    return true;
  }

  public purgeCardFromDeck(cardId: string, cost: number = this.price(40)): boolean {
    if (this.masterDeck.length <= 5) {
      this.log('Your Grimoire is too lean! You must keep at least 5 cards.');
      this.notifyUpdate();
      return false;
    }
    if (this.playerHero.gold < cost) {
      this.log(`Not enough Gold to purge a card! Costs ${cost} Gold.`);
      this.notifyUpdate();
      return false;
    }

    const cardIndex = this.masterDeck.findIndex(c => c.id === cardId);
    if (cardIndex === -1) return false;

    const removedCard = this.masterDeck[cardIndex];
    this.playerHero.gold -= cost;
    this.masterDeck.splice(cardIndex, 1);
    sound.playAttack();
    this.log(`Permanently burned [${removedCard.name}] from your Grimoire for ${cost} Gold.`);
    this.notifyUpdate();
    return true;
  }

  public buyHealthRestoration(healAmount: number = 10, cost: number = this.price(25)): boolean {
    if (this.playerHero.currentHp >= this.playerHero.maxHp) {
      this.log('Your health is already full!');
      this.notifyUpdate();
      return false;
    }
    if (this.playerHero.gold < cost) {
      this.log(`Not enough Gold! Healing costs ${cost} Gold.`);
      this.notifyUpdate();
      return false;
    }

    this.playerHero.gold -= cost;
    this.healHero('player', healAmount);
    sound.playHeal();
    this.log(`Drank Flask of Vitality (+${healAmount} HP) for ${cost} Gold.`);
    this.notifyUpdate();
    return true;
  }

  public buyManaCapacity(cost: number = this.price(40)): boolean {
    if (this.playerHero.gold < cost) {
      this.log(`Not enough Gold! Mana Attunement costs ${cost} Gold.`);
      this.notifyUpdate();
      return false;
    }

    this.playerHero.gold -= cost;
    this.playerHero.bonusMaxMana += 1;
    sound.playBuy();
    this.log(`Attuned with Arcane Core (+1 Permanent Max Mana for the run) for ${cost} Gold.`);
    this.notifyUpdate();
    return true;
  }

  public buyMaxHpBoost(boostAmount: number = 5, cost: number = this.price(45)): boolean {
    if (this.playerHero.gold < cost) {
      this.log(`Not enough Gold! Titan's Elixir costs ${cost} Gold.`);
      this.notifyUpdate();
      return false;
    }

    this.playerHero.gold -= cost;
    this.playerHero.maxHp += boostAmount;
    this.playerHero.currentHp += boostAmount;
    sound.playBuy();
    this.log(`Imbibed Titan's Elixir (+${boostAmount} Max HP) for ${cost} Gold.`);
    this.notifyUpdate();
    return true;
  }

  public rerollShop(cost: number = this.price(15)): boolean {
    if (this.playerHero.gold < cost) {
      this.log(`Not enough Gold to restock! Needs ${cost} Gold.`);
      this.notifyUpdate();
      return false;
    }

    this.playerHero.gold -= cost;
    this.shopStock = this.stockShop();
    sound.playCoin();
    this.log(`Grimvald restocked the Bazaar for ${cost} Gold.`);
    this.notifyUpdate();
    return true;
  }

  // What an enemy creature really arrives with on this floor and difficulty
  public enemyStats(power: number, toughness: number, isShield = false): { power: number; toughness: number } {
    const depth = this.currentMapNode?.type === 'BOSS' ? 0 : this.currentFloorIndex;
    return {
      power: isShield ? 0 : power + Math.floor(depth / 2),
      toughness: toughness + depth + this.tier.enemyToughness
    };
  }

  public spawnCreature(card: Card, owner: 'player' | 'enemy'): CreatureInstance | null {
    const board = owner === 'player' ? this.playerBoard : this.enemyBoard;
    if (board.length >= (owner === 'player' ? BOARD_LIMIT : ENEMY_BOARD_LIMIT)) return null;

    instanceCounter += 1;
    sound.playSummon();

    const isShield = card.keywords?.includes('DEFENDER') || card.keywords?.includes('SHIELD');
    let { power: initialPower, toughness: initialToughness } = owner === 'enemy'
      ? this.enemyStats(card.power || 1, card.toughness || 1, isShield)
      : { power: isShield ? 0 : (card.power || 1), toughness: card.toughness || 1 };
    let firstTurnBonusPower = 0;

    if (owner === 'player') {
      const anthemBonus = this.getEnchantmentBuffTotal();
      if (anthemBonus > 0) {
        if (!isShield) initialPower += anthemBonus;
        initialToughness += anthemBonus;
      }

      if (this.selectedHeroClass?.id === 'chaos_berserker' && !isShield) {
        initialPower += 1;
        firstTurnBonusPower = 1;
        this.onFloatingEffect?.('combo', '+1 FRENZY', 'player');
      }
    }

    const instance: CreatureInstance = {
      instanceId: `creature_${instanceCounter}_${Date.now()}`,
      key: card.key,
      name: card.name,
      artEmoji: card.artEmoji,
      imageUrl: card.imageUrl,
      basePower: initialPower - firstTurnBonusPower,
      power: initialPower,
      maxToughness: initialToughness,
      currentToughness: initialToughness,
      keywords: card.keywords ? [...card.keywords] : [],
      canAttack: !isShield && (card.keywords?.includes('HASTE') || false),
      isTapped: false,
      isFrozen: false,
      canBypassTaunt: card.key === 'void_stalker',
      tribe: card.tribe,
      colorIdentity: card.colorIdentity,
      firstTurnBonusPower,
      owner,
      sourceCard: owner === 'player' ? card : undefined
    };

    if (owner === 'player') {
      this.playerBoard.push(instance);
      this.addCharge('SUMMON');
    } else {
      this.enemyBoard.push(instance);
    }

    return instance;
  }

  public killCreature(instanceId: string) {
    const enemy = this.enemyBoard.find(c => c.instanceId === instanceId);
    const friend = this.playerBoard.find(c => c.instanceId === instanceId);
    if (!enemy && !friend) return;

    // Splice in place so GameContext references to the boards stay valid
    const board = enemy ? this.enemyBoard : this.playerBoard;
    board.splice(board.indexOf((enemy || friend)!), 1);
    this.addCharge('CREATURE_DIE');

    if (friend?.sourceCard) this.playerGraveyard.push(friend.sourceCard);
    if (friend) this.currentEncounter?.trick?.onAllyDeath?.(this.getContext());
    if (enemy) {
      this.gainSpark();
      if (this.selectedHeroClass?.id === 'chaos_berserker') this.healHero('player', 3);
    }
  }

  public damageHero(target: 'player' | 'enemy', amount: number, piercing: boolean = false) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    if (hero.currentHp <= 0 || this.phase === 'FLOOR_WON' || this.phase === 'VICTORY' || this.phase === 'DEFEAT') return;

    let damageToHp = amount;
    if (hero.shield > 0 && !piercing) {
      const absorbed = Math.min(hero.shield, damageToHp);
      hero.shield -= absorbed;
      damageToHp -= absorbed;
      this.onFloatingEffect?.('shield', `-${absorbed} BLOCK`, target);
    }

    if (damageToHp > 0) {
      hero.currentHp = Math.max(0, hero.currentHp - damageToHp);
      this.onFloatingEffect?.('damage', `-${damageToHp}`, target);
      if (target === 'enemy' && this.checkEnrage()) this.refreshIntent();
    }

    if (hero.currentHp <= 0) {
      if (target === 'enemy') this.handleFloorVictory();
      else this.handleDefeat();
    }
  }

  public healHero(target: 'player' | 'enemy', amount: number) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    hero.currentHp = Math.min(hero.maxHp, hero.currentHp + amount);
    this.onFloatingEffect?.('heal', `+${amount} HP`, target);

    if (target === 'player' && this.selectedHeroClass?.id === 'solar_paladin' && this.currentScreen === 'ARENA') {
      this.addShieldToHero('player', 2);
      this.log('Divine Aegis: Holy healing generated +2 Shield!');
    }
  }

  public addShieldToHero(target: 'player' | 'enemy', amount: number) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    hero.shield += amount;
    if (target === 'player') this.addCharge('SHIELD_GAINED');
    this.onFloatingEffect?.('shield', `+${amount} SHIELD`, target);
  }

  public addManaToHero(target: 'player' | 'enemy', amount: number) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    hero.mana += amount;
  }

  public drawCardFromLibrary(owner: 'player' | 'enemy') {
    if (owner === 'player') {
      if (this.playerLibrary.length === 0) {
        if (this.playerGraveyard.length > 0) {
          this.playerLibrary = shuffle(this.playerGraveyard);
          this.playerGraveyard = [];
          this.log('Grimoire library reshuffled from crypt.');
        } else {
          return;
        }
      }

      if (this.playerLibrary.length > 0 && this.playerHand.length < 8) {
        const alreadyInPlay = new Set([
          ...this.playerHand.map(cardIdentity),
          ...this.playerBoard.map(cardIdentity)
        ]);
        const drawIndex = this.playerLibrary.findIndex(card => !alreadyInPlay.has(cardIdentity(card)));
        if (drawIndex === -1) return;
        const [drawn] = this.playerLibrary.splice(drawIndex, 1);
        this.playerHand.push(drawn);
        sound.playDraw();
      }
    }
  }

  private handleDefeat() {
    this.clearPendingTimers();
    this.combatSessionId += 1;
    sound.playDefeat();
    this.phase = 'DEFEAT';
    this.currentScreen = 'ARENA';
    this.log(`Defeat! Your Planeswalker has fallen before ${this.enemyHero.name}.`);
    this.notifyUpdate();
  }

  public log(msg: string) {
    this.logs.unshift(msg);
    if (this.logs.length > 60) this.logs.pop();
  }

  public getContext(): GameContext {
    return {
      turn: this.turn,
      playerHero: this.playerHero,
      enemyHero: this.enemyHero,
      playerBoard: this.playerBoard,
      enemyBoard: this.enemyBoard,
      activeArtifacts: this.activeArtifacts,
      activeEnchantments: this.activeEnchantments,
      log: (msg: string) => this.log(msg),
      drawCard: (owner, count = 1) => {
        for (let i = 0; i < count; i++) this.drawCardFromLibrary(owner);
      },
      dealDamageToHero: (target, amount) => this.damageHero(target, amount),
      healHero: (target, amount) => this.healHero(target, amount),
      addShieldToHero: (target, amount) => this.addShieldToHero(target, amount),
      addManaToHero: (target, amount) => this.addManaToHero(target, amount),
      destroyCreature: (id) => this.killCreature(id),
      summonCreature: (card, owner) => this.spawnCreature(card, owner),
      enemyStats: (power, toughness, isShield) => this.enemyStats(power, toughness, isShield),
      inflictBurn: (target, stacks) => this.inflictStatus(target, 'burnStacks', stacks),
      inflictPoison: (target, stacks) => this.inflictStatus(target, 'poisonStacks', stacks),
      cleanseStatus: (target, stacks) => this.cleanseStatus(target, stacks)
    };
  }

  private inflictStatus(target: 'player' | 'enemy' | string, status: 'burnStacks' | 'poisonStacks', stacks: number) {
    const amount = Math.max(0, Math.floor(stacks));
    if (!amount) return;
    if (target === 'player' || target === 'enemy') {
      const hero = target === 'player' ? this.playerHero : this.enemyHero;
      hero[status] = (hero[status] || 0) + amount;
      this.log(`${hero.name} gained ${amount} ${status === 'burnStacks' ? 'Burn' : 'Poison'} stack${amount === 1 ? '' : 's'}.`);
      return;
    }
    const creature = [...this.playerBoard, ...this.enemyBoard].find(c => c.instanceId === target);
    if (creature) {
      creature[status] = (creature[status] || 0) + amount;
      this.log(`${creature.name} gained ${amount} ${status === 'burnStacks' ? 'Burn' : 'Poison'} stack${amount === 1 ? '' : 's'}.`);
    }
  }

  private cleanseStatus(target: 'player' | 'enemy', stacks = Number.POSITIVE_INFINITY) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    const amount = Math.max(0, Math.floor(stacks));
    hero.burnStacks = Math.max(0, (hero.burnStacks || 0) - amount);
    hero.poisonStacks = Math.max(0, (hero.poisonStacks || 0) - amount);
    this.log(`${hero.name} was cleansed of status effects.`);
  }

  private notifyUpdate() {
    if (this.onStateChange) {
      this.onStateChange();
    }
  }
}
