export type CardType = 'CREATURE' | 'SPELL' | 'ARTIFACT' | 'ENCHANTMENT' | 'POTION' | 'WARD';
export type Keyword = 'HASTE' | 'TAUNT' | 'FLYING' | 'LIFELINK' | 'DEATHTOUCH' | 'DEFENDER' | 'SHIELD';
export type Rarity = 'COMMON' | 'UNCOMMON' | 'RARE' | 'MYTHIC';
export type Tribe = 'GOBLIN' | 'KNIGHT' | 'ANGEL' | 'DRAGON' | 'ELEMENTAL' | 'VENOM' | 'UNDEAD' | 'CONSTRUCT' | 'BEAST' | 'ELF';
export type ColorIdentity = 'FIRE' | 'TOXIC' | 'ARCANE' | 'HOLY' | 'SHADOW' | 'IRON';
export type ChargeTrigger = 'SPELL_CAST' | 'CREATURE_DIE' | 'DAMAGE_DEALT' | 'TURN_START' | 'SHIELD_GAINED' | 'SUMMON';

export interface Card {
  id: string;
  key?: string; // Database key for art lookup
  name: string;
  manaCost: number;
  type: CardType;
  rarity: Rarity;
  price: number; // Shop price in gold
  subType?: string; // e.g. "Goblin", "Dragon", "Relic", "Aura", "Instant", "Sorcery", "Shield"
  tribe?: Tribe;
  colorIdentity?: ColorIdentity;
  power?: number;   // For creatures
  toughness?: number; // For creatures
  keywords?: Keyword[];
  description: string;
  artEmoji: string;
  imageUrl?: string;
  isUpgraded?: boolean;
  upgradeCount?: number;
  unlockRequired?: boolean; // Exclusive cards only available once purchased & unlocked
  unlockCost?: number;      // Persistent Vault Gold / Bazaar unlock cost
  spellTarget?: 'ANY' | 'ENEMY_CREATURE' | 'FRIENDLY_CREATURE' | 'ENEMY_HERO' | 'ALL_ENEMIES' | 'NONE';
  onPlay?: (targetId: string | null, ctx: GameContext) => void;
  // For Artifacts / Charge Relics / Enchantments
  passiveEffectId?: string;
  isChargeRelic?: boolean;
  maxCharges?: number;
  charges?: number;
  chargeTrigger?: ChargeTrigger;
  onActivate?: (ctx: GameContext) => void;
  onTurnStart?: (ctx: GameContext) => void;
  onHeroDamageReceived?: (amount: number, ctx: GameContext) => number;
  // For Instant-Speed Reserve Wards (triggered during Enemy Turn if Mana reserved)
  wardReserveCost?: number;
  wardTrigger?: 'ENEMY_SPELL_OR_SUMMON' | 'ENEMY_ANY_ACTION' | 'ENEMY_ATTACK';
  onWardTrigger?: (intent: EnemyIntent, ctx: GameContext) => boolean;
}

export interface CreatureInstance {
  instanceId: string;
  key?: string;
  name: string;
  artEmoji: string;
  imageUrl?: string;
  basePower: number;
  power: number;
  maxToughness: number;
  currentToughness: number;
  keywords: Keyword[];
  canAttack: boolean;
  isTapped: boolean;
  isFrozen?: boolean;
  canBypassTaunt?: boolean;
  firstTurnBonusPower?: number;
  tribe?: Tribe;
  colorIdentity?: ColorIdentity;
  burnStacks?: number;
  poisonStacks?: number;
  owner: 'player' | 'enemy';
  sourceCard?: Card; // returns to the crypt when a friendly creature dies
}

export interface EnemyIntent {
  type: 'ATTACK' | 'DEFEND' | 'SUMMON' | 'SPECIAL';
  icon: string;
  label: string;
  value?: number;
}

