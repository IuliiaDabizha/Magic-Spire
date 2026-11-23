import { Card, EnemyState, GameContext, GamePhase, PlayerState } from './types';
import { createStarterDeck, getRandomRewardCards } from './cards';
import { DUNGEON_FLOORS } from './enemies';
import { sounds } from './sound';

export class GameEngine {
  public currentFloorIndex: number = 0;
  public turn: number = 1;
  public phase: GamePhase = 'PLAYER_TURN';

  public player: PlayerState = {
    name: 'Hero',
    currentHp: 50,
    maxHp: 50,
    energy: 3,
    maxEnergy: 3,
    block: 0,
    strength: 0,
    poison: 0,
    vulnerable: 0
  };

  public enemy!: EnemyState;

  // Deck collections
  public masterDeck: Card[] = [];
  public drawPile: Card[] = [];
  public hand: Card[] = [];
  public discardPile: Card[] = [];

  // Logs & Rewards
  public logs: string[] = [];
  public rewardCards: Card[] = [];

  // Callbacks for UI updates
  public onStateChange?: () => void;
  public onCardPlayed?: (card: Card) => void;
  public onEntityHit?: (target: 'player' | 'enemy', damage: number) => void;

  constructor() {
    this.startNewRun();
  }

  public startNewRun() {
    this.currentFloorIndex = 0;
    this.masterDeck = createStarterDeck();
    this.player.currentHp = 50;
    this.player.maxHp = 50;
    this.player.strength = 0;
    this.player.poison = 0;
    this.player.vulnerable = 0;
    this.player.block = 0;
    this.logs = [];

    this.log('New run begun! Ascending the Micro-Spire...');
    this.setupFloor(this.currentFloorIndex);
  }

  public setupFloor(floorIndex: number) {
    this.currentFloorIndex = floorIndex;
    const enemyConfig = DUNGEON_FLOORS[this.currentFloorIndex];
    this.turn = 1;

    // Reset floor status
    this.player.block = 0;
    this.player.strength = 0;
    this.player.poison = 0;
    this.player.vulnerable = 0;

    this.enemy = {
      name: enemyConfig.name,
      maxHp: enemyConfig.maxHp,
      currentHp: enemyConfig.maxHp,
      block: 0,
      strength: 0,
      poison: 0,
      vulnerable: 0,
      currentIntent: enemyConfig.getIntents(1, {
        name: enemyConfig.name,
        maxHp: enemyConfig.maxHp,
        currentHp: enemyConfig.maxHp,
        block: 0,
        strength: 0,
        poison: 0,
        vulnerable: 0
      })
    };

    // Prepare deck
    this.drawPile = [...this.masterDeck].sort(() => 0.5 - Math.random());
    this.hand = [];
    this.discardPile = [];
    this.rewardCards = [];

    this.log(`Entered Floor ${this.currentFloorIndex + 1}: ${this.enemy.name} approaches!`);
    this.startPlayerTurn();
  }

  public log(msg: string) {
    this.logs.unshift(msg);
    if (this.logs.length > 50) this.logs.pop();
    this.notifyUpdate();
  }

  private notifyUpdate() {
    if (this.onStateChange) {
      this.onStateChange();
    }
  }

  public getContext(): GameContext {
    return {
      player: this.player,
      enemy: this.enemy,
      drawCard: (n = 1) => this.drawCards(n),
      log: (m: string) => this.log(m),
      gainBlock: (target, amt) => {
        if (target === 'player') {
          this.player.block += amt;
          this.log(`Hero gained ${amt} Block.`);
        } else {
          this.enemy.block += amt;
          this.log(`${this.enemy.name} gained ${amt} Block.`);
        }
        this.notifyUpdate();
      },
      dealDamage: (target, baseDmg) => this.resolveDamage(target, baseDmg)
    };
  }

  public resolveDamage(target: 'player' | 'enemy', baseDamage: number): number {
    const isPlayerTarget = target === 'player';
    const defender = isPlayerTarget ? this.player : this.enemy;
    const attacker = isPlayerTarget ? this.enemy : this.player;

    // Strength buff
    let finalDamage = baseDamage + attacker.strength;

    // Vulnerable debuff (+50%)
    if (defender.vulnerable > 0) {
      finalDamage = Math.floor(finalDamage * 1.5);
    }

    finalDamage = Math.max(0, finalDamage);

    // Block absorption
    let absorbed = 0;
    if (defender.block > 0) {
      if (defender.block >= finalDamage) {
        absorbed = finalDamage;
        defender.block -= finalDamage;
        finalDamage = 0;
      } else {
        absorbed = defender.block;
        finalDamage -= defender.block;
        defender.block = 0;
      }
    }

    if (finalDamage > 0) {
      defender.currentHp = Math.max(0, defender.currentHp - finalDamage);
    }

    this.log(
      `${attacker.name} attacked ${defender.name} for ${baseDamage} (absorbed: ${absorbed}, dealt: ${finalDamage} HP)!`
    );

    if (this.onEntityHit) {
      this.onEntityHit(target, finalDamage);
    }

    this.notifyUpdate();
    return finalDamage;
  }

