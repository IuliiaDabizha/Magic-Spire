import { BossConfig, Card, GameContext, Keyword } from './types';
import { sound } from './sound';
import { CARD_IMAGE_MAP } from './cardArt';

const stats = (ctx: GameContext, power: number, toughness: number, isShield = false) => {
  const real = ctx.enemyStats(power, toughness, isShield);
  return `${real.power}/${real.toughness}`;
};

// Helper to craft enemy creature tokens with explicit pixel-art keys (never defaulting blindly to goblin!)
export function makeEnemyCard(
  key: string,
  name: string,
  power: number,
  toughness: number,
  keywords: Keyword[] = [],
  explicitArtKey?: string
): Card {
  const n = (name || '').toLowerCase();
  // An enemy with a picture of its own uses it; the others borrow a related card's
  const ownKey = n.replace(/[^a-z]+/g, '_');
  let artKey = CARD_IMAGE_MAP[ownKey] ? ownKey : explicitArtKey || key;
  if (!CARD_IMAGE_MAP[artKey]) {
    if (n.includes('alchemist') || n.includes('reaver') || n.includes('plague')) artKey = 'plague_alchemist';
    else if (n.includes('hydra') || n.includes('slime')) artKey = 'venom_hydra';
    else if (n.includes('viper') || n.includes('basilisk') || n.includes('spider')) artKey = 'plague_viper';
    else if (n.includes('cinder') || n.includes('ash') || n.includes('magma imp') || n.includes('pyre')) artKey = 'ash_elemental';
    else if (n.includes('archmage') || n.includes('pyromancer')) artKey = 'cinder_archmage';
    else if (n.includes('ember') || n.includes('wyrm') || n.includes('drake')) artKey = 'ember_drake';
    else if (n.includes('hellkite') || n.includes('dragon')) artKey = 'shivan_hellkite';
    else if (n.includes('chrono') || n.includes('void') || n.includes('wraith')) artKey = 'void_chronomancer';
    else if (n.includes('dreadknight') || n.includes('knight') || n.includes('champion')) artKey = 'abyssal_dreadknight';
    else if (n.includes('automaton') || n.includes('magma golem') || n.includes('construct')) artKey = 'brass_automaton';
    else if (n.includes('mirror')) artKey = 'aegis_reactor';
    else if (n.includes('sentinel') || n.includes('centurion') || n.includes('bulwark')) artKey = 'iron_shieldbearer';
    else if (n.includes('treant') || n.includes('bark') || n.includes('dryad')) artKey = 'treant_ancient';
    else if (n.includes('ghoul') || n.includes('lich') || n.includes('skeleton')) artKey = 'ancient_lich';
    else if (n.includes('banshee') || n.includes('vampire')) artKey = 'vampire_nighthawk';
    else if (n.includes('golem') || n.includes('colossus') || n.includes('barrier')) artKey = 'obsidian_golem';
    else if (n.includes('bombardier')) artKey = 'goblin_berserker';
    else if (n.includes('goblin') || n.includes('sapper') || n.includes('bruiser')) artKey = 'goblin_berserker';
    else artKey = 'void_stalker';
  }

  return {
    id: `enemy_${key}_${Date.now()}_${Math.random()}`,
    key: artKey,
    name,
    manaCost: 1,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 0,
    power,
    toughness,
    keywords,
    description: name,
    artEmoji: '',
    imageUrl: CARD_IMAGE_MAP[artKey] || `/art/${artKey}.png`
  };
}

