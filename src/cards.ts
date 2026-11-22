import { Card, GameContext } from './types';
import { sounds } from './sound';

export const CARD_CATALOG: Record<string, Omit<Card, 'id'>> = {
  // --- Starter Deck Cards ---
  strike: {
    name: 'Strike',
    cost: 1,
    type: 'ATTACK',
    description: 'Deal 6 damage.',
    effect: (ctx: GameContext) => {
      sounds.playAttack();
      ctx.dealDamage('enemy', 6);
    }
  },
  defend: {
    name: 'Defend',
    cost: 1,
    type: 'SKILL',
    description: 'Gain 5 Block.',
    effect: (ctx: GameContext) => {
      sounds.playBlock();
      ctx.gainBlock('player', 5);
    }
  },
  quick_slash: {
    name: 'Quick Slash',
    cost: 0,
    type: 'ATTACK',
    description: 'Deal 3 damage.',
    effect: (ctx: GameContext) => {
      sounds.playAttack();
      ctx.dealDamage('enemy', 3);
    }
  },

  // --- Reward Pool Cards ---
  heavy_blow: {
    name: 'Heavy Blow',
    cost: 2,
    type: 'ATTACK',
    description: 'Deal 14 damage.',
    effect: (ctx: GameContext) => {
      sounds.playAttack();
      ctx.dealDamage('enemy', 14);
    }
  },
  twin_strike: {
    name: 'Twin Strike',
    cost: 1,
    type: 'ATTACK',
    description: 'Deal 4 damage twice.',
    effect: (ctx: GameContext) => {
      sounds.playAttack();
      ctx.dealDamage('enemy', 4);
      setTimeout(() => {
        sounds.playAttack();
        ctx.dealDamage('enemy', 4);
      }, 150);
    }
  },
  poison_dart: {
    name: 'Poison Dart',
    cost: 1,
    type: 'SKILL',
    description: 'Deal 2 damage. Apply 3 Poison.',
    effect: (ctx: GameContext) => {
      sounds.playAttack();
      ctx.dealDamage('enemy', 2);
      ctx.enemy.poison += 3;
      ctx.log(`Injected 3 Poison into ${ctx.enemy.name}!`);
    }
  },
  iron_wall: {
    name: 'Iron Wall',
    cost: 2,
    type: 'SKILL',
    description: 'Gain 12 Block.',
    effect: (ctx: GameContext) => {
      sounds.playBlock();
      ctx.gainBlock('player', 12);
    }
  },
  dodge: {
    name: 'Dodge',
    cost: 1,
    type: 'SKILL',
    description: 'Gain 4 Block. Draw 1 card.',
    effect: (ctx: GameContext) => {
      sounds.playBlock();
      ctx.gainBlock('player', 4);
      ctx.drawCard(1);
    }
  },
  noxious_cloud: {
    name: 'Noxious Cloud',
    cost: 2,
    type: 'SKILL',
    description: 'Apply 6 Poison to enemy.',
    effect: (ctx: GameContext) => {
      sounds.playBuff();
      ctx.enemy.poison += 6;
      ctx.log(`Unleashed toxic fog: +6 Poison on ${ctx.enemy.name}!`);
    }
  },
  sharpen: {
    name: 'Sharpen',
    cost: 1,
    type: 'POWER',
    description: 'Gain +2 Strength for the combat.',
    effect: (ctx: GameContext) => {
      sounds.playBuff();
      ctx.player.strength += 2;
      ctx.log('Weapon sharpened: +2 Strength!');
    }
  },
  expose: {
    name: 'Expose',
    cost: 0,
    type: 'SKILL',
    description: 'Apply Vulnerable (takes 50% extra damage) for 1 turn.',
    effect: (ctx: GameContext) => {
      sounds.playBuff();
      ctx.enemy.vulnerable += 1;
      ctx.log(`${ctx.enemy.name} is now Vulnerable!`);
    }
  },
  blood_pact: {
    name: 'Blood Pact',
    cost: 0,
    type: 'SKILL',
    description: 'Lose 3 HP. Gain 2 Energy.',
    effect: (ctx: GameContext) => {
      sounds.playBuff();
      ctx.player.currentHp = Math.max(1, ctx.player.currentHp - 3);
      ctx.player.energy += 2;
      ctx.log('Made a blood sacrifice: -3 HP, +2 Energy!');
    }
  }
};

let cardUniqueId = 0;

export function instantiateCard(key: string): Card {
  const base = CARD_CATALOG[key];
  if (!base) {
    throw new Error(`Unknown card key: ${key}`);
  }
  return {
    ...base,
    id: `card_${key}_${++cardUniqueId}`
  };
}

export function createStarterDeck(): Card[] {
  return [
    instantiateCard('strike'),
    instantiateCard('strike'),
    instantiateCard('strike'),
    instantiateCard('strike'),
    instantiateCard('defend'),
    instantiateCard('defend'),
    instantiateCard('defend'),
    instantiateCard('quick_slash')
  ];
}

export const REWARD_POOL_KEYS = [
  'heavy_blow',
  'twin_strike',
  'poison_dart',
  'iron_wall',
  'dodge',
  'noxious_cloud',
  'sharpen',
  'expose',
  'blood_pact'
];

export function getRandomRewardCards(count: number = 3): Card[] {
  const shuffled = [...REWARD_POOL_KEYS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map(key => instantiateCard(key));
}
