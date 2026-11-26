import { BossConfig, Card, GameContext } from './types';
import { sound } from './sound';

// Helper to make quick enemy-exclusive cards
function makeEnemyCard(name: string, cost: number, power: number, toughness: number, keywords: ('HASTE' | 'TAUNT' | 'FLYING' | 'DEATHTOUCH')[], artEmoji: string): Card {
  return {
    id: `enemy_creature_${name.toLowerCase().replace(/\s+/g, '_')}_${Math.random()}`,
    name,
    manaCost: cost,
    type: 'CREATURE',
    subType: 'Minion',
    power,
    toughness,
    keywords,
    artEmoji,
    description: `${keywords.join(', ')}`
  };
}

export const FLOOR_BOSSES: BossConfig[] = [
  // --- Floor 1: Krenko, Goblin Chieftain ---
  {
    name: 'Krenko',
    title: 'Goblin Chieftain',
    avatarEmoji: '👺',
    maxHp: 20,
    deck: [],
    act: (ctx: GameContext) => {
      // Turn 1-2: Summons fast goblins
      if (ctx.enemyBoard.length < 3) {
        const goblin = makeEnemyCard('Goblin Raider', 1, 1, 1, ['HASTE'], '👺');
        ctx.summonCreature(goblin, 'enemy');
        ctx.log('Krenko whistled and summoned a Goblin Raider (1/1 Haste)!');
      } else {
        // Direct spell damage
        sound.playSpell();
        ctx.dealDamageToHero('player', 3);
        ctx.log('Krenko flung a Goblin Grenade for 3 damage to your Hero!');
      }
    }
  },

  // --- Floor 2: Nissa, Deepwood Dryad ---
  {
    name: 'Nissa',
    title: 'Deepwood Dryad',
    avatarEmoji: '🧝‍♀️',
    maxHp: 28,
    deck: [],
    act: (ctx: GameContext) => {
      // Summons beasts and taunt defenders
      const hasTaunt = ctx.enemyBoard.some(c => c.keywords.includes('TAUNT'));
      if (!hasTaunt && ctx.enemyBoard.length < 4) {
        const treant = makeEnemyCard('Ancient Treant', 2, 1, 5, ['TAUNT'], '🌲');
        ctx.summonCreature(treant, 'enemy');
        ctx.log('Nissa summoned an Ancient Treant (1/5 Taunt)!');
      } else if (ctx.enemyBoard.length < 3) {
        const beast = makeEnemyCard('Timber Wolf', 2, 2, 3, [], '🐺');
        ctx.summonCreature(beast, 'enemy');
        ctx.log('Nissa called a Timber Wolf (2/3) from the forest!');
      } else if (ctx.enemyBoard.length > 0) {
        // Buff a friendly beast
        const target = ctx.enemyBoard[0];
        target.power += 2;
        target.currentToughness += 2;
        sound.playSpell();
        ctx.log(`Nissa cast Primal Surge on ${target.name} (+2/+2)!`);
      }
    }
  },

  // --- Floor 3: Liliana, Lich Sorceress ---
  {
    name: 'Liliana',
    title: 'Lich Sorceress',
    avatarEmoji: '💀',
    maxHp: 36,
    deck: [],
    act: (ctx: GameContext) => {
      if (ctx.enemyBoard.length < 2) {
        const skeleton = makeEnemyCard('Risen Ghoul', 2, 2, 2, ['DEATHTOUCH'], '🧟');
        ctx.summonCreature(skeleton, 'enemy');
        ctx.log('Liliana raised a Risen Ghoul (2/2 Deathtouch) from the grave!');
      } else {
        // Dark Drain
        sound.playSpell();
        ctx.dealDamageToHero('player', 3);
        ctx.healHero('enemy', 3);
        ctx.log('Liliana cast Dark Drain: stole 3 life from your Hero!');
      }
    }
  },

  // --- Floor 4: Karn, Golem Titan ---
  {
    name: 'Karn',
    title: 'Golem Titan',
    avatarEmoji: '🤖',
    maxHp: 46,
    deck: [],
    act: (ctx: GameContext) => {
      if (ctx.enemyBoard.length < 2) {
        const golem = makeEnemyCard('Iron Colossus', 4, 3, 5, ['TAUNT'], '🛡️');
        ctx.summonCreature(golem, 'enemy');
        ctx.log('Karn forged an Iron Colossus (3/5 Taunt)!');
      } else if (ctx.enemyBoard.length < 3) {
        const drake = makeEnemyCard('Clockwork Gargoyle', 3, 3, 3, ['FLYING'], '🦅');
        ctx.summonCreature(drake, 'enemy');
        ctx.log('Karn activated a Clockwork Gargoyle (3/3 Flying)!');
      } else {
        sound.playSpell();
        ctx.dealDamageToHero('player', 4);
        ctx.log('Karn fired a Steam Blast for 4 damage!');
      }
    }
  },

  // --- Floor 5: Nicol, Dragon Overlord ---
  {
    name: 'Nicol',
    title: 'Dragon Overlord',
    avatarEmoji: '🐉',
    maxHp: 60,
    deck: [],
    act: (ctx: GameContext) => {
      const turnPhase = Math.floor(Math.random() * 3);
      if (turnPhase === 0 && ctx.enemyBoard.length < 3) {
        const dragon = makeEnemyCard('Hellkite Whelp', 3, 3, 3, ['FLYING', 'HASTE'], '🐲');
        ctx.summonCreature(dragon, 'enemy');
        ctx.log('Nicol summoned a Hellkite Whelp (3/3 Flying, Haste)!');
      } else if (turnPhase === 1 && ctx.playerBoard.length > 0) {
        // Flame breath against player board
        sound.playSpell();
        [...ctx.playerBoard].forEach(c => {
          c.currentToughness -= 2;
          if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
        });
        ctx.dealDamageToHero('player', 3);
        ctx.log('Nicol unleashed Firestorm: 2 damage to all your creatures, 3 to Hero!');
      } else {
        sound.playSpell();
        ctx.dealDamageToHero('player', 5);
        ctx.log('Nicol hurled Draconic Lightning for 5 direct damage!');
      }
    }
  }
];