// ==========================================
// 1. FLOOR BOSSES (Distinct Archetypes & Enrage Mechanics)
// ==========================================
export const FLOOR_BOSSES: BossConfig[] = [
  // Floor 1 Boss: Grubnak, Siege Warlord (mixes Siege Automaton + Bombardiers + Burn)
  {
    name: 'Grubnak',
    title: 'Siege Warlord',
    trick: {
      name: 'War Drums',
      text: 'While Grubnak has 3+ creatures, they gain +1 attack as you end your turn.',
      onTurnEnd: ctx => {
        if (ctx.enemyBoard.length < 3) return;
        ctx.enemyBoard.forEach(c => { if (!c.keywords.includes('DEFENDER')) c.power += 1; });
        ctx.log('War Drums: Grubnak\'s crowded warband hits harder!');
      }
    },
    avatarEmoji: '',
    avatarUrl: '/portraits/boss_krenko.png?v=pix',
    maxHp: 28,
    goldReward: 50,
    deck: [],
    getIntent: (ctx, turn) => {
      if (ctx.enemyHero.isEnraged) {
        return { type: 'SPECIAL', icon: '', label: 'Powder Keg Barrage (4 Dmg + 2 Burn + Bomber)', value: 4 };
      }
      if (turn % 3 === 1) return { type: 'SUMMON', icon: '', label: 'Deploy Warband (Bomber + Guard)' };
      if (turn % 3 === 2) return { type: 'ATTACK', icon: '', label: 'Siege Cannons (5 Dmg + 1 Burn)', value: 5 };
      return { type: 'DEFEND', icon: '', label: 'Iron Barricade (+6 Shield + Buff +1/+1)', value: 6 };
    },
    act: (ctx) => {
      const t = ctx.turn;
      if (ctx.enemyHero.isEnraged) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 4);
        ctx.inflictBurn('player', 2);
        ctx.summonCreature(makeEnemyCard('bomber', 'Hobgoblin Bombardier', 3, 1, ['HASTE'], 'goblin_berserker'), 'enemy');
        ctx.log('Grubnak Enraged: Powder Keg Barrage dealt 4 dmg, 2 Burn & summoned a Bombardier!');
      } else if (t % 3 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('bomber', 'Hobgoblin Bombardier', 2, 2, ['HASTE'], 'goblin_berserker'), 'enemy');
        ctx.summonCreature(makeEnemyCard('siege_wall', 'Brass Barricade', 0, 5, ['TAUNT', 'DEFENDER'], 'brass_automaton'), 'enemy');
        ctx.log('Grubnak deployed a Hobgoblin Bombardier and a Brass Barricade!');
      } else if (t % 3 === 2) {
        sound.playAttack();
        ctx.dealDamageToHero('player', 5);
        ctx.inflictBurn('player', 1);
        ctx.log('Grubnak fired Siege Cannons for 5 damage and 1 Burn!');
      } else {
        sound.playArtifact();
        ctx.addShieldToHero('enemy', 6);
        ctx.enemyBoard.forEach(c => { c.power += 1; c.currentToughness += 1; c.maxToughness += 1; });
        ctx.log('Grubnak raised +6 Shield and fortified his Siege ranks (+1/+1)!');
      }
    }
  },

  // Floor 2 Boss: Sylwen, Venomroot Matriarch
  {
    name: 'Sylwen',
    title: 'Venomroot Matriarch',
    trick: {
      name: 'Regrowth',
      text: 'Heals 5 if you end a turn without hurting her.',
      onTurnEnd: (ctx, damaged) => {
        if (damaged || ctx.enemyHero.currentHp >= ctx.enemyHero.maxHp) return;
        ctx.healHero('enemy', 5);
        ctx.log('Regrowth: left alone, Sylwen heals 5.');
      }
    },
    avatarEmoji: '',
    avatarUrl: '/portraits/boss_malakor.png?v=pix',
    maxHp: 42,
    goldReward: 65,
    deck: [],
    getIntent: (ctx, turn) => {
      if (ctx.enemyHero.isEnraged) {
        return { type: 'SPECIAL', icon: '', label: 'Venom Hydra & Miasma (+2 Poison + 5 Heal)', value: 3 };
      }
      if (turn % 3 === 1) return { type: 'SUMMON', icon: '', label: 'Summon Spore Basilisk & Barkwall' };
      if (turn % 3 === 2) return { type: 'SPECIAL', icon: '', label: 'Toxic Bloom (3 Dmg + 2 Poison)', value: 3 };
      return { type: 'DEFEND', icon: '', label: 'Regenerate (+6 Shield & +2/+2 Hydra Buff)', value: 6 };
    },
    act: (ctx) => {
      const t = ctx.turn;
      if (ctx.enemyHero.isEnraged) {
        sound.playSpell();
        ctx.summonCreature(makeEnemyCard('hydra', 'Venomroot Hydra', 4, 5, ['TAUNT'], 'venom_hydra'), 'enemy');
        ctx.inflictPoison('player', 2);
        ctx.healHero('enemy', 5);
        ctx.log('Sylwen Enraged: Unleashed Venomroot Hydra, +2 Poison & healed 5 HP!');
      } else if (t % 3 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('basilisk', 'Spore Basilisk', 2, 4, ['DEATHTOUCH'], 'plague_viper'), 'enemy');
        ctx.summonCreature(makeEnemyCard('barkwall', 'Elder Barkwall', 0, 7, ['TAUNT', 'DEFENDER'], 'treant_ancient'), 'enemy');
        ctx.log('Sylwen summoned a Deathtouch Spore Basilisk and Elder Barkwall!');
      } else if (t % 3 === 2) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 3);
        ctx.inflictPoison('player', 2);
        ctx.log('Sylwen cast Toxic Bloom: 3 damage + 2 piercing Poison!');
      } else {
        sound.playArtifact();
        ctx.addShieldToHero('enemy', 6);
        ctx.enemyBoard.forEach(c => { c.power += 2; c.currentToughness += 2; c.maxToughness += 2; });
        ctx.log('Sylwen invoked Verdant Growth: +6 Shield & +2/+2 to all beasts!');
      }
    }
  },

  // Floor 3 Boss: Morwenna, Plague Archlich
  {
    name: 'Morwenna',
    title: 'Plague Archlich',
    trick: {
      name: 'Soul Harvest',
      text: 'Heals 3 whenever one of your creatures dies.',
      onAllyDeath: ctx => {
        ctx.healHero('enemy', 3);
        ctx.log('Soul Harvest: Morwenna feeds on your fallen.');
      }
    },
    avatarEmoji: '',
    avatarUrl: '/portraits/boss_vespera.png?v=pix',
    maxHp: 56,
    goldReward: 85,
    deck: [],
    getIntent: (ctx, turn) => {
      if (ctx.enemyHero.isEnraged) {
        return { type: 'SPECIAL', icon: '', label: 'Dread Knight + Pestilence (4 Dmg + 2 Poison)', value: 4 };
      }
      if (turn % 3 === 1) return { type: 'SUMMON', icon: '', label: 'Raise Plague Reaver & Banshee' };
      if (turn % 3 === 2) return { type: 'SPECIAL', icon: '', label: 'Necrotic Drain (5 Dmg + 1 Poison + 4 Heal)', value: 5 };
      return { type: 'DEFEND', icon: '', label: 'Crypt Aegis (+8 Shield + 1 Burn Curse)', value: 8 };
    },
    act: (ctx) => {
      const t = ctx.turn;
      if (ctx.enemyHero.isEnraged) {
        sound.playSpell();
        ctx.summonCreature(makeEnemyCard('dread', 'Abyssal Dreadknight', 5, 5, ['LIFELINK'], 'abyssal_dreadknight'), 'enemy');
        ctx.dealDamageToHero('player', 4);
        ctx.inflictPoison('player', 2);
        ctx.log('Morwenna Enraged: Raised an Abyssal Dreadknight + 4 dmg & 2 Poison!');
      } else if (t % 3 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('reaver', 'Plague Reaver', 3, 4, ['DEATHTOUCH'], 'plague_alchemist'), 'enemy');
        ctx.summonCreature(makeEnemyCard('banshee', 'Graveyard Banshee', 4, 3, ['FLYING'], 'vampire_nighthawk'), 'enemy');
        ctx.log('Morwenna raised a Plague Reaver and Flying Graveyard Banshee!');
      } else if (t % 3 === 2) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 5);
        ctx.inflictPoison('player', 1);
        ctx.healHero('enemy', 4);
        ctx.log('Morwenna cast Necrotic Drain: 5 dmg, +1 Poison & healed 4 HP!');
      } else {
        sound.playArtifact();
        ctx.addShieldToHero('enemy', 8);
        ctx.inflictBurn('player', 1);
        ctx.log('Morwenna shrouded herself in +8 Shield and cast Hexfire (+1 Burn)!');
      }
    }
  },

  // Floor 4 Boss: Brannoc, Obsidian Foundry
  {
    name: 'Brannoc',
    title: 'Obsidian Foundry',
    trick: {
      name: 'Feedback Coil',
      text: 'Every spell after your first each turn deals 2 damage to you.',
      onSpell: (ctx, count) => {
        if (count < 2) return;
        ctx.log('Feedback Coil: the foundry lashes back for 2!');
        ctx.dealDamageToHero('player', 2);
      }
    },
    avatarEmoji: '',
    avatarUrl: '/portraits/boss_ignis.png?v=pix',
    maxHp: 70,
    goldReward: 105,
    deck: [],
    getIntent: (ctx, turn) => {
      if (ctx.enemyHero.isEnraged) {
        return { type: 'SPECIAL', icon: '', label: 'Cataclysm Forge (6 Dmg + 2 Burn + 8 Shield)', value: 6 };
      }
      if (turn % 3 === 1) return { type: 'SUMMON', icon: '', label: 'Assemble Magma Golem & Ember Drake' };
      if (turn % 3 === 2) return { type: 'ATTACK', icon: '', label: 'Molten Barrage (7 Dmg + 2 Burn)', value: 7 };
      return { type: 'DEFEND', icon: '', label: 'Runic Bastion (+12 Shield + Freeze 1 Ally)', value: 12 };
    },
    act: (ctx) => {
      const t = ctx.turn;
      if (ctx.enemyHero.isEnraged) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 6);
        ctx.inflictBurn('player', 2);
        ctx.addShieldToHero('enemy', 8);
        ctx.log('Brannoc Enraged: Cataclysm Forge dealt 6 dmg, 2 Burn & raised +8 Shield!');
      } else if (t % 3 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('magma_golem', 'Magma Golem', 2, 8, ['TAUNT'], 'brass_automaton'), 'enemy');
        ctx.summonCreature(makeEnemyCard('ember_drake', 'Ember Drake', 4, 4, ['FLYING'], 'ember_drake'), 'enemy');
        ctx.log('Brannoc forged a Magma Golem (Taunt) and Ember Drake (Flying)!');
      } else if (t % 3 === 2) {
        sound.playAttack();
        ctx.dealDamageToHero('player', 7);
        ctx.inflictBurn('player', 2);
        ctx.log('Brannoc unleashed Molten Barrage for 7 damage and 2 Burn!');
      } else {
        sound.playArtifact();
        ctx.addShieldToHero('enemy', 12);
        const active = ctx.playerBoard.filter(c => !c.isFrozen);
        if (active.length > 0) {
          const victim = active[Math.floor(Math.random() * active.length)];
          victim.isFrozen = true;
          victim.canAttack = false;
          victim.isTapped = true;
          ctx.log(`Brannoc raised +12 Shield and Chrono-Locked [${victim.name}]!`);
        } else {
          ctx.log('Brannoc raised an impenetrable +12 Shield!');
        }
      }
    }
  },

  // Floor 5 Boss: Vharzul, Eternal Overlord
  {
    name: 'Vharzul',
    title: 'Eternal Overlord',
    trick: {
      name: 'Dragon\'s Greed',
      text: 'End a turn with 14+ Shield and he devours a quarter of it.',
      onTurnEnd: ctx => {
        if (ctx.playerHero.shield < 14) return;
        const taken = Math.floor(ctx.playerHero.shield / 4);
        ctx.playerHero.shield -= taken;
        ctx.log(`Dragon's Greed devoured ${taken} of your Shield!`);
      }
    },
    avatarEmoji: '',
    avatarUrl: '/portraits/boss_azazel.png?v=pix',
    maxHp: 90,
    goldReward: 200,
    deck: [],
    getIntent: (ctx, turn) => {
      if (ctx.enemyHero.isEnraged) {
        return { type: 'SPECIAL', icon: '', label: 'APEX CATACLYSM (7 Dmg + 2 Burn + 2 Poison)', value: 7 };
      }
      if (turn % 3 === 1) return { type: 'SUMMON', icon: '', label: 'Summon Abyssal Wyrm & Dreadknight' };
      if (turn % 3 === 2) return { type: 'SPECIAL', icon: '', label: 'Elder Dragonfire (7 Dmg + 2 Burn)', value: 7 };
      return { type: 'DEFEND', icon: '', label: "Overlord's Tyranny (+12 Shield + Board +2/+2)", value: 12 };
    },
    act: (ctx) => {
      const t = ctx.turn;
      if (ctx.enemyHero.isEnraged) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 7);
        ctx.inflictBurn('player', 2);
        ctx.inflictPoison('player', 2);
        ctx.summonCreature(makeEnemyCard('abyssal_wyrm', 'Abyssal Wyrm', 5, 5, ['FLYING'], 'ember_drake'), 'enemy');
        ctx.log('VHARZUL ENRAGED: Apex Cataclysm dealt 7 dmg, 2 Burn, 2 Poison + Abyssal Wyrm!');
      } else if (t % 3 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('abyssal_wyrm', 'Abyssal Wyrm', 5, 5, ['FLYING'], 'ember_drake'), 'enemy');
        ctx.summonCreature(makeEnemyCard('dread', 'Abyssal Dreadknight', 4, 5, ['TAUNT', 'LIFELINK'], 'abyssal_dreadknight'), 'enemy');
        ctx.log('Vharzul summoned an Abyssal Wyrm and Abyssal Dreadknight!');
      } else if (t % 3 === 2) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 7);
        ctx.inflictBurn('player', 2);
        ctx.log('Vharzul exhaled Elder Dragonfire for 7 damage and 2 Burn!');
      } else {
        sound.playArtifact();
        ctx.addShieldToHero('enemy', 12);
        ctx.enemyBoard.forEach(c => { c.power += 2; c.currentToughness += 2; c.maxToughness += 2; });
        ctx.log("Vharzul enacted Overlord's Tyranny: +12 Shield and +2/+2 to all minions!");
      }
    }
  }
];

