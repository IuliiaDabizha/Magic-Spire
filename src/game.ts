import { Card, CreatureInstance, GameContext, GamePhase, HeroState } from './types';
import { createStarterDeck, getRandomRewardCards } from './cards';
import { FLOOR_BOSSES } from './enemies';
import { sound } from './sound';

let instanceCounter = 0;

export class MagicSpireEngine {
  public currentFloorIndex: number = 0;
  public turn: number = 1;
  public phase: GamePhase = 'PLAYER_TURN';

  public playerHero: HeroState = {
    name: 'Planeswalker',
    avatarEmoji: '🧙‍♂️',
    currentHp: 25,
    maxHp: 25,
    mana: 1,
    maxMana: 1,
    shield: 0
  };

  public enemyHero: HeroState = {
    name: 'Krenko',
    avatarEmoji: '👺',
    currentHp: 20,
    maxHp: 20,
    mana: 1,
    maxMana: 1,
    shield: 0
  };

  public playerBoard: CreatureInstance[] = [];
  public enemyBoard: CreatureInstance[] = [];

  public masterDeck: Card[] = [];
  public playerLibrary: Card[] = [];
  public playerHand: Card[] = [];
  public playerGraveyard: Card[] = [];

  public logs: string[] = [];
  public rewardCards: Card[] = [];

  // Interaction selection
  public selectedAttacker: CreatureInstance | null = null;
  public selectedSpellToCast: Card | null = null;

  public onStateChange?: () => void;
  public onImpact?: (targetType: 'player' | 'enemy' | string) => void;

  constructor() {
    this.startNewRun();
  }

  public startNewRun() {
    this.currentFloorIndex = 0;
    this.masterDeck = createStarterDeck();
    this.playerHero.currentHp = 25;
    this.playerHero.maxHp = 25;
    this.logs = [];

    this.log('Ascending the Spire! Shuffled your 12-card spellbook.');
    this.loadFloor(0);
  }

  public loadFloor(floorIndex: number) {
    this.currentFloorIndex = floorIndex;
    const boss = FLOOR_BOSSES[floorIndex];
    this.turn = 1;

    this.enemyHero = {
      name: `${boss.name}, ${boss.title}`,
      avatarEmoji: boss.avatarEmoji,
      currentHp: boss.maxHp,
      maxHp: boss.maxHp,
      mana: 1,
      maxMana: 1,
      shield: 0
    };

    this.playerBoard = [];
    this.enemyBoard = [];
    this.selectedAttacker = null;
    this.selectedSpellToCast = null;

    // Shuffle master deck into library
    this.playerLibrary = [...this.masterDeck].sort(() => 0.5 - Math.random());
    this.playerHand = [];
    this.playerGraveyard = [];
    this.rewardCards = [];

    // Draw initial 4 cards
    for (let i = 0; i < 4; i++) {
      this.drawCardFromLibrary('player');
    }

    this.log(`--- Floor ${floorIndex + 1} / 5: Encountered ${this.enemyHero.name}! ---`);
    this.startPlayerTurn(true);
  }

  public log(msg: string) {
    this.logs.unshift(msg);
    if (this.logs.length > 50) this.logs.pop();
    this.notifyUpdate();
  }

  public notifyUpdate() {
    if (this.onStateChange) this.onStateChange();
  }

  public getContext(): GameContext {
    return {
      playerHero: this.playerHero,
      enemyHero: this.enemyHero,
      playerBoard: this.playerBoard,
      enemyBoard: this.enemyBoard,
      log: (m: string) => this.log(m),
      drawCard: (owner, count = 1) => {
        for (let i = 0; i < count; i++) {
          this.drawCardFromLibrary(owner);
        }
      },
      dealDamageToHero: (target, amt) => this.damageHero(target, amt),
      healHero: (target, amt) => this.healHero(target, amt),
      destroyCreature: (id) => this.killCreature(id),
      summonCreature: (card, owner) => this.spawnCreature(card, owner)
    };
  }

  public drawCardFromLibrary(owner: 'player' | 'enemy') {
    if (owner === 'player') {
      if (this.playerHand.length >= 7) {
        this.log('Your hand is full (max 7 cards)!');
        return;
      }
      if (this.playerLibrary.length === 0) {
        if (this.playerGraveyard.length === 0) return;
        this.playerLibrary = [...this.playerGraveyard].sort(() => 0.5 - Math.random());
        this.playerGraveyard = [];
        this.log('Reshuffled graveyard back into library.');
      }
      const card = this.playerLibrary.pop();
      if (card) {
        this.playerHand.push(card);
        sound.playDraw();
      }
      this.notifyUpdate();
    }
  }

