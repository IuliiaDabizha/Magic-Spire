import { BossConfig, Card, CreatureInstance, GameContext, GamePhase, HeroClass, HeroState, MapNode, ScreenView, ShrineEvent } from './types';
import { createStarterDeck, generateShopInventory, HERO_CLASSES, instantiateCard, upgradeCard } from './cards';
import { getEncounterForNode } from './enemies';
import { FloorMap, generateFloorMap } from './map';
import { getRandomShrineEvent } from './events';
import { sound } from './sound';

let instanceCounter = 0;

function cardIdentity(card: { key?: string; name: string }): string {
  return (card.key || card.name).trim().toLowerCase();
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

  // Spire Map & Node Progress
  public floorMap: FloorMap = generateFloorMap(0);
  public currentMapNode: MapNode | null = null;
  public activeShrineEvent: ShrineEvent | null = null;
  public pendingNextBattleShield: number = 0;

  // Spells combo counter
  public spellsCastThisTurn: number = 0;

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
    this.floorMap = generateFloorMap(0);
    this.currentMapNode = null;
    this.pendingNextBattleShield = 0;
    this.activeArtifacts = [];
    this.activeEnchantments = [];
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
      this.shopStock = generateShopInventory(4, undefined, this.masterDeck.map(cardIdentity));
      this.setScreen('SHOP');
    } else if (node.type === 'EVENT') {
      this.activeShrineEvent = getRandomShrineEvent();
      this.setScreen('MAP');
      if (this.onTriggerEvent) {
        this.onTriggerEvent(this.activeShrineEvent);
      }
    }
  }

  public startCombatEncounter(nodeType: 'BATTLE' | 'ELITE' | 'BOSS') {
    this.clearPendingTimers();
    this.combatSessionId += 1;

    const encounter = getEncounterForNode(nodeType, this.currentFloorIndex);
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

    if (this.pendingNextBattleShield > 0) {
      this.playerHero.shield += this.pendingNextBattleShield;
      this.onFloatingEffect?.('shield', `+${this.pendingNextBattleShield} SHIELD`, 'player');
      this.pendingNextBattleShield = 0;
    }

    if (this.selectedHeroClass?.id === 'solar_paladin') {
      this.playerHero.shield += 8;
      this.onFloatingEffect?.('shield', '+8 SHIELD', 'player');
    }

    this.playerLibrary = [...this.masterDeck].sort(() => 0.5 - Math.random());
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

    if (!isFirstTurn) {
      this.turn += 1;
      this.drawCardFromLibrary('player');
    }

    if (this.currentEncounter) {
      if (!this.enemyHero.isEnraged && this.enemyHero.currentHp <= Math.floor(this.enemyHero.maxHp / 2) && this.enemyHero.currentHp > 0) {
        this.enemyHero.isEnraged = true;
        this.log(`ENRAGE: ${this.enemyHero.name} dropped below 50% HP and entered an Enraged Frenzy!`);
        this.onFloatingEffect?.('damage', 'ENRAGED!', 'enemy');
      }

      if (this.currentEncounter.getIntent) {
        this.enemyHero.intent = this.currentEncounter.getIntent(this.getContext(), this.turn);
      }
    }

    let baseMana = Math.min(10, this.turn + this.playerHero.bonusMaxMana);
    if (this.hasArtifact('MANA_VAULT_PLUS')) {
      baseMana = Math.min(12, baseMana + 2);
    } else if (this.hasArtifact('MANA_VAULT')) {
      baseMana = Math.min(12, baseMana + 1);
    }
    this.playerHero.maxMana = baseMana;
    this.playerHero.mana = this.playerHero.maxMana;

    // Untap friendly units and remove temporary first-turn Bloodfrenzy buff once turn 1 passes
    this.playerBoard.forEach(c => {
      if (!isFirstTurn && c.firstTurnBonusPower && c.firstTurnBonusPower > 0) {
        c.power = Math.max(0, c.power - c.firstTurnBonusPower);
        c.firstTurnBonusPower = 0;
      }
      c.isTapped = false;
      const isShield = c.keywords.includes('DEFENDER') || c.keywords.includes('SHIELD');
      c.canAttack = !isShield;
    });

    this.activeArtifacts.forEach(art => {
      if (art.onTurnStart) art.onTurnStart(this.getContext());
    });
    this.activeEnchantments.forEach(ench => {
      if (ench.onTurnStart) ench.onTurnStart(this.getContext());
    });

    this.log(`Turn ${this.turn}: Replenished to ${this.playerHero.mana} Mana! Untapped battlefront.`);
    this.notifyUpdate();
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

    if (card.type === 'CREATURE') {
      const instance = this.spawnCreature(card, 'player');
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

    // Untap non-frozen enemy units; mark summoned/unfrozen units ready
    this.enemyBoard.forEach(c => {
      if (c.isFrozen) {
        c.canAttack = false;
        c.isTapped = true;
        c.isFrozen = false;
        this.log(`${c.name} is frozen and cannot act this turn.`);
      } else {
        c.isTapped = false;
        const isShield = c.keywords.includes('DEFENDER') || c.keywords.includes('SHIELD');
        c.canAttack = !isShield;
      }
    });

    // Resolve the opponent's action during the enemy turn.
    if (this.currentEncounter) {
      this.currentEncounter.act(this.getContext());
    } else {
      const nodeType = (this.currentMapNode?.type === 'ELITE' || this.currentMapNode?.type === 'BOSS') ? this.currentMapNode.type : 'BATTLE';
      const encounter = getEncounterForNode(nodeType, this.currentFloorIndex);
      encounter.act(this.getContext());
    }
    this.notifyUpdate();

    if (session !== this.combatSessionId || this.playerHero.currentHp <= 0 || this.enemyHero.currentHp <= 0) {
      return;
    }

    // Enemy board attacks
    this.scheduleTimer(() => {
      if (session !== this.combatSessionId || this.phase !== 'ENEMY_TURN') return;

      for (const attacker of [...this.enemyBoard]) {
        if (this.playerHero.currentHp <= 0 || this.enemyHero.currentHp <= 0) break;
        if (attacker.canAttack && !attacker.isTapped && attacker.currentToughness > 0 && attacker.power > 0) {
          attacker.isTapped = true;
          attacker.canAttack = false;

          const playerGuards = this.playerBoard.filter(c => c.keywords.includes('DEFENDER') || c.keywords.includes('SHIELD') || c.keywords.includes('TAUNT'));

          if (playerGuards.length > 0 && !attacker.canBypassTaunt) {
            const shieldGuard = playerGuards[0];
            this.log(`Guard ${shieldGuard.name} intercepted ${attacker.name} (${attacker.power} damage)!`);
            this.onFloatingEffect?.('shield', `-${attacker.power} BLOCK`, 'player');
            this.resolveCreatureClash(attacker, shieldGuard, attacker.power);
          } else {
            this.log(`Enemy ${attacker.name} struck your Hero for ${attacker.power} damage!`);
            this.damageHero('player', attacker.power);
          }
        }
      }

      if (session === this.combatSessionId && this.playerHero.currentHp > 0 && this.enemyHero.currentHp > 0) {
        this.notifyUpdate();
        this.scheduleTimer(() => {
          if (session === this.combatSessionId && this.phase === 'ENEMY_TURN') {
            this.startPlayerTurn(false);
          }
        }, 700);
      }
    }, 650);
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

    // Elite Encounters award an unowned legendary Relic!
    if (this.currentMapNode?.type === 'ELITE') {
      const eliteRelicPool = ['war_horn', 'ring_of_regeneration', 'mana_vault_relic'];
      const unowned = eliteRelicPool.filter(k => !this.activeArtifacts.some(a => a.key === k));
      if (unowned.length > 0) {
        const pickedKey = unowned[Math.floor(Math.random() * unowned.length)];
        const relic = instantiateCard(pickedKey);
        this.activeArtifacts.push(relic);
        this.log(`Elite Spoils: Acquired Relic [${relic.name}]!`);
      } else {
        this.playerHero.gold += 35;
        this.log('Elite Spoils: All relics already owned — claimed +35 bonus Gold!');
      }
    }

    const isBoss = this.currentMapNode?.type === 'BOSS';

    if (isBoss && this.currentFloorIndex >= 4) {
      this.phase = 'VICTORY';
      this.currentScreen = 'ARENA';
      this.log('GLORY TO THE PLANESWALKER! You have conquered the Magic Spire!');
      this.notifyUpdate();
      return;
    }

    this.phase = 'FLOOR_WON';
    // Cards are acquired from Grimvald's shop; combat victories grant gold instead.
    this.playerHero.gold += 12;
    sound.playCoin();
    this.log('Victory Spoils: Claimed +12 Gold Coins. Visit Grimvald to buy cards.');
    if (isBoss) {
      this.currentFloorIndex += 1;
      this.floorMap = generateFloorMap(this.currentFloorIndex);
      this.healHero('player', 8);
      this.log(`Ascended to Sanctum ${this.currentFloorIndex + 1}! Restored 8 HP.`);
    }

    this.setScreen('MAP');
  }

  public campfireRest(): void {
    const healAmount = Math.round(this.playerHero.maxHp * 0.35);
    this.healHero('player', healAmount);
    sound.playHeal();
    this.log(`Rested by the campfire embers: Restored +${healAmount} HP.`);
    this.setScreen('MAP');
  }

  public campfireForge(cardId: string): boolean {
    const idx = this.masterDeck.findIndex(c => c.id === cardId);
    if (idx === -1) return false;
    const original = this.masterDeck[idx];
    if (original.isUpgraded) return false;

    this.masterDeck[idx] = upgradeCard(original);
    sound.playUpgrade();
    this.log(`Ensorcelled [${original.name}] into [${this.masterDeck[idx].name}]!`);
    this.setScreen('MAP');
    return true;
  }

  public buyCardFromShop(cardId: string): boolean {
    const cardIndex = this.shopStock.findIndex(c => c.id === cardId);
    if (cardIndex === -1) return false;
    const card = this.shopStock[cardIndex];

    if (this.masterDeck.some(existing => cardIdentity(existing) === cardIdentity(card))) {
      this.log(`[${card.name}] is already in your grimoire; copies are not allowed.`);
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

  public purgeCardFromDeck(cardId: string, cost: number = 40): boolean {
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

  public buyHealthRestoration(healAmount: number = 10, cost: number = 25): boolean {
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

  public buyManaCapacity(cost: number = 40): boolean {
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

  public buyMaxHpBoost(boostAmount: number = 5, cost: number = 45): boolean {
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

  public rerollShop(cost: number = 15): boolean {
    if (this.playerHero.gold < cost) {
      this.log(`Not enough Gold to restock! Needs ${cost} Gold.`);
      this.notifyUpdate();
      return false;
    }

    this.playerHero.gold -= cost;
    this.shopStock = generateShopInventory(4, undefined, this.masterDeck.map(cardIdentity));
    sound.playCoin();
    this.log(`Grimvald restocked the Bazaar for ${cost} Gold.`);
    this.notifyUpdate();
    return true;
  }

  public spawnCreature(card: Card, owner: 'player' | 'enemy'): CreatureInstance {
    const board = owner === 'player' ? this.playerBoard : this.enemyBoard;
    const duplicate = board.find(creature => cardIdentity(creature) === cardIdentity(card));
    if (duplicate) {
      this.log(`Only one copy of ${card.name} can be on the ${owner} battlefield.`);
      return duplicate;
    }

    instanceCounter += 1;
    sound.playSummon();

    const isShield = card.keywords?.includes('DEFENDER') || card.keywords?.includes('SHIELD');
    let initialPower = isShield ? 0 : (card.power || 1);
    let initialToughness = card.toughness || 1;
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
      firstTurnBonusPower,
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
    const isEnemy = this.enemyBoard.some(c => c.instanceId === instanceId);
    this.playerBoard = this.playerBoard.filter(c => c.instanceId !== instanceId);
    this.enemyBoard = this.enemyBoard.filter(c => c.instanceId !== instanceId);

    if (isEnemy && this.selectedHeroClass?.id === 'chaos_berserker') {
      this.healHero('player', 2);
      this.log('Bloodfrenzy: Slaying an enemy restored 2 HP.');
    }
  }

  public damageHero(target: 'player' | 'enemy', amount: number) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    if (hero.currentHp <= 0) return;

    let damageToHp = amount;
    if (hero.shield > 0) {
      if (hero.shield >= damageToHp) {
        hero.shield -= damageToHp;
        this.onFloatingEffect?.('shield', `-${damageToHp} BLOCK`, target);
        this.log(`Shield absorbed ${damageToHp} damage! (${hero.shield} remaining)`);
        damageToHp = 0;
      } else {
        damageToHp -= hero.shield;
        this.onFloatingEffect?.('shield', `-${hero.shield} SHATTERED`, target);
        this.log(`Shield absorbed ${hero.shield} damage and shattered!`);
        hero.shield = 0;
      }
    }

    if (damageToHp > 0) {
      hero.currentHp = Math.max(0, hero.currentHp - damageToHp);
      this.onFloatingEffect?.('damage', `-${damageToHp}`, target);

      if (target === 'enemy' && !this.enemyHero.isEnraged && this.enemyHero.currentHp <= Math.floor(this.enemyHero.maxHp / 2) && this.enemyHero.currentHp > 0) {
        this.enemyHero.isEnraged = true;
        this.log(`ENRAGE: ${this.enemyHero.name} dropped below 50% HP and entered an Enraged Frenzy!`);
        sound.playSpell();
        this.onFloatingEffect?.('damage', 'ENRAGED!', 'enemy');
        if (this.currentEncounter?.getIntent) {
          this.enemyHero.intent = this.currentEncounter.getIntent(this.getContext(), this.turn);
        }
      }
    }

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
    this.onFloatingEffect?.('heal', `+${amount} HP`, target);

    if (target === 'player' && this.selectedHeroClass?.id === 'solar_paladin' && this.currentScreen === 'ARENA') {
      this.addShieldToHero('player', 2);
      this.log('Divine Aegis: Holy healing generated +2 Shield!');
    }
  }

  public addShieldToHero(target: 'player' | 'enemy', amount: number) {
    const hero = target === 'player' ? this.playerHero : this.enemyHero;
    hero.shield += amount;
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
          this.playerLibrary = [...this.playerGraveyard].sort(() => 0.5 - Math.random());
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
