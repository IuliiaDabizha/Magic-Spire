export type CardType = 'CREATURE' | 'SPELL' | 'ARTIFACT' | 'ENCHANTMENT' | 'POTION';
export type Keyword = 'HASTE' | 'TAUNT' | 'FLYING' | 'LIFELINK' | 'DEATHTOUCH' | 'DEFENDER' | 'SHIELD';
export type Rarity = 'COMMON' | 'UNCOMMON' | 'RARE' | 'MYTHIC';

export interface Card {
  id: string;
  key?: string; // Database key for art lookup
  name: string;
  manaCost: number;
  type: CardType;
  rarity: Rarity;
  price: number; // Shop price in gold
  subType?: string; // e.g. "Goblin", "Dragon", "Relic", "Aura", "Instant", "Sorcery", "Shield"
  power?: number;   // For creatures
  toughness?: number; // For creatures
  keywords?: Keyword[];
  description: string;
  artEmoji: string;
  spellTarget?: 'ANY' | 'ENEMY_CREATURE' | 'FRIENDLY_CREATURE' | 'ENEMY_HERO' | 'ALL_ENEMIES' | 'NONE';
  onPlay?: (targetId: string | null, ctx: GameContext) => void;
  // For Artifacts / Enchantments
  passiveEffectId?: string;
  onTurnStart?: (ctx: GameContext) => void;
  onHeroDamageReceived?: (amount: number, ctx: GameContext) => number;
}

export interface CreatureInstance {
  instanceId: string;
  key?: string;
  name: string;
  artEmoji: string;
  basePower: number;
  power: number;
  maxToughness: number;
  currentToughness: number;
  keywords: Keyword[];
  canAttack: boolean;
  isTapped: boolean;
  owner: 'player' | 'enemy';
}

export interface HeroState {
  name: string;
  avatarEmoji: string;
  currentHp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  bonusMaxMana: number; // Persistent bonus max mana
  shield: number;       // Block/Shield absorbing direct damage
  gold: number;
}

export interface BossAction {
  name: string;
  description: string;
  execute: (ctx: GameContext) => void;
}

export interface BossConfig {
  name: string;
  title: string;
  avatarEmoji: string;
  maxHp: number;
  goldReward: number;
  deck: Card[];
  act: (ctx: GameContext) => void;
}

export interface GameContext {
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
}

export type GamePhase = 'PLAYER_TURN' | 'ENEMY_TURN' | 'FLOOR_WON' | 'SHOP' | 'VICTORY' | 'DEFEAT';
export type ScreenView = 'MAIN_MENU' | 'ARENA' | 'SHOP' | 'COLLECTION' | 'HOW_TO_PLAY' | 'DECK_VIEW';