  public spawnCreature(card: Card, owner: 'player' | 'enemy'): CreatureInstance | null {
    const board = owner === 'player' ? this.playerBoard : this.enemyBoard;
    if (board.length >= 6) {
      this.log(`${owner === 'player' ? 'Your' : 'Enemy'} battlefield is full!`);
      return null;
    }

    const hasHaste = card.keywords?.includes('HASTE') ?? false;
    const instance: CreatureInstance = {
      instanceId: `inst_${owner}_${++instanceCounter}`,
      name: card.name,
      artEmoji: card.artEmoji,
      basePower: card.power || 1,
      power: card.power || 1,
      maxToughness: card.toughness || 1,
      currentToughness: card.toughness || 1,
      keywords: card.keywords ? [...card.keywords] : [],
      canAttack: hasHaste,
      isTapped: false,
      owner
    };

    board.push(instance);
    sound.playSummon();
    this.notifyUpdate();
    return instance;
  }

  public killCreature(instanceId: string) {
    const pIdx = this.playerBoard.findIndex(c => c.instanceId === instanceId);
    if (pIdx !== -1) {
      const dead = this.playerBoard.splice(pIdx, 1)[0];
      this.log(`${dead.name} was destroyed.`);
      this.notifyUpdate();
      return;
    }
    const eIdx = this.enemyBoard.findIndex(c => c.instanceId === instanceId);
    if (eIdx !== -1) {
      const dead = this.enemyBoard.splice(eIdx, 1)[0];
      this.log(`Enemy ${dead.name} was destroyed.`);
      this.notifyUpdate();
    }
  }

  public damageHero(target: 'player' | 'enemy', amount: number) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    hero.currentHp = Math.max(0, hero.currentHp - amount);
    sound.playDamageHero();

    if (this.onImpact) {
      this.onImpact(target);
    }

