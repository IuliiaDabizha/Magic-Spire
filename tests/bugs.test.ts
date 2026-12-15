import { beforeEach, describe, expect, it } from 'vitest';
import { auth } from '../src/auth';
import { getAllCardsList, instantiateCard, upgradeCard } from '../src/cards';
import { ELITE_ENCOUNTERS, getEncounterForNode, MINION_SKIRMISHES } from '../src/enemies';
import { fight, newRun, play } from './helpers';

describe('renaming a profile', () => {
  beforeEach(() => localStorage.clear());
  it('keeps the same profile, gold and unlocks', () => {
    auth.register('Before', 'a.png');
    auth.addVaultGold(500);
    const { id, vaultGold } = auth.getCurrentUser();
    (auth as any).rename('After');
    expect(auth.getCurrentUser()).toMatchObject({ id, vaultGold, username: 'After' });
  });
  it('refuses a name that is taken', () => {
    auth.register('One', 'a.png');
    auth.register('Two', 'a.png');
    expect(() => (auth as any).rename('one')).toThrow();
  });
});

describe('buffs', () => {
  it('Seraph Paragon blesses Angels and Knights', () => {
    const e = fight('solar_paladin');
    play(e, 'serra_angel');
    const angel = e.playerBoard[0];
    const before = [angel.power, angel.currentToughness];
    play(e, 'seraph_paragon');
    expect([angel.power, angel.currentToughness]).toEqual([before[0] + 2, before[1] + 2]);
  });
  it('Banner of Valor treats a guard the same before and after', () => {
    const e = fight();
    play(e, 'iron_shieldbearer');
    play(e, 'glorious_anthem');
    play(e, 'stone_bulwark');
    const [early, late] = e.playerBoard;
    // Different guards, so compare what matters: neither gains Power
    expect([early.power, late.power]).toEqual([0, 0]);
  });
});

describe('forging', () => {
  it('changes every card that can be forged', () => {
    // What a player can see or feel: numbers, rules text, and what playing it does
    const unchanged = getAllCardsList().filter(card => {
      const forged = upgradeCard(card);
      const run = (c: typeof card) => {
        const e = fight('solar_paladin');
        const x = e.getContext();
        e.playerHero.currentHp = 5; e.playerHero.shield = 10; e.playerHero.poisonStacks = 3;
        e.enemyHero.currentHp = e.enemyHero.maxHp = 200; e.enemyHero.shield = 0;
        const seen: string[] = [];
        const ctx = new Proxy(x, { get: (t: any, p) => typeof t[p] === 'function'
          ? (...args: any[]) => { if (p !== 'log') seen.push(`${String(p)}:${JSON.stringify(args.filter(a => typeof a !== 'object'))}`); }
          : t[p] });
        e.spawnCreature(instantiateCard('serra_angel'), 'enemy');
        const foe = e.enemyBoard[0];
        foe.currentToughness = 50;
        c.onPlay?.(foe.instanceId, ctx);
        c.onWardTrigger?.({ type: 'SPECIAL', icon: '', label: 'x' }, ctx);
        c.onTurnStart?.(ctx); c.onActivate?.(ctx);
        return JSON.stringify([seen, c.power, c.toughness, c.manaCost, c.maxCharges, c.passiveEffectId,
          e.playerHero.shield, e.playerHero.mana, foe.currentToughness]);
      };
      return run(card) === run(forged);
    });
    expect(unchanged.map(c => c.name)).toEqual([]);
  });
  it('upgrades a relic that is already in play', () => {
    const e = newRun();
    const horn = instantiateCard('war_horn');
    e.masterDeck.push(horn);
    e.activeArtifacts.push(horn);
    e.campfireForge(horn.id);
    expect(e.activeArtifacts.find(a => a.key === 'war_horn')?.name).toBe('War Horn+');
  });
});

describe('relics you already own', () => {
  it('are never offered in the shop', () => {
    const e = newRun();
    const owned = new Set(e.activeArtifacts.map(a => a.key));
    for (let i = 0; i < 400; i++) {
      (e as any).shopStock = (e as any).stockShop();
      expect((e as any).shopStock.filter((c: any) => owned.has(c.key))).toEqual([]);
    }
  });
  it('cannot be bought', () => {
    const e = newRun();
    e.playerHero.gold = 999;
    const copy = instantiateCard(e.activeArtifacts[0].key!);
    (e as any).shopStock = [copy];
    expect(e.buyCardFromShop(copy.id)).toBe(false);
    expect(e.playerHero.gold).toBe(999);
  });
});

describe('announced enemy summons', () => {
  it('match what arrives, on every floor and difficulty', () => {
    const wrong: string[] = [];
    for (let difficulty = 0; difficulty < 3; difficulty++) for (let floor = 0; floor < 5; floor++) {
      for (const [type, enemy] of [...MINION_SKIRMISHES.map(x => ['BATTLE', x] as const), ...ELITE_ENCOUNTERS.map(x => ['ELITE', x] as const)]) for (let turn = 1; turn <= 3; turn++) {
        const e = newRun('aether_mage', difficulty);
        e.currentFloorIndex = floor;
        e.startCombatEncounter(type, enemy.name);
        const ctx = e.getContext();
        ctx.turn = turn;
        const label = getEncounterForNode(type, floor, enemy.name).getIntent(ctx, turn).label;
        const promised = label.match(/\d+\/\d+/g) ?? [];
        if (!promised.length) continue;
        e.enemyBoard.length = 0;
        e.currentEncounter!.act(ctx);
        const arrived = e.enemyBoard.map(c => `${c.power}/${c.maxToughness}`);
        if (!promised.every(p => arrived.includes(p))) wrong.push(`${enemy.name} d${difficulty} f${floor}: ${label} -> ${arrived}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe('a creature with a summon bonus', () => {
  it('keeps its tribe', () => {
    const e = fight();
    play(e, 'serra_angel');
    expect(e.playerBoard[0].tribe).toBe('ANGEL');
  });
});
