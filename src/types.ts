export type CardType = 'ATTACK' | 'SKILL' | 'POWER';

export interface Card {
  id: string;
  name: string;
  cost: number;
  type: CardType;
  description: string;
  effect: (state: GameContext) => void;
}

export type IntentType = 'ATTACK' | 'DEFEND' | 'BUFF' | 'DEBUFF';

export interface EnemyIntent {
  type: IntentType;
  value: number;
  description: string;
}

export interface EnemyConfig {
  name: string;
  maxHp: number;
  avatarIcon: string;
  getIntents: (turn: number, enemyState: EntityState) => EnemyIntent;
  executeIntent: (intent: EnemyIntent, context: GameContext) => void;
}

export interface EntityState {
  name: string;
  currentHp: number;
  maxHp: number;
  block: number;
  strength: number;
  poison: number;
  vulnerable: number;
}

export interface PlayerState extends EntityState {
  energy: number;
  maxEnergy: number;
}

export interface EnemyState extends EntityState {
  currentIntent: EnemyIntent;
}

export interface GameContext {
  player: PlayerState;
  enemy: EnemyState;
  drawCard: (count?: number) => void;
  log: (message: string) => void;
  gainBlock: (target: 'player' | 'enemy', amount: number) => void;
  dealDamage: (target: 'player' | 'enemy', baseDamage: number) => number;
}

export type GamePhase = 'PLAYER_TURN' | 'ENEMY_TURN' | 'REWARD' | 'VICTORY' | 'DEFEAT';
