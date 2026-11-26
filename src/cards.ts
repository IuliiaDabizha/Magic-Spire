import { Card, GameContext } from './types';
import { sound } from './sound';

let cardIdCounter = 0;

export const CARD_DATABASE: Record<string, Omit<Card, 'id'>> = {
  // === Starter Deck: Creatures ===
  goblin_scout: {
    name: 'Goblin Scout',
    manaCost: 1,
    type: 'CREATURE',
    subType: 'Goblin',
    power: 1,
    toughness: 1,
    keywords: ['HASTE'],
    artEmoji: '👺',
    description: 'Haste (Can attack immediately on the turn summoned).'
  },
  sentry_elf: {
    name: 'Elven Archer',
    manaCost: 1,
    type: 'CREATURE',
    subType: 'Elf Scout',
    power: 1,
    toughness: 2,
    keywords: [],
    artEmoji: '🧝',
    description: 'A nimble elven vanguard with solid defense.'
  },
  silvercoat_knight: {
    name: 'Silvercoat Knight',
    manaCost: 2,
    type: 'CREATURE',
    subType: 'Human Knight',
    power: 2,
    toughness: 2,
    keywords: [],
    artEmoji: '⚔️',
    description: 'Disciplined swordsman ready for frontline clash.'
  },
  iron_shieldbearer: {
    name: 'Iron Shieldbearer',
    manaCost: 2,
    type: 'CREATURE',
    subType: 'Soldier',
    power: 1,
    toughness: 4,
    keywords: ['TAUNT'],
    artEmoji: '🛡️',
    description: 'Taunt (Enemies must attack this creature before your hero).'
  },
  wind_drake: {
    name: 'Wind Drake',
    manaCost: 3,
    type: 'CREATURE',
    subType: 'Drake',
    power: 2,
    toughness: 2,
    keywords: ['FLYING'],
    artEmoji: '🦅',
    description: 'Flying (Can bypass grounded enemies to strike the opponent).'
  },

  // === Starter Deck: Spells ===
  lightning_bolt: {
    name: 'Lightning Bolt',
    manaCost: 1,
    type: 'SPELL',
    subType: 'Instant',
    artEmoji: '⚡',
    description: 'Deal 3 damage to any enemy creature or the enemy Hero.',
    spellTarget: 'ANY',
    onPlaySpell: (targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      if (!targetId || targetId === 'enemy_hero') {
        ctx.dealDamageToHero('enemy', 3);
        ctx.log('Lightning Bolt struck the enemy Hero for 3 damage!');
      } else {
        const targetCreature = ctx.enemyBoard.find(c => c.instanceId === targetId);
        if (targetCreature) {
          targetCreature.currentToughness -= 3;
          ctx.log(`Lightning Bolt struck ${targetCreature.name} for 3 damage!`);
          if (targetCreature.currentToughness <= 0) {
            ctx.destroyCreature(targetId);
          }
        }
      }
    }
  },
  giant_growth: {
    name: 'Giant Growth',
    manaCost: 1,
    type: 'SPELL',
    subType: 'Instant',
    artEmoji: '🌿',
    description: 'Give a friendly creature +3/+3.',
    spellTarget: 'FRIENDLY_CREATURE',
    onPlaySpell: (targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      const target = ctx.playerBoard.find(c => c.instanceId === targetId) || ctx.playerBoard[0];
      if (target) {
        target.power += 3;
        target.currentToughness += 3;
        target.maxToughness += 3;
        ctx.log(`Giant Growth infused ${target.name} with +3/+3!`);
      }
    }
  },
  divination: {
    name: 'Divination',
    manaCost: 2,
    type: 'SPELL',
    subType: 'Sorcery',
    artEmoji: '📜',
    description: 'Draw 2 cards from your library.',
    spellTarget: 'NONE',
    onPlaySpell: (_targetId: string | null, ctx: GameContext) => {
      sound.playDraw();
      ctx.drawCard('player', 2);
      ctx.log('Divination: drew 2 cards!');
    }
  },

  // === Reward Pool: Powerful MTG Creatures ===
  serra_angel: {
    name: 'Serra Angel',
    manaCost: 4,
    type: 'CREATURE',
    subType: 'Angel',
    power: 4,
    toughness: 4,
    keywords: ['FLYING', 'TAUNT'],
    artEmoji: '👼',
    description: 'Flying, Taunt. A majestic celestial guardian.'
  },
  vampire_nighthawk: {
    name: 'Vampire Nighthawk',
    manaCost: 3,
    type: 'CREATURE',
    subType: 'Vampire Shaman',
    power: 2,
    toughness: 3,
    keywords: ['FLYING', 'DEATHTOUCH', 'LIFELINK'],
    artEmoji: '🦇',
    description: 'Flying, Deathtouch, Lifelink (Deals lethal damage; heals Hero).'
  },
  shivan_dragon: {
    name: 'Shivan Dragon',
    manaCost: 6,
    type: 'CREATURE',
    subType: 'Dragon',
    power: 6,
    toughness: 6,
    keywords: ['FLYING', 'HASTE'],
    artEmoji: '🐉',
    description: 'Flying, Haste. The terror of the volcanic peaks.'
  },
  armored_behemoth: {
    name: 'Armored Behemoth',
    manaCost: 5,
    type: 'CREATURE',
    subType: 'Beast',
    power: 5,
    toughness: 6,
    keywords: ['TAUNT'],
    artEmoji: '🦏',
    description: 'Taunt. A colossal beast impervious to lesser strikes.'
  },
  deadly_recluse: {
    name: 'Deadly Recluse',
    manaCost: 2,
    type: 'CREATURE',
    subType: 'Spider',
    power: 1,
    toughness: 3,
    keywords: ['DEATHTOUCH', 'TAUNT'],
    artEmoji: '🕷️',
    description: 'Deathtouch, Taunt. Any damage it deals is instantly lethal.'
  },

  // === Reward Pool: Powerful MTG Spells ===
  fireball: {
    name: 'Fireball',
    manaCost: 3,
    type: 'SPELL',
    subType: 'Sorcery',
    artEmoji: '🔥',
    description: 'Deal 5 damage to any enemy target or the enemy Hero.',
    spellTarget: 'ANY',
    onPlaySpell: (targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      if (!targetId || targetId === 'enemy_hero') {
        ctx.dealDamageToHero('enemy', 5);
        ctx.log('Fireball detonated on the enemy Hero for 5 damage!');
      } else {
        const target = ctx.enemyBoard.find(c => c.instanceId === targetId);
        if (target) {
          target.currentToughness -= 5;
          ctx.log(`Fireball incinerated ${target.name} for 5 damage!`);
          if (target.currentToughness <= 0) {
            ctx.destroyCreature(targetId);
          }
        }
      }
    }
  },
  wrath_of_god: {
    name: 'Wrath of God',
    manaCost: 4,
    type: 'SPELL',
    subType: 'Sorcery',
    artEmoji: '☀️',
    description: 'Destroy all enemy creatures on the battlefield.',
    spellTarget: 'NONE',
    onPlaySpell: (_targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      const count = ctx.enemyBoard.length;
      while (ctx.enemyBoard.length > 0) {
        ctx.destroyCreature(ctx.enemyBoard[0].instanceId);
      }
      ctx.log(`Wrath of God cleansed the board: obliterated ${count} enemy creatures!`);
    }
  },
  holy_light: {
    name: 'Holy Light',
    manaCost: 2,
    type: 'SPELL',
    subType: 'Instant',
    artEmoji: '✨',
    description: 'Restore 8 HP to your Hero.',
    spellTarget: 'NONE',
    onPlaySpell: (_targetId: string | null, ctx: GameContext) => {
      sound.playHeal();
      ctx.healHero('player', 8);
      ctx.log('Holy Light restored 8 HP to your Hero!');
    }
  },
  ancestral_recall: {
    name: 'Ancestral Recall',
    manaCost: 1,
    type: 'SPELL',
    subType: 'Instant',
    artEmoji: '🔮',
    description: 'Draw 3 cards from your library.',
    spellTarget: 'NONE',
    onPlaySpell: (_targetId: string | null, ctx: GameContext) => {
      sound.playDraw();
      ctx.drawCard('player', 3);
      ctx.log('Ancestral Recall: drew 3 cards!');
    }
  },
  pyroclasm: {
    name: 'Pyroclasm',
    manaCost: 2,
    type: 'SPELL',
    subType: 'Sorcery',
    artEmoji: '🌋',
    description: 'Deal 2 damage to all enemy creatures.',
    spellTarget: 'NONE',
    onPlaySpell: (_targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      [...ctx.enemyBoard].forEach(creature => {
        creature.currentToughness -= 2;
        if (creature.currentToughness <= 0) {
          ctx.destroyCreature(creature.instanceId);
        }
      });
      ctx.log('Pyroclasm swept the battlefield: 2 damage to all enemy creatures!');
    }
  }
};

