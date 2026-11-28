import { Card, CreatureInstance, GameContext, GamePhase, HeroState, ScreenView } from './types';
import { createStarterDeck, generateShopInventory } from './cards';
import { FLOOR_BOSSES } from './enemies';
import { sound } from './sound';

let instanceCounter = 0;

export class MagicSpireEngine {
  public currentScreen: ScreenView = 'MAIN_MENU';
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
    shield: 0,
    gold: 50
  };

  public enemyHero: HeroState = {
    name: 'Krenko',
    avatarEmoji: '👺',
    currentHp: 20,
    maxHp: 20,
    mana: 1,
    maxMana: 1,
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

  // Shop
  public shopStock: Card[] = [];
  public lastGoldEarned: number = 0;

  public logs: string[] = [];

  // Selection states for target clicks
  public selectedAttacker: CreatureInstance | null = null;
  public selectedSpellToCast: Card | null = null;

  public onStateChange?: () => void;

  constructor() {
    this.masterDeck = createStarterDeck();
    this.currentScreen = 'MAIN_MENU';
  }

  public setScreen(screen: ScreenView) {
    this.currentScreen = screen;
    this.notifyUpdate();
  }

  public startNewRun() {
    this.currentFloorIndex = 0;
    this.masterDeck = createStarterDeck();
    this.playerHero = {
      name: 'Planeswalker',
      avatarEmoji: '🧙‍♂️',
      currentHp: 25,
      maxHp: 25,
      mana: 1,
      maxMana: 1,
      shield: 0,
      gold: 50
    };
    this.activeArtifacts = [];
    this.activeEnchantments = [];
    this.logs = [];

    this.log('Ascending the Spire! Starter deck shuffled with 50 starting Gold.');
    this.currentScreen = 'ARENA';
    this.loadFloor(0);
  }

  public loadFloor(floorIndex: number) {
    if (floorIndex >= FLOOR_BOSSES.length) {
      this.phase = 'VICTORY';
      this.currentScreen = 'ARENA';
      this.notifyUpdate();
      return;
    }

    this.currentFloorIndex = floorIndex;
    const boss = FLOOR_BOSSES[floorIndex];
    this.turn = 1;
    this.phase = 'PLAYER_TURN';
    this.currentScreen = 'ARENA';

    this.enemyHero = {
      name: `${boss.name}, ${boss.title}`,
      avatarEmoji: boss.avatarEmoji,
      currentHp: boss.maxHp,
      maxHp: boss.maxHp,
      mana: 1,
      maxMana: 1,
      shield: 0,
      gold: 0
    };

    this.playerBoard = [];
    this.enemyBoard = [];
    this.selectedAttacker = null;
    this.selectedSpellToCast = null;

    // Check mirror shield artifact
    if (this.hasArtifact('MIRROR_SHIELD')) {
      this.playerHero.shield = 6;
      this.log('🪞 Mirror Shield raised a barrier of 6 Shield for this combat!');
    } else {
      this.playerHero.shield = 0;
    }

    // Shuffle master deck into library
    this.playerLibrary = [...this.masterDeck].sort(() => 0.5 - Math.random());
    this.playerHand = [];
    this.playerGraveyard = [];

    // Draw initial 4 cards
    for (let i = 0; i < 4; i++) {
      this.drawCardFromLibrary('player');
    }

    this.log(`--- Floor ${floorIndex + 1} / 5: Encountered ${this.enemyHero.name}! ---`);
    this.startPlayerTurn(true);
  }

  public hasArtifact(effectId: string): boolean {
    return this.activeArtifacts.some(a => a.passiveEffectId === effectId);
  }

  public hasEnchantment(effectId: string): boolean {
    return this.activeEnchantments.some(e => e.passiveEffectId === effectId);
  }

  public startPlayerTurn(isFirstTurn: boolean = false) {
    this.phase = 'PLAYER_TURN';
    this.selectedAttacker = null;
    this.selectedSpellToCast = null;

    if (!isFirstTurn) {
      this.turn += 1;
      // Draw standard card
      this.drawCardFromLibrary('player');
    }

    // Mana Progression: +1 or +2 if Mana Flare is active
    let manaGrowth = this.hasEnchantment('MANA_FLARE') ? 2 : 1;
    let baseMana = Math.min(10, 1 + (this.turn - 1) * manaGrowth);
    if (this.hasArtifact('MANA_VAULT')) {
      baseMana = Math.min(10, baseMana + 1);
    }
    this.playerHero.maxMana = baseMana;
    this.playerHero.mana = this.playerHero.maxMana;

    // Untap player creatures and remove summoning sickness
    this.playerBoard.forEach(c => {
      c.isTapped = false;
      c.canAttack = true;
    });

    // Artifact / Enchantment turn start effects
    this.activeArtifacts.forEach(art => {
      if (art.onTurnStart) art.onTurnStart(this.getContext());
    });
    this.activeEnchantments.forEach(ench => {
      if (ench.onTurnStart) ench.onTurnStart(this.getContext());
    });

    this.log(`Turn ${this.turn}: Mana replenished to ${this.playerHero.mana}! Untapped all creatures.`);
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
    } else if (card.type === 'ARTIFACT') {
      this.activeArtifacts.push(card);
      sound.playArtifact();
      if (card.onPlay) card.onPlay(targetId, this.getContext());
      this.log(`Deployed Artifact: [${card.name}]!`);
    } else if (card.type === 'ENCHANTMENT') {
      this.activeEnchantments.push(card);
      sound.playSpell();
      if (card.onPlay) card.onPlay(targetId, this.getContext());
      this.log(`Cast Enchantment: [${card.name}]!`);
    } else {
      // SPELL or POTION
      this.playerGraveyard.push(card);
      if (card.onPlay) {
        card.onPlay(targetId, this.getContext());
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

    // Taunt check
    const enemyTauntCreatures = this.enemyBoard.filter(c => c.keywords.includes('TAUNT'));
    const isTauntEnforced = enemyTauntCreatures.length > 0 && !attacker.keywords.includes('FLYING');

    if (isTauntEnforced) {
      if (target === 'enemy_hero' || !target.keywords.includes('TAUNT')) {
        this.log(`Enemy has Taunt guards! You must attack ${enemyTauntCreatures[0].name} first.`);
        return;
      }
    }

    attacker.isTapped = true;
    attacker.canAttack = false;
    sound.playAttack();

    if (target === 'enemy_hero') {
      // Direct Hero strike
      this.damageHero('enemy', attacker.power);
      this.log(`${attacker.name} attacked the enemy Hero directly for ${attacker.power} damage!`);

      // Lifelink keyword
      if (attacker.keywords.includes('LIFELINK')) {
        this.healHero('player', attacker.power);
        this.log(`Lifelink restored ${attacker.power} HP to your Hero!`);
      }
    } else {
      // Creature Trade
      const defender = target;
      this.log(`${attacker.name} clashed with ${defender.name}!`);

      const attackerHasDeathtouch = attacker.keywords.includes('DEATHTOUCH');
      const defenderHasDeathtouch = defender.keywords.includes('DEATHTOUCH');

      if (attackerHasDeathtouch) {
        defender.currentToughness = 0;
      } else {
        defender.currentToughness -= attacker.power;
      }

      if (defenderHasDeathtouch) {
        attacker.currentToughness = 0;
      } else {
        attacker.currentToughness -= defender.power;
      }

      if (attacker.keywords.includes('LIFELINK')) {
        this.healHero('player', attacker.power);
      }

      // Check casualties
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
            let damage = attacker.power;
            if (this.hasEnchantment('SANCTUARY')) {
              damage = Math.max(1, damage - 1);
            }
            this.log(`Enemy ${attacker.name} struck your Hero for ${damage} damage!`);
            this.damageHero('player', damage);

            // Spiked barricade reflection
            if (this.hasArtifact('SPIKED_BARRICADE')) {
              attacker.currentToughness -= 2;
              this.log(`🚧 Spiked Barricade dealt 2 reflect damage to ${attacker.name}!`);
              if (attacker.currentToughness <= 0) {
                this.killCreature(attacker.instanceId);
              }
            }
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
    const boss = FLOOR_BOSSES[this.currentFloorIndex];
    const goldEarned = boss.goldReward || 50;
    this.lastGoldEarned = goldEarned;
    this.playerHero.gold += goldEarned;
    sound.playCoin();

    this.log(`🏆 Victory! Defeated ${this.enemyHero.name}! Earned +${goldEarned} Gold Coins.`);

    if (this.currentFloorIndex >= FLOOR_BOSSES.length - 1) {
      this.phase = 'VICTORY';
      this.currentScreen = 'ARENA';
      this.log('You conquered the Spire! All 5 floors cleared!');
    } else {
      // Enter Shop Phase
      this.phase = 'SHOP';
      this.currentScreen = 'SHOP';
      this.shopStock = generateShopInventory(4);
      // Restores 5 HP upon rest
      this.healHero('player', 5);
      this.log(`Entered the Spire Merchant's Bazaar. Current Gold: 🪙 ${this.playerHero.gold}. Restored 5 HP.`);
    }
    this.notifyUpdate();
  }

  // --- Shop Operations ---
  public buyCardFromShop(cardId: string): boolean {
    const cardIndex = this.shopStock.findIndex(c => c.id === cardId);
    if (cardIndex === -1) return false;
    const card = this.shopStock[cardIndex];

    if (this.playerHero.gold < card.price) {
      this.log(`Not enough Gold! ${card.name} costs 🪙 ${card.price}.`);
      return false;
    }

    this.playerHero.gold -= card.price;
    sound.playBuy();
    this.masterDeck.push(card);
    this.shopStock.splice(cardIndex, 1);
    this.log(`Purchased [${card.name}] for 🪙 ${card.price}! Added to your permanent deck.`);
    this.notifyUpdate();
    return true;
  }

  public purgeCardFromDeck(cardIndex: number, cost: number = 40): boolean {
    if (this.masterDeck.length <= 5) {
      this.log('Deck too small! You must keep at least 5 cards in your deck.');
      return false;
    }
    if (this.playerHero.gold < cost) {
      this.log(`Not enough Gold! Purging a card costs 🪙 ${cost}.`);
      return false;
    }

    const removed = this.masterDeck.splice(cardIndex, 1)[0];
    this.playerHero.gold -= cost;
    sound.playBuy();
    this.log(`Purged [${removed.name}] from your deck for 🪙 ${cost}!`);
    this.notifyUpdate();
    return true;
  }

  public buyHealthRestoration(healAmount: number = 10, cost: number = 25): boolean {
    if (this.playerHero.currentHp >= this.playerHero.maxHp) {
      this.log('Your health is already full!');
      return false;
    }
    if (this.playerHero.gold < cost) {
      this.log(`Not enough Gold! Healing costs 🪙 ${cost}.`);
      return false;
    }

    this.playerHero.gold -= cost;
    this.healHero('player', healAmount);
    sound.playHeal();
    this.log(`Drank Healing Tonic (+${healAmount} HP) for 🪙 ${cost}!`);
    this.notifyUpdate();
    return true;
  }

  public buyMaxHpBoost(boostAmount: number = 5, cost: number = 45): boolean {
    if (this.playerHero.gold < cost) {
      this.log(`Not enough Gold! Max HP boost costs 🪙 ${cost}.`);
      return false;
    }

    this.playerHero.gold -= cost;
    this.playerHero.maxHp += boostAmount;
    this.playerHero.currentHp += boostAmount;
    sound.playBuy();
    this.log(`Empowered with Titan Essence (+${boostAmount} Max HP) for 🪙 ${cost}!`);
    this.notifyUpdate();
    return true;
  }

  public rerollShop(cost: number = 15): boolean {
    if (this.playerHero.gold < cost) {
      this.log(`Not enough Gold to restock! Needs 🪙 ${cost}.`);
      return false;
    }

    this.playerHero.gold -= cost;
    sound.playCoin();
    this.shopStock = generateShopInventory(4);
    this.log(`Restocked merchant inventory for 🪙 ${cost}!`);
    this.notifyUpdate();
    return true;
  }

  public leaveShopAndProceed() {
    this.loadFloor(this.currentFloorIndex + 1);
  }

  private handleDefeat() {
    this.phase = 'DEFEAT';
    this.currentScreen = 'ARENA';
    sound.playDefeat();
    this.log(`Your life points reached 0 on Floor ${this.currentFloorIndex + 1}. Game Over.`);
    this.notifyUpdate();
  }

  // --- Utility Helpers ---
  public spawnCreature(card: Card, owner: 'player' | 'enemy'): CreatureInstance {
    instanceCounter += 1;
    sound.playSummon();

    let bonusPower = 0;
    let bonusToughness = 0;

    if (owner === 'player') {
      if (this.hasArtifact('WAR_HORN')) bonusPower += 1;
      if (this.hasEnchantment('GLORIOUS_ANTHEM')) {
        bonusPower += 1;
        bonusToughness += 1;
      }
    }

    const initialPower = (card.power || 1) + bonusPower;
    const initialToughness = (card.toughness || 1) + bonusToughness;

    const instance: CreatureInstance = {
      instanceId: `creature_${instanceCounter}_${Date.now()}`,
      name: card.name,
      artEmoji: card.artEmoji,
      basePower: initialPower,
      power: initialPower,
      maxToughness: initialToughness,
      currentToughness: initialToughness,
      keywords: card.keywords ? [...card.keywords] : [],
      canAttack: card.keywords?.includes('HASTE') || false,
      isTapped: false,
      owner
    };

    if (owner === 'player') {
      this.playerBoard.push(instance);
    } else {
      this.enemyBoard.push(instance);
    }

    return instance;
  }

  public killCreature(instanceId: string) {
    this.playerBoard = this.playerBoard.filter(c => c.instanceId !== instanceId);
    this.enemyBoard = this.enemyBoard.filter(c => c.instanceId !== instanceId);
  }

  public damageHero(target: 'player' | 'enemy', amount: number) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;

    // Apply shield first
    let damageToHp = amount;
    if (hero.shield > 0) {
      if (hero.shield >= damageToHp) {
        hero.shield -= damageToHp;
        damageToHp = 0;
      } else {
        damageToHp -= hero.shield;
        hero.shield = 0;
      }
    }

    hero.currentHp = Math.max(0, hero.currentHp - damageToHp);

    if (hero.currentHp <= 0) {
      if (target === 'enemy') {
        this.handleFloorVictory();
      } else {
        this.handleDefeat();
      }
    }
  }

  public healHero(target: 'player' | 'enemy', amount: number) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    hero.currentHp = Math.min(hero.maxHp, hero.currentHp + amount);
  }

  public drawCardFromLibrary(owner: 'player' | 'enemy') {
    if (owner === 'player') {
      if (this.playerLibrary.length === 0) {
        if (this.playerGraveyard.length > 0) {
          this.playerLibrary = [...this.playerGraveyard].sort(() => 0.5 - Math.random());
          this.playerGraveyard = [];
          this.log('Reshuffled graveyard into spellbook.');
        } else {
          return;
        }
      }
      if (this.playerHand.length < 7) {
        const drawn = this.playerLibrary.pop();
        if (drawn) {
          this.playerHand.push(drawn);
          sound.playDraw();
        }
      }
    }
  }

  public log(msg: string) {
    this.logs.unshift(msg);
    if (this.logs.length > 50) this.logs.pop();
  }

  public getContext(): GameContext {
    return {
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
      destroyCreature: (id) => this.killCreature(id),
      summonCreature: (card, owner) => this.spawnCreature(card, owner)
    };
  }

  private notifyUpdate() {
    if (this.onStateChange) {
      this.onStateChange();
    }
  }
}