export interface HeroState {
  name: string;
  avatarEmoji: string;
  avatarUrl?: string;
  currentHp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  bonusMaxMana: number; // Persistent bonus max mana
  shield: number;       // Block/Shield absorbing direct damage
  gold: number;
  burnStacks?: number;
  poisonStacks?: number;
  intent?: EnemyIntent;
  isEnraged?: boolean;
  battleMana?: number; // extra max mana for the current battle only
}

export interface BossAction {
  name: string;
  description: string;
  execute: (ctx: GameContext) => void;
}

// A standing rule that changes how a boss has to be fought
export interface BossTrick {
  name: string;
  text: string;
  onTurnEnd?: (ctx: GameContext, damaged: boolean) => void; // as the player ends a turn
  onSpell?: (ctx: GameContext, spellsThisTurn: number) => void;
  onAllyDeath?: (ctx: GameContext) => void; // one of the player's creatures died
}

export interface BossConfig {
  trick?: BossTrick;
  name: string;
  title: string;
  avatarEmoji: string;
  avatarUrl?: string;
  maxHp: number;
  goldReward: number;
  deck: Card[];
  act: (ctx: GameContext) => void;
  getIntent?: (ctx: GameContext, turn: number) => EnemyIntent;
}

export interface GameContext {
  turn: number;
  playerHero: HeroState;
  enemyHero: HeroState;
  playerBoard: CreatureInstance[];
  enemyBoard: CreatureInstance[];
  activeArtifacts: Card[];
  activeEnchantments: Card[];
  log: (msg: string) => void;
  drawCard: (owner: 'player' | 'enemy', count?: number) => void;
  dealDamageToHero: (target: 'player' | 'enemy', amount: number) => void;
  healHero: (target: 'player' | 'enemy', amount: number) => void;
  addShieldToHero: (target: 'player' | 'enemy', amount: number) => void;
  addManaToHero: (target: 'player' | 'enemy', amount: number) => void;
  destroyCreature: (instanceId: string) => void;
  summonCreature: (card: Card, owner: 'player' | 'enemy') => CreatureInstance | null;
  enemyStats: (power: number, toughness: number, isShield?: boolean) => { power: number; toughness: number };
  inflictBurn: (target: 'player' | 'enemy' | string, stacks: number) => void;
  inflictPoison: (target: 'player' | 'enemy' | string, stacks: number) => void;
  cleanseStatus: (target: 'player' | 'enemy', stacks?: number) => void;
}

export interface BattleReward {
  gold: number;
  skipGold: number;
  relicName?: string;
  cards: Card[];
}

export type GamePhase = 'PLAYER_TURN' | 'ENEMY_TURN' | 'FLOOR_WON' | 'SHOP' | 'VICTORY' | 'DEFEAT';
export type ScreenView = 'MAIN_MENU' | 'CLASS_SELECT' | 'MAP' | 'ARENA' | 'SHOP' | 'CAMPFIRE' | 'COLLECTION' | 'HOW_TO_PLAY' | 'DECK_VIEW';

export interface HeroClass {
  id: string;
  name: string;
  title: string;
  avatarEmoji: string;
  avatarUrl?: string;
  description: string;
  passiveName: string;
  passiveDesc: string;
  startingHp: number;
  startingGold: number;
  startingRelicKey: string;
  starterDeckKeys: string[];
}

export type MapNodeType = 'BATTLE' | 'ELITE' | 'EVENT' | 'CAMPFIRE' | 'SHOP' | 'BOSS';

export interface MapNode {
  id: string;
  floor: number;
  step: number; // 0..3 (3 is boss)
  lane: number; // 0, 1, 2
  type: MapNodeType;
  title: string;
  icon: string;
  nextNodes: string[];
  isCompleted: boolean;
  isAvailable: boolean;
}

export interface EventChoice {
  label: string;
  description: string;
  effect: (engine: any) => string;
  condition?: (engine: any) => boolean;
}

export interface ShrineEvent {
  id: string;
  title: string;
  icon: string;
  narration: string;
  choices: EventChoice[];
}