export function createCardInstance(key: string): Card {
  const template = CARD_DATABASE[key];
  if (!template) {
    throw new Error(`Unknown card key: ${key}`);
  }
  return {
    ...template,
    id: `card_${key}_${++cardIdCounter}`
  };
}

export function createStarterDeck(): Card[] {
  return [
    createCardInstance('goblin_scout'),
    createCardInstance('goblin_scout'),
    createCardInstance('sentry_elf'),
    createCardInstance('sentry_elf'),
    createCardInstance('silvercoat_knight'),
    createCardInstance('silvercoat_knight'),
    createCardInstance('iron_shieldbearer'),
    createCardInstance('wind_drake'),
    createCardInstance('lightning_bolt'),
    createCardInstance('lightning_bolt'),
    createCardInstance('giant_growth'),
    createCardInstance('divination')
  ];
}

export const REWARD_POOL_KEYS = [
  'serra_angel',
  'vampire_nighthawk',
  'shivan_dragon',
  'armored_behemoth',
  'deadly_recluse',
  'fireball',
  'wrath_of_god',
  'holy_light',
  'ancestral_recall',
  'pyroclasm'
];

export function getRandomRewardCards(count: number = 3): Card[] {
  const shuffled = [...REWARD_POOL_KEYS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map(key => createCardInstance(key));
}
