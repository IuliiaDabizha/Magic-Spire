import { EnemyConfig, EnemyIntent, EntityState, GameContext } from './types';
import { sounds } from './sound';

export const DUNGEON_FLOORS: EnemyConfig[] = [
  // --- Floor 1: Slime ---
  {
    name: 'Acid Slime',
    maxHp: 24,
    avatarIcon: '🟢',
    getIntents: (turn: number): EnemyIntent => {
      if (turn % 2 === 1) {
        return { type: 'ATTACK', value: 5, description: 'Slime Splash (5 dmg)' };
      } else {
        return { type: 'ATTACK', value: 3, description: 'Acid Corrode (3 dmg)' };
      }
    },
    executeIntent: (intent: EnemyIntent, ctx: GameContext) => {
      sounds.playAttack();
      ctx.dealDamage('player', intent.value);
    }
  },

  // --- Floor 2: Goblin Scout ---
  {
    name: 'Goblin Scout',
    maxHp: 35,
    avatarIcon: '👺',
    getIntents: (turn: number): EnemyIntent => {
      const step = ((turn - 1) % 3) + 1;
      if (step === 1) {
        return { type: 'ATTACK', value: 8, description: 'Dagger Thrust (8 dmg)' };
      } else if (step === 2) {
        return { type: 'DEFEND', value: 6, description: 'Evasive Stance (6 block)' };
      } else {
        return { type: 'ATTACK', value: 12, description: 'Heavy Ambush (12 dmg)' };
      }
    },
    executeIntent: (intent: EnemyIntent, ctx: GameContext) => {
      if (intent.type === 'ATTACK') {
        sounds.playAttack();
        ctx.dealDamage('player', intent.value);
      } else {
        sounds.playBlock();
        ctx.gainBlock('enemy', intent.value);
      }
    }
  },

  // --- Floor 3: Cultist ---
  {
    name: 'Dark Cultist',
    maxHp: 48,
    avatarIcon: '🧙‍♂️',
    getIntents: (turn: number, enemyState: EntityState): EnemyIntent => {
      if (turn === 1) {
        return { type: 'BUFF', value: 2, description: 'Incantation (+2 Strength)' };
      } else {
        const attackDmg = 6 + (turn - 2) * 2 + enemyState.strength;
        return { type: 'ATTACK', value: attackDmg, description: `Ritual Dagger (${attackDmg} dmg)` };
      }
    },
    executeIntent: (intent: EnemyIntent, ctx: GameContext) => {
      if (intent.type === 'BUFF') {
        sounds.playBuff();
        ctx.enemy.strength += intent.value;
        ctx.log(`${ctx.enemy.name} chants an ancient verse! (+${intent.value} Strength)`);
      } else {
        sounds.playAttack();
        ctx.dealDamage('player', intent.value);
      }
    }
  },

  // --- Floor 4: Armored Knight ---
  {
    name: 'Armored Knight',
    maxHp: 60,
    avatarIcon: '🛡️',
    getIntents: (turn: number, enemyState: EntityState): EnemyIntent => {
      if (turn % 2 === 1) {
        return { type: 'DEFEND', value: 10, description: 'Bulwark Defense (+10 block)' };
      } else {
        const bashDamage = Math.max(8, enemyState.block);
        return { type: 'ATTACK', value: bashDamage, description: `Shield Bash (${bashDamage} dmg)` };
      }
    },
    executeIntent: (intent: EnemyIntent, ctx: GameContext) => {
      if (intent.type === 'DEFEND') {
        sounds.playBlock();
        ctx.gainBlock('enemy', intent.value);
      } else {
        sounds.playAttack();
        ctx.dealDamage('player', intent.value);
      }
    }
  },

  // --- Floor 5: Final Boss (Dungeon Dragon) ---
  {
    name: 'Dungeon Dragon',
    maxHp: 90,
    avatarIcon: '🐉',
    getIntents: (turn: number): EnemyIntent => {
      const step = ((turn - 1) % 4) + 1;
      if (step === 1) {
        return { type: 'BUFF', value: 2, description: 'Draconic Roar (+8 block, +2 Str)' };
      } else if (step === 2) {
        return { type: 'ATTACK', value: 14, description: 'Flame Breath (14 dmg)' };
      } else if (step === 3) {
        return { type: 'ATTACK', value: 14, description: 'Dual Claw Strikes (7x2 dmg)' };
      } else {
        return { type: 'DEBUFF', value: 0, description: 'Catching Breath (Vulnerable, resting)' };
      }
    },
    executeIntent: (intent: EnemyIntent, ctx: GameContext) => {
      if (intent.type === 'BUFF') {
        sounds.playBuff();
        ctx.gainBlock('enemy', 8);
        ctx.enemy.strength += 2;
        ctx.log('The Dragon roars menacingly, gaining scales and raw fury!');
      } else if (intent.type === 'ATTACK') {
        sounds.playAttack();
        ctx.dealDamage('player', intent.value);
      } else {
        sounds.playBuff();
        ctx.enemy.vulnerable += 1;
        ctx.log('The Dragon is exhausted from breath attacks and rests! (+1 Vulnerable)');
      }
    }
  }
];