  public drawCards(count: number = 4) {
    for (let i = 0; i < count; i++) {
      if (this.hand.length >= 7) {
        this.log('Hand is full! Cannot draw more cards.');
        break;
      }

      if (this.drawPile.length === 0) {
        if (this.discardPile.length === 0) break;
        // Shuffle discard pile into draw pile
        this.drawPile = [...this.discardPile].sort(() => 0.5 - Math.random());
        this.discardPile = [];
        this.log('Shuffled discard pile back into draw pile.');
      }

      const card = this.drawPile.pop();
      if (card) {
        this.hand.push(card);
      }
    }
    this.notifyUpdate();
  }

  public startPlayerTurn() {
    this.phase = 'PLAYER_TURN';
    this.player.energy = this.player.maxEnergy;
    this.player.block = 0;

    // Poison check on player
    if (this.player.poison > 0) {
      this.player.currentHp = Math.max(0, this.player.currentHp - this.player.poison);
      this.log(`Hero took ${this.player.poison} Poison damage!`);
      this.player.poison = Math.max(0, this.player.poison - 1);
      if (this.player.currentHp <= 0) {
        this.handleDefeat();
        return;
      }
    }

    // Refresh enemy intent for this turn
    const config = DUNGEON_FLOORS[this.currentFloorIndex];
    this.enemy.currentIntent = config.getIntents(this.turn, this.enemy);

    // Draw standard 4 cards
    this.drawCards(4);
    this.log(`--- Turn ${this.turn} ---`);
    this.notifyUpdate();
  }

  public playCard(cardIndex: number): boolean {
    if (this.phase !== 'PLAYER_TURN') return false;
    const card = this.hand[cardIndex];
    if (!card) return false;

    if (this.player.energy < card.cost) {
      this.log(`Not enough Energy to play ${card.name}! Need ${card.cost}.`);
      return false;
    }

    // Spend energy
    this.player.energy -= card.cost;

    // Remove from hand and add to discard
    this.hand.splice(cardIndex, 1);
    this.discardPile.push(card);

    sounds.playCard();
    this.log(`Played ${card.name} (${card.cost} Energy).`);

    // Execute effect
    card.effect(this.getContext());

    if (this.onCardPlayed) {
      this.onCardPlayed(card);
    }

    // Check if enemy defeated
    if (this.enemy.currentHp <= 0) {
      this.handleCombatVictory();
      return true;
    }

    this.notifyUpdate();
    return true;
  }

  public endTurn() {
    if (this.phase !== 'PLAYER_TURN') return;
    this.phase = 'ENEMY_TURN';

    // Discard remaining hand
    while (this.hand.length > 0) {
      const c = this.hand.pop();
      if (c) this.discardPile.push(c);
    }

    this.notifyUpdate();

    setTimeout(() => {
      this.resolveEnemyTurn();
    }, 600);
  }

  private resolveEnemyTurn() {
    // Enemy poison tick
    if (this.enemy.poison > 0) {
      this.enemy.currentHp = Math.max(0, this.enemy.currentHp - this.enemy.poison);
      this.log(`${this.enemy.name} took ${this.enemy.poison} Poison damage!`);
      this.enemy.poison = Math.max(0, this.enemy.poison - 1);

      if (this.enemy.currentHp <= 0) {
        this.handleCombatVictory();
        return;
      }
    }

    // Enemy executes intent
    const config = DUNGEON_FLOORS[this.currentFloorIndex];
    config.executeIntent(this.enemy.currentIntent, this.getContext());

    // Enemy block reset for next turn
    this.enemy.block = 0;

    // Tick debuffs
    if (this.player.vulnerable > 0) this.player.vulnerable--;
    if (this.enemy.vulnerable > 0) this.enemy.vulnerable--;

    // Check defeat
    if (this.player.currentHp <= 0) {
      this.handleDefeat();
      return;
    }

    // Advance to next turn
    this.turn++;
    setTimeout(() => {
      this.startPlayerTurn();
    }, 700);
  }

  private handleCombatVictory() {
    this.log(`Victory! Defeated ${this.enemy.name}!`);
    sounds.playVictory();

    if (this.currentFloorIndex >= DUNGEON_FLOORS.length - 1) {
      this.phase = 'VICTORY';
      this.log('You defeated the final boss and conquered the Micro-Spire!');
    } else {
      this.phase = 'REWARD';
      // Heal 10 HP
      const heal = Math.min(10, this.player.maxHp - this.player.currentHp);
      this.player.currentHp += heal;
      this.log(`Rested after battle: Restored ${heal} HP.`);
      this.rewardCards = getRandomRewardCards(3);
    }
    this.notifyUpdate();
  }

  public draftCard(card: Card) {
    this.masterDeck.push(card);
    this.log(`Added [${card.name}] to your deck!`);
    this.advanceToNextFloor();
  }

  public skipReward() {
    this.log('Skipped card reward.');
    this.advanceToNextFloor();
  }

  public advanceToNextFloor() {
    this.setupFloor(this.currentFloorIndex + 1);
  }

  private handleDefeat() {
    this.phase = 'DEFEAT';
    sounds.playDefeat();
    this.log(`You were defeated on Floor ${this.currentFloorIndex + 1}... Game Over.`);
    this.notifyUpdate();
  }
}