// ==========================================
// 2. DIVERSE NON-GOBLIN SKIRMISH ENCOUNTERS
// ==========================================
export const MINION_SKIRMISHES: BossConfig[] = [
  {
    name: 'Crypt Necromancer',
    title: 'Gravebound Mage',
    avatarEmoji: '',
    avatarUrl: '/art/ancient_lich.png',
    maxHp: 18,
    goldReward: 24,
    deck: [],
    getIntent: (ctx, turn) => {
      if (turn % 3 === 1) return { type: 'SUMMON', icon: '', label: `Raise Risen Ghoul (${stats(ctx, 2, 3)} Deathtouch)` };
      if (turn % 3 === 2) return { type: 'SPECIAL', icon: '', label: 'Soul Blight (3 Dmg + 1 Poison)', value: 3 };
      return { type: 'SUMMON', icon: '', label: `Summon Bone Wraith (${stats(ctx, 3, 2)}) & +3 Shield` };
    },
    act: (ctx) => {
      if (ctx.turn % 3 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('ghoul', 'Risen Ghoul', 2, 3, ['DEATHTOUCH'], 'ancient_lich'), 'enemy');
        ctx.log('Crypt Necromancer raised a Deathtouch Risen Ghoul!');
      } else if (ctx.turn % 3 === 2) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 3);
        ctx.inflictPoison('player', 1);
        ctx.log('Crypt Necromancer cast Soul Blight: 3 damage and +1 Poison!');
      } else {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('wraith', 'Bone Wraith', 3, 2, [], 'void_chronomancer'), 'enemy');
        ctx.addShieldToHero('enemy', 3);
        ctx.log('Crypt Necromancer summoned a Bone Wraith and gained +3 Shield.');
      }
    }
  },
  {
    name: 'Pyromancer Conclave',
    title: 'Cinder Zealot',
    avatarEmoji: '',
    avatarUrl: '/art/cinder_archmage.png',
    maxHp: 19,
    goldReward: 26,
    deck: [],
    getIntent: (ctx, turn) => {
      if (turn % 3 === 1) return { type: 'SUMMON', icon: '', label: `Summon Cinder Elemental (${stats(ctx, 3, 2)} Haste)` };
      if (turn % 3 === 2) return { type: 'SPECIAL', icon: '', label: 'Searing Flame (3 Dmg + 2 Burn)', value: 3 };
      return { type: 'DEFEND', icon: '', label: `Obsidian Wall (${stats(ctx, 0, 5, true)} Taunt + 4 Shield)`, value: 4 };
    },
    act: (ctx) => {
      if (ctx.turn % 3 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('cinder_elem', 'Cinder Elemental', 3, 2, ['HASTE'], 'ash_elemental'), 'enemy');
        ctx.log('Pyromancer Conclave unleashed a Hasty Cinder Elemental!');
      } else if (ctx.turn % 3 === 2) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 3);
        ctx.inflictBurn('player', 2);
        ctx.log('Pyromancer Conclave cast Searing Flame: 3 damage + 2 Burn!');
      } else {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('obs_wall', 'Obsidian Barrier', 0, 5, ['TAUNT', 'DEFENDER'], 'obsidian_golem'), 'enemy');
        ctx.addShieldToHero('enemy', 4);
        ctx.log('Pyromancer raised an Obsidian Barrier (Taunt) and +4 Shield!');
      }
    }
  },
  {
    name: 'Deepwood Venomkeeper',
    title: 'Thorn Druid',
    avatarEmoji: '',
    avatarUrl: '/art/plague_alchemist.png',
    maxHp: 20,
    goldReward: 26,
    deck: [],
    getIntent: (ctx, turn) => {
      if (turn % 3 === 1) return { type: 'SUMMON', icon: '', label: `Summon Venomfang Basilisk (${stats(ctx, 2, 3)} Deathtouch)` };
      if (turn % 3 === 2) return { type: 'SPECIAL', icon: '', label: 'Spore Toxin (2 Dmg + 2 Poison)', value: 2 };
      return { type: 'DEFEND', icon: '', label: 'Living Bark (+5 Shield + 3 Heal)', value: 5 };
    },
    act: (ctx) => {
      if (ctx.turn % 3 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('basilisk', 'Venomfang Basilisk', 2, 3, ['DEATHTOUCH'], 'plague_viper'), 'enemy');
        ctx.log('Deepwood Venomkeeper unleashed a Venomfang Basilisk!');
      } else if (ctx.turn % 3 === 2) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 2);
        ctx.inflictPoison('player', 2);
        ctx.log('Deepwood Venomkeeper cast Spore Toxin: 2 dmg + 2 Poison!');
      } else {
        sound.playArtifact();
        ctx.addShieldToHero('enemy', 5);
        ctx.healHero('enemy', 3);
        ctx.log('Deepwood Venomkeeper mended +3 HP and gained +5 Shield.');
      }
    }
  },
  {
    name: 'Clockwork Enforcer',
    title: 'Arcane Construct',
    avatarEmoji: '',
    avatarUrl: '/art/brass_automaton.png',
    maxHp: 22,
    goldReward: 28,
    deck: [],
    getIntent: (ctx, turn) => {
      if (turn % 2 === 1) return { type: 'SUMMON', icon: '', label: `Deploy Rune Sentinel (${stats(ctx, 2, 5)} Taunt)` };
      return { type: 'ATTACK', icon: '', label: 'Piston Slam (5 Dmg + 4 Shield)', value: 5 };
    },
    act: (ctx) => {
      if (ctx.turn % 2 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('sentinel', 'Rune Sentinel', 2, 5, ['TAUNT'], 'iron_shieldbearer'), 'enemy');
        ctx.log('Clockwork Enforcer deployed a Rune Sentinel (Taunt)!');
      } else {
        sound.playAttack();
        ctx.dealDamageToHero('player', 5);
        ctx.addShieldToHero('enemy', 4);
        ctx.log('Clockwork Enforcer landed Piston Slam for 5 damage and gained +4 Shield!');
      }
    }
  },
  {
    name: 'Oathbound Dreadknight',
    title: 'Shadow Paladin',
    avatarEmoji: '',
    avatarUrl: '/art/abyssal_dreadknight.png',
    maxHp: 22,
    goldReward: 30,
    deck: [],
    getIntent: (ctx, turn) => {
      if (turn % 2 === 1) return { type: 'SUMMON', icon: '', label: `Summon Shadow Assassin (${stats(ctx, 3, 2)} Haste, Deathtouch)` };
      return { type: 'SPECIAL', icon: '', label: 'Cursed Blade (4 Dmg + 1 Burn + 2 Heal)', value: 4 };
    },
    act: (ctx) => {
      if (ctx.turn % 2 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('assassin', 'Shadow Assassin', 3, 2, ['HASTE', 'DEATHTOUCH'], 'shadow_assassin'), 'enemy');
        ctx.log('Oathbound Dreadknight called a Shadow Assassin into play!');
      } else {
        sound.playAttack();
        ctx.dealDamageToHero('player', 4);
        ctx.inflictBurn('player', 1);
        ctx.healHero('enemy', 2);
        ctx.log('Oathbound Dreadknight struck with Cursed Blade: 4 dmg, +1 Burn & healed 2 HP!');
      }
    }
  },
  {
    name: 'Goblin Raid Party',
    title: 'Ragtag Swarm',
    avatarEmoji: '',
    avatarUrl: '/art/goblin_berserker.png',
    maxHp: 17,
    goldReward: 24,
    deck: [],
    getIntent: (ctx, turn) => turn % 3 === 0
      ? { type: 'ATTACK', icon: '', label: 'War Drums: swarm gains +1 Power, 2 damage', value: 2 }
      : { type: 'SUMMON', icon: '', label: `Call two Goblin Runts (${stats(ctx, 1, 1)})` },
    act: (ctx) => {
      if (ctx.turn % 3 === 0) {
        sound.playAttack();
        ctx.enemyBoard.forEach(c => { c.power += 1; });
        ctx.dealDamageToHero('player', 2);
        ctx.log('The war drums whip the goblins into a fury!');
      } else {
        ctx.summonCreature(makeEnemyCard('runt', 'Goblin Runt', 1, 1, [], 'goblin_scout'), 'enemy');
        ctx.summonCreature(makeEnemyCard('runt', 'Goblin Runt', 1, 1, [], 'goblin_scout'), 'enemy');
        ctx.log('More goblins pour out of the dark!');
      }
    }
  },
  {
    name: 'Stormcaller',
    title: 'Tempest Adept',
    avatarEmoji: '',
    avatarUrl: '/art/storm_elemental.png',
    maxHp: 21,
    goldReward: 28,
    deck: [],
    // Telegraphs a huge strike: block it or end the fight first
    getIntent: (ctx, turn) => {
      if (turn % 3 === 0) return { type: 'ATTACK', icon: '', label: 'THUNDERCLAP: 11 damage. Raise your Shields!', value: 11 };
      if (turn % 3 === 1) return { type: 'SUMMON', icon: '', label: `Summon a Gale Spirit (${stats(ctx, 2, 3)} Flying)` };
      return { type: 'DEFEND', icon: '', label: 'Gathering the storm (+5 Shield)', value: 5 };
    },
    act: (ctx) => {
      if (ctx.turn % 3 === 0) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 11);
        ctx.log('THUNDERCLAP!');
      } else if (ctx.turn % 3 === 1) {
        ctx.summonCreature(makeEnemyCard('gale', 'Gale Spirit', 2, 3, ['FLYING'], 'wind_drake'), 'enemy');
        ctx.log('A Gale Spirit answers the Stormcaller.');
      } else {
        ctx.addShieldToHero('enemy', 5);
        ctx.log('The sky darkens...');
      }
    }
  },
  {
    name: 'Blood Countess',
    title: 'Crimson Noble',
    avatarEmoji: '',
    avatarUrl: '/art/vampire_nighthawk.png',
    maxHp: 22,
    goldReward: 30,
    deck: [],
    getIntent: (ctx, turn) => turn % 2 === 1
      ? { type: 'SUMMON', icon: '', label: `Call a Thrall (${stats(ctx, 2, 3)} Lifelink)` }
      : { type: 'SPECIAL', icon: '', label: 'Sanguine Kiss: 4 damage, heals 4', value: 4 },
    act: (ctx) => {
      if (ctx.turn % 2 === 1) {
        ctx.summonCreature(makeEnemyCard('thrall', 'Crimson Thrall', 2, 3, ['LIFELINK'], 'vampire_nighthawk'), 'enemy');
        ctx.log('The Countess beckons a thrall.');
      } else {
        sound.playSpell();
        ctx.dealDamageToHero('player', 4);
        ctx.healHero('enemy', 4);
        ctx.log('Sanguine Kiss drains your life.');
      }
    }
  }
];

