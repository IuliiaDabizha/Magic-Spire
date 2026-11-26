export type CardType = 'CREATURE' | 'SPELL';
export type Keyword = 'HASTE' | 'TAUNT' | 'FLYING' | 'LIFELINK' | 'DEATHTOUCH';

export interface Card {
  id: string;
  name: string;
  manaCost: number;
  type: CardType;
  subType?: string; // e.g. "Goblin", "Dragon", "Instant", "Sorcery"
  power?: number;   // For creatures
  toughness?: number; // For creatures
  keywords?: Keyword[];
  description: string;
  artEmoji: string;
  spellTarget?: 'ANY' | 'ENEMY_CREATURE' | 'FRIENDLY_CREATURE' | 'ENEMY_HERO' | 'NONE';
  onPlaySpell?: (targetId: string | null, ctx: GameContext) => void;
}

export interface CreatureInstance {
  instanceId: string;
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
  shield: number;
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
  deck: Card[];
  act: (ctx: GameContext) => void;
}

export interface GameContext {
  playerHero: HeroState;
  enemyHero: HeroState;
  playerBoard: CreatureInstance[];
  enemyBoard: CreatureInstance[];
  log: (msg: string) => void;
  drawCard: (owner: 'player' | 'enemy', count?: number) => void;
  dealDamageToHero: (target: 'player' | 'enemy', amount: number) => void;
  healHero: (target: 'player' | 'enemy', amount: number) => void;
  destroyCreature: (instanceId: string) => void;
  summonCreature: (card: Card, owner: 'player' | 'enemy') => CreatureInstance | null;
}

export type GamePhase = 'PLAYER_TURN' | 'ENEMY_TURN' | 'REWARD' | 'VICTORY' | 'DEFEAT';