    if (hero.currentHp <= 0) {
      if (target === 'enemy') {
        this.handleFloorVictory();
      } else {
        this.handleDefeat();
      }
    }
    this.notifyUpdate();
  }

  public healHero(target: 'player' | 'enemy', amount: number) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    const actual = Math.min(amount, hero.maxHp - hero.currentHp);
    hero.currentHp += actual;
    this.notifyUpdate();
  }

  public startPlayerTurn(isFirstTurn = false) {
    this.phase = 'PLAYER_TURN';
    this.selectedAttacker = null;
    this.selectedSpellToCast = null;

    if (!isFirstTurn) {
      this.turn++;
      this.drawCardFromLibrary('player');
    }

    // Mana Progression (1 -> 2 -> ... max 10)
    this.playerHero.maxMana = Math.min(10, this.turn);
    this.playerHero.mana = this.playerHero.maxMana;

    // Untap player creatures and remove summoning sickness
    this.playerBoard.forEach(c => {
      c.isTapped = false;
      c.canAttack = true;
    });

    this.log(`Turn ${this.turn}: Untapped all creatures. Mana replenished to ${this.playerHero.mana}!`);
    this.notifyUpdate();
  }

  public playCardFromHand(cardIndex: number, targetId: string | null = null): boolean {
    if (this.phase !== 'PLAYER_TURN') return false;
    const card = this.playerHand[cardIndex];
    if (!card) return false;

    if (this.playerHero.mana < card.manaCost) {
      this.log(`Not enough Mana for ${card.name}! Needs ${card.manaCost} Mana.`);
      return false;
    }

    // If spell requires target and none provided, prepare target mode
    if (card.type === 'SPELL' && card.spellTarget && card.spellTarget !== 'NONE' && targetId === null) {
      this.selectedSpellToCast = card;
      this.log(`Select a target for [${card.name}]...`);
      this.notifyUpdate();
      return true;
    }

    // Spend Mana
    this.playerHero.mana -= card.manaCost;

    // Remove from hand
    this.playerHand.splice(cardIndex, 1);
    this.selectedSpellToCast = null;

    if (card.type === 'CREATURE') {
      this.spawnCreature(card, 'player');
      this.log(`Summoned ${card.name} (${card.power}/${card.toughness}) to the battlefield!`);
    } else {
      this.playerGraveyard.push(card);
      if (card.onPlaySpell) {
        card.onPlaySpell(targetId, this.getContext());
      }
    }

    this.notifyUpdate();
    return true;
  }

  // Combat: Select creature or declare attack
  public selectCreatureToAttack(creature: CreatureInstance) {
    if (this.phase !== 'PLAYER_TURN') return;
    if (creature.owner !== 'player') return;

    if (creature.isTapped) {
      this.log(`${creature.name} is tapped (already attacked this turn)!`);
      return;
    }
    if (!creature.canAttack) {
      this.log(`${creature.name} has summoning sickness and cannot attack yet!`);
      return;
    }

    if (this.selectedAttacker?.instanceId === creature.instanceId) {
      this.selectedAttacker = null;
      this.log('Deselected attacker.');
    } else {
      this.selectedAttacker = creature;
      this.log(`Ready to attack with ${creature.name} (${creature.power}/${creature.currentToughness}). Choose an enemy creature or enemy Hero!`);
    }
    this.notifyUpdate();
  }

  public executeAttack(target: CreatureInstance | 'enemy_hero') {
    if (!this.selectedAttacker) return;
    const attacker = this.selectedAttacker;

    // Check Taunt rule: If enemy has Taunt creatures and attacker doesn't have Flying, must attack a Taunt creature
    const enemyTauntCreatures = this.enemyBoard.filter(c => c.keywords.includes('TAUNT'));
    const isTauntEnforced = enemyTauntCreatures.length > 0 && !attacker.keywords.includes('FLYING');

    if (isTauntEnforced) {
      if (target === 'enemy_hero' || !target.keywords.includes('TAUNT')) {
        this.log(`Enemy has Taunt creatures in guard! You must attack ${enemyTauntCreatures[0].name} first.`);
        return;
      }
    }

    // Perform Attack
    sound.playAttack();
    attacker.isTapped = true;
    attacker.canAttack = false;

    if (target === 'enemy_hero') {
      this.log(`${attacker.name} attacked the enemy Hero for ${attacker.power} damage!`);
      this.damageHero('enemy', attacker.power);

      if (attacker.keywords.includes('LIFELINK')) {
        this.healHero('player', attacker.power);
        this.log(`Lifelink: ${attacker.name} restored ${attacker.power} HP to your Hero!`);
      }
    } else {
      // Creature to Creature Clash
      const defender = target;
      this.log(`${attacker.name} engaged ${defender.name} in combat!`);

      const attackerDmg = attacker.power;
      const defenderDmg = defender.power;

      // Apply simultaneous damage
      defender.currentToughness -= attackerDmg;
      attacker.currentToughness -= defenderDmg;

      // Lifelink check
      if (attacker.keywords.includes('LIFELINK') && attackerDmg > 0) {
        this.healHero('player', attackerDmg);
      }

      // Deathtouch check
      if (attacker.keywords.includes('DEATHTOUCH') && attackerDmg > 0) {
        defender.currentToughness = 0;
      }
      if (defender.keywords.includes('DEATHTOUCH') && defenderDmg > 0) {
        attacker.currentToughness = 0;
      }

      // Check deaths
      if (defender.currentToughness <= 0) {
        this.killCreature(defender.instanceId);
      }
      if (attacker.currentToughness <= 0) {
        this.killCreature(attacker.instanceId);
      }
    }

    this.selectedAttacker = null;
    this.notifyUpdate();
  }

  public endTurn() {
    if (this.phase !== 'PLAYER_TURN') return;
    this.phase = 'ENEMY_TURN';
    this.selectedAttacker = null;
    this.selectedSpellToCast = null;
    this.log('--- Enemy Turn Begins ---');
    this.notifyUpdate();

    setTimeout(() => {
      this.resolveEnemyTurn();
    }, 600);
  }

  private resolveEnemyTurn() {
    // Untap enemy creatures
    this.enemyBoard.forEach(c => {
      c.isTapped = false;
      c.canAttack = true;
    });

    // Boss Acts
    const boss = FLOOR_BOSSES[this.currentFloorIndex];
    boss.act(this.getContext());

    // Enemy creatures attack
    setTimeout(() => {
      this.enemyBoard.forEach(attacker => {
        if (!attacker.isTapped && attacker.currentToughness > 0) {
          attacker.isTapped = true;

          // Check if player has Taunt
          const playerTaunts = this.playerBoard.filter(c => c.keywords.includes('TAUNT'));
          if (playerTaunts.length > 0) {
            const defender = playerTaunts[0];
            defender.currentToughness -= attacker.power;
            attacker.currentToughness -= defender.power;
            this.log(`Enemy ${attacker.name} attacked guard ${defender.name} for ${attacker.power} damage!`);
            if (defender.currentToughness <= 0) this.killCreature(defender.instanceId);
            if (attacker.currentToughness <= 0) this.killCreature(attacker.instanceId);
          } else {
            // Direct strike at Player Hero
            this.log(`Enemy ${attacker.name} struck your Hero for ${attacker.power} damage!`);
            this.damageHero('player', attacker.power);
          }
        }
      });

      if (this.playerHero.currentHp > 0 && this.enemyHero.currentHp > 0) {
        setTimeout(() => {
          this.startPlayerTurn(false);
        }, 800);
      }
    }, 700);
  }

  private handleFloorVictory() {
    sound.playVictory();
    this.log(`Victory! Defeated ${this.enemyHero.name}!`);

    if (this.currentFloorIndex >= FLOOR_BOSSES.length - 1) {
      this.phase = 'VICTORY';
      this.log('You defeated Nicol and conquered the entire Spire!');
    } else {
      this.phase = 'REWARD';
      // Heal Hero 6 HP
      this.healHero('player', 6);
      this.log('Rested and channeled aether: Restored 6 HP.');
      this.rewardCards = getRandomRewardCards(3);
    }
    this.notifyUpdate();
  }

  public draftRewardCard(card: Card) {
    this.masterDeck.push(card);
    this.log(`Added [${card.name}] to your permanent deck!`);
    this.loadFloor(this.currentFloorIndex + 1);
  }

  public skipReward() {
    this.log('Skipped card reward.');
    this.loadFloor(this.currentFloorIndex + 1);
  }

  private handleDefeat() {
    this.phase = 'DEFEAT';
    sound.playDefeat();
    this.log(`Your life points reached 0 on Floor ${this.currentFloorIndex + 1}. Game Over.`);
    this.notifyUpdate();
  }
}