// ==========================================
// 3. CHALLENGING TACTICAL ELITE ENCOUNTERS
// ==========================================
export const ELITE_ENCOUNTERS: BossConfig[] = [
  {
    name: 'Vex',
    title: 'Plague Alchemist',
    avatarEmoji: '',
    avatarUrl: '/art/plague_alchemist.png',
    maxHp: 38,
    goldReward: 60,
    deck: [],
    getIntent: (ctx, turn) => {
      if (turn % 3 === 1) return { type: 'SUMMON', icon: '', label: `Unleash Caustic Slime (${stats(ctx, 2, 6)} Taunt) & Viper` };
      if (turn % 3 === 2) return { type: 'SPECIAL', icon: '', label: 'Virulent Miasma (3 Dmg + 2 Poison + 3 Heal)', value: 3 };
      return { type: 'DEFEND', icon: '', label: 'Alchemical Haze (+7 Shield & +1/+1 Allies)', value: 7 };
    },
    act: (ctx) => {
      if (ctx.turn % 3 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('slime', 'Caustic Slime', 2, 6, ['TAUNT'], 'venom_hydra'), 'enemy');
        ctx.summonCreature(makeEnemyCard('viper', 'Plague Viper', 2, 2, ['DEATHTOUCH'], 'plague_viper'), 'enemy');
        ctx.log('Plague Alchemist Vex brewed a Caustic Slime and Plague Viper!');
      } else if (ctx.turn % 3 === 2) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 3);
        ctx.inflictPoison('player', 2);
        ctx.healHero('enemy', 3);
        ctx.log('Vex shattered a Miasma Flask: 3 dmg, +2 Poison & +3 Heal!');
      } else {
        sound.playArtifact();
        ctx.addShieldToHero('enemy', 7);
        ctx.enemyBoard.forEach(c => { c.power += 1; c.currentToughness += 1; c.maxToughness += 1; });
        ctx.log('Vex raised +7 Shield and empowered beasts with mutagenic fumes (+1/+1)!');
      }
    }
  },
  {
    name: 'Ignis',
    title: 'Pyre Warlock',
    avatarEmoji: '',
    avatarUrl: '/art/cinder_archmage.png',
    maxHp: 40,
    goldReward: 62,
    deck: [],
    getIntent: (ctx, turn) => {
      if (turn % 3 === 1) return { type: 'SUMMON', icon: '', label: `Call Ember Drake (${stats(ctx, 4, 3)} Flying) & Ash Elemental` };
      if (turn % 3 === 2) return { type: 'SPECIAL', icon: '', label: 'Inferno Conflagration (5 Dmg + 2 Burn)', value: 5 };
      return { type: 'DEFEND', icon: '', label: 'Flame Aegis (+9 Shield + 1 Burn)', value: 9 };
    },
    act: (ctx) => {
      if (ctx.turn % 3 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('drake', 'Ember Drake', 4, 3, ['FLYING'], 'ember_drake'), 'enemy');
        ctx.summonCreature(makeEnemyCard('ash', 'Ash Elemental', 3, 2, ['HASTE'], 'ash_elemental'), 'enemy');
        ctx.log('Ignis, Pyre Warlock summoned an Ember Drake and Ash Elemental!');
      } else if (ctx.turn % 3 === 2) {
        sound.playSpell();
        ctx.dealDamageToHero('player', 5);
        ctx.inflictBurn('player', 2);
        ctx.log('Ignis hurled Inferno Conflagration: 5 damage + 2 Burn!');
      } else {
        sound.playArtifact();
        ctx.addShieldToHero('enemy', 9);
        ctx.inflictBurn('player', 1);
        ctx.log('Ignis wreathed himself in +9 Flame Shield (+1 Burn)!');
      }
    }
  },
  {
    name: 'Veyra',
    title: 'Void Chronomancer',
    avatarEmoji: '',
    avatarUrl: '/art/void_chronomancer.png',
    maxHp: 38,
    goldReward: 65,
    deck: [],
    getIntent: (ctx, turn) => {
      if (turn % 2 === 1) return { type: 'SUMMON', icon: '', label: `Deploy Mirror Construct (${stats(ctx, 2, 6)} Taunt) & Temporal Freeze` };
      return { type: 'SPECIAL', icon: '', label: 'Astral Rift (5 Dmg + Summon Void Stalker)', value: 5 };
    },
    act: (ctx) => {
      if (ctx.turn % 2 === 1) {
        sound.playSummon();
        ctx.summonCreature(makeEnemyCard('mirror', 'Mirror Construct', 2, 6, ['TAUNT'], 'aegis_reactor'), 'enemy');
        const active = ctx.playerBoard.filter(c => !c.isFrozen);
        if (active.length > 0) {
          const target = active[Math.floor(Math.random() * active.length)];
          target.isFrozen = true;
          target.canAttack = false;
          target.isTapped = true;
          ctx.log(`Veyra summoned Mirror Construct and froze [${target.name}] in time!`);
        } else {
          ctx.addShieldToHero('enemy', 5);
          ctx.log('Veyra summoned Mirror Construct and gained +5 Shield.');
        }
      } else {
        sound.playSpell();
        ctx.dealDamageToHero('player', 5);
        ctx.summonCreature(makeEnemyCard('stalker', 'Void Stalker', 4, 2, ['HASTE'], 'void_stalker'), 'enemy');
        ctx.log('Veyra tore open an Astral Rift: 5 damage & Hasty Void Stalker!');
      }
    }
  },
  {
    name: 'Gorm',
    title: 'Iron Juggernaut',
    avatarEmoji: '',
    avatarUrl: '/art/obsidian_golem.png',
    maxHp: 44,
    goldReward: 68,
    deck: [],
    getIntent: (_ctx, turn) => {
      if (turn % 3 === 1) return { type: 'DEFEND', icon: '', label: 'Fortify (+10 Shield, Guard Golem)', value: 10 };
      if (turn % 3 === 2) return { type: 'ATTACK', icon: '', label: 'Wind-up punch (6 damage)', value: 6 };
      return { type: 'ATTACK', icon: '', label: 'EARTHSHATTER: 13 damage!', value: 13 };
    },
    act: (ctx) => {
      if (ctx.turn % 3 === 1) {
        ctx.addShieldToHero('enemy', 10);
        ctx.summonCreature(makeEnemyCard('golem', 'Scrap Golem', 2, 5, ['TAUNT'], 'obsidian_golem'), 'enemy');
        ctx.log('Gorm fortifies.');
      } else {
        sound.playAttack();
        ctx.dealDamageToHero('player', ctx.turn % 3 === 2 ? 6 : 13);
        ctx.log('Gorm strikes the earth!');
      }
    }
  }
];

