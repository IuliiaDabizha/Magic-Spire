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
    bonusMaxMana: 0,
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
      bonusMaxMana: 0,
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
      bonusMaxMana: 0,
      shield: 0,
      gold: 0
    };

    this.playerBoard = [];
    this.enemyBoard = [];
    this.selectedAttacker = null;
    this.selectedSpellToCast = null;
    this.playerHero.shield = 0;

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
    this.channeledThisTurn = false;

    if (!isFirstTurn) {
      this.turn += 1;
      this.drawCardFromLibrary('player');
    }

    // Mana Progression: +1 each turn, + permanent bonus, + Mana Vault artifact
    let baseMana = Math.min(10, this.turn + this.playerHero.bonusMaxMana);
    if (this.hasArtifact('MANA_VAULT')) {
      baseMana = Math.min(12, baseMana + 1);
    }
    this.playerHero.maxMana = baseMana;
    this.playerHero.mana = this.playerHero.maxMana;

    // Untap creatures; SHIELD / DEFENDER creatures CANNOT attack!
    this.playerBoard.forEach(c => {
      c.isTapped = false;
      const isShield = c.keywords.includes('DEFENDER') || c.keywords.includes('SHIELD');
      c.canAttack = !isShield;
    });

    // Artifact / Enchantment turn start effects
    this.activeArtifacts.forEach(art => {
      if (art.onTurnStart) art.onTurnStart(this.getContext());
    });
    this.activeEnchantments.forEach(ench => {
      if (ench.onTurnStart) ench.onTurnStart(this.getContext());
    });

    this.log(`Turn ${this.turn}: Replenished to ${this.playerHero.mana} Mana! Untapped battlefront.`);
    this.notifyUpdate();
  }

  // --- Channel Mana Action (Possibility to get more mana) ---
  public channelMana(): boolean {
    if (this.phase !== 'PLAYER_TURN') return false;

    // First channel in turn is free (+1 Mana), subsequent channels cost 10 Gold (+2 Mana)
    if (!this.channeledThisTurn) {
      this.channeledThisTurn = true;
      this.playerHero.mana += 1;
      sound.playArtifact();
      this.log('⚡ Channeled ambient leyline energy: Gained +1 Mana for this turn!');
      this.notifyUpdate();
      return true;
    } else {
      if (this.playerHero.gold < 10) {
        this.log('Not enough Gold to channel more mana! Requires 🪙 10 Gold.');
        return false;
      }
      this.playerHero.gold -= 10;
      this.playerHero.mana += 2;
      sound.playArtifact();
      this.log('⚡ Transmuted 10 Gold into +2 Mana!');
      this.notifyUpdate();
      return true;
    }
  }

  public playCardFromHand(cardIndex: number, targetId: string | null = null): boolean {
    if (this.phase !== 'PLAYER_TURN') return false;
    const card = this.playerHand[cardIndex];
    if (!card) return false;

    if (this.playerHero.mana < card.manaCost) {
      this.log(`Not enough Mana for ${card.name}! Needs ${card.manaCost} Mana (You have ${this.playerHero.mana}). Click "⚡ Channel Mana" or play mana crystals to get more!`);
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
      const isShield = card.keywords?.includes('DEFENDER') || card.keywords?.includes('SHIELD');
      if (isShield) {
        this.log(`Deployed Shield Guard ${card.name} (0/${card.toughness}) to guard your Hero! (Cannot attack).`);
      } else {
        this.log(`Summoned ${card.name} (${card.power}/${card.toughness}) to the battlefield!`);
      }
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

    // Shield creatures cannot attack!
    if (creature.keywords.includes('DEFENDER') || creature.keywords.includes('SHIELD') || creature.power === 0) {
      this.log('🛡️ Shield guards cannot attack! Their duty is solely to absorb blows and protect your Hero.');
      return;
    }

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
    const enemyTauntCreatures = this.enemyBoard.filter(c => c.keywords.includes('TAUNT') || c.keywords.includes('DEFENDER'));
    const isTauntEnforced = enemyTauntCreatures.length > 0 && !attacker.keywords.includes('FLYING');

    if (isTauntEnforced) {
      if (target === 'enemy_hero' || !(target.keywords.includes('TAUNT') || target.keywords.includes('DEFENDER'))) {
        this.log(`Enemy has guards protecting their Hero! You must destroy ${enemyTauntCreatures[0].name} first.`);
        return;
      }
    }

    attacker.isTapped = true;
    attacker.canAttack = false;
    sound.playAttack();

    if (target === 'enemy_hero') {
      this.damageHero('enemy', attacker.power);
      this.log(`${attacker.name} attacked the enemy Hero directly for ${attacker.power} damage!`);

      if (attacker.keywords.includes('LIFELINK')) {
        this.healHero('player', attacker.power);
        this.log(`Lifelink restored ${attacker.power} HP to your Hero!`);
      }
    } else {
      const defender = target;
      this.log(`${attacker.name} struck defender ${defender.name}!`);

      const attackerHasDeathtouch = attacker.keywords.includes('DEATHTOUCH');
      const defenderHasDeathtouch = defender.keywords.includes('DEATHTOUCH');

      if (attackerHasDeathtouch) {
        defender.currentToughness = 0;
      } else {
        defender.currentToughness -= attacker.power;
      }

      if (defender.power > 0) {
        if (defenderHasDeathtouch) {
          attacker.currentToughness = 0;
        } else {
          attacker.currentToughness -= defender.power;
        }
      }

      if (attacker.keywords.includes('LIFELINK')) {
        this.healHero('player', attacker.power);
      }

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
      const isShield = c.keywords.includes('DEFENDER') || c.keywords.includes('SHIELD');
      c.canAttack = !isShield;
    });

    // Boss Acts
    const boss = FLOOR_BOSSES[this.currentFloorIndex];
    boss.act(this.getContext());

    // Enemy creatures attack
    setTimeout(() => {
      this.enemyBoard.forEach(attacker => {
        if (!attacker.isTapped && attacker.currentToughness > 0 && attacker.power > 0) {
          attacker.isTapped = true;

          // Check if player has Shield or Taunt defenders guarding them
          const playerGuards = this.playerBoard.filter(c => c.keywords.includes('DEFENDER') || c.keywords.includes('SHIELD') || c.keywords.includes('TAUNT'));

          if (playerGuards.length > 0) {
            const shieldGuard = playerGuards[0];
            shieldGuard.currentToughness -= attacker.power;
            if (shieldGuard.power > 0) {
              attacker.currentToughness -= shieldGuard.power;
            }
            this.log(`🛡️ Guard ${shieldGuard.name} blocked attack from ${attacker.name}! Took ${attacker.power} damage.`);
            if (shieldGuard.currentToughness <= 0) {
              this.log(`🛡️ ${shieldGuard.name} was broken!`);
              this.killCreature(shieldGuard.instanceId);
            }
            if (attacker.currentToughness <= 0) {
              this.killCreature(attacker.instanceId);
            }
          } else {
            // Direct strike at Player Hero (absorbed by Hero Shield first)
            this.log(`Enemy ${attacker.name} struck at your Hero for ${attacker.power} damage!`);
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
      this.phase = 'SHOP';
      this.currentScreen = 'SHOP';
      this.shopStock = generateShopInventory(4);
      this.healHero('player', 6);
      this.log(`Entered the Spire Merchant's Bazaar. Current Gold: 🪙 ${this.playerHero.gold}. Restored 6 HP.`);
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

  // Buy Permanent Max Mana Expansion in Shop
  public buyManaCapacity(cost: number = 40): boolean {
    if (this.playerHero.gold < cost) {
      this.log(`Not enough Gold! Mana Attunement costs 🪙 ${cost}.`);
      return false;
    }

    this.playerHero.gold -= cost;
    this.playerHero.bonusMaxMana += 1;
    sound.playBuy();
    this.log(`Attuned with Arcane Core (+1 Permanent Max Mana for the run) for 🪙 ${cost}!`);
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

    const isShield = card.keywords?.includes('DEFENDER') || card.keywords?.includes('SHIELD');
    const initialPower = isShield ? 0 : (card.power || 1);
    const initialToughness = card.toughness || 1;

    const instance: CreatureInstance = {
      instanceId: `creature_${instanceCounter}_${Date.now()}`,
      key: card.key,
      name: card.name,
      artEmoji: card.artEmoji,
      basePower: initialPower,
      power: initialPower,
      maxToughness: initialToughness,
      currentToughness: initialToughness,
      keywords: card.keywords ? [...card.keywords] : [],
      canAttack: !isShield && (card.keywords?.includes('HASTE') || false),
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
        this.log(`🛡️ Shield absorbed ${damageToHp} damage! (Remaining Shield: ${hero.shield})`);
        damageToHp = 0;
      } else {
        damageToHp -= hero.shield;
        this.log(`🛡️ Shield absorbed ${hero.shield} damage and shattered!`);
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

  public addShieldToHero(target: 'player' | 'enemy', amount: number) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    hero.shield += amount;
  }

  public addManaToHero(target: 'player' | 'enemy', amount: number) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    hero.mana += amount;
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
      addShieldToHero: (target, amount) => this.addShieldToHero(target, amount),
      addManaToHero: (target, amount) => this.addManaToHero(target, amount),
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