const recent: string[] = [];

export function getEncounterForNode(type: 'BATTLE' | 'ELITE' | 'BOSS', floorIndex: number, name?: string): BossConfig {
  if (type === 'BOSS') {
    const bossFloor = Math.min(floorIndex, FLOOR_BOSSES.length - 1);
    const boss = FLOOR_BOSSES[bossFloor];
    const hpBonus = 6 + bossFloor * 6;
    return {
      ...boss,
      maxHp: boss.maxHp + hpBonus
    };
  }
  const roster = type === 'ELITE' ? ELITE_ENCOUNTERS : MINION_SKIRMISHES;
  // A resumed fight asks for its enemy by name
  let base = roster.find(e => e.name === name);
  if (!base) {
    const choices = roster.filter(e => !recent.includes(e.name));
    base = choices[Math.floor(Math.random() * choices.length)];
    recent.push(base.name);
    if (recent.length > 3) recent.shift();
  }

  // Scale non-boss encounters across higher Sanctums so late battles remain tactical & crisp
  const hpBonus = type === 'ELITE' ? floorIndex * 10 : floorIndex * 6;
  const goldBonus = floorIndex * 6;
  return {
    ...base,
    maxHp: base.maxHp + hpBonus,
    goldReward: base.goldReward + goldBonus
  };
}
