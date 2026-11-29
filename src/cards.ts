import { Card, GameContext } from './types';
import { sound } from './sound';

let cardIdCounter = 0;

export function generateCardId(baseKey: string): string {
  cardIdCounter += 1;
  return `${baseKey}_${cardIdCounter}_${Date.now()}`;
}

export const CARD_DATABASE: Record<string, Omit<Card, 'id'>> = {
  // ==========================================
  // MANA RAMP & EXPANSION CARDS (Get More Mana!)
  // ==========================================
  mana_crystal: {
    name: 'Mana Crystal',
    manaCost: 0,
    type: 'POTION',
    rarity: 'COMMON',
    price: 20,
    subType: 'Gem',
    artEmoji: '💎',
    description: 'Channel Aether: Gain +1 Mana immediately and draw 1 card.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playArtifact();
      ctx.addManaToHero('player', 1);
      ctx.drawCard('player', 1);
      ctx.log('💎 Shattered Mana Crystal: Gained +1 Mana and drew 1 card!');
    }
  },
  aether_surge: {
    name: 'Aether Surge',
    manaCost: 0,
    type: 'SPELL',
    rarity: 'UNCOMMON',
    price: 35,
    subType: 'Instant',
    artEmoji: '⚡',
    description: 'Surge of power: Gain +2 Mana immediately for this turn.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playArtifact();
      ctx.addManaToHero('player', 2);
      ctx.log('⚡ Aether Surge! Gained +2 Mana this turn.');
    }
  },
  arcane_growth: {
    name: 'Arcane Leyline',
    manaCost: 1,
    type: 'SPELL',
    rarity: 'RARE',
    price: 65,
    subType: 'Sorcery',
    artEmoji: '🌀',
    description: 'Permanently increase your Max Mana capacity by +1 for the rest of battle!',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.playerHero.maxMana = Math.min(12, ctx.playerHero.maxMana + 1);
      ctx.playerHero.mana = Math.min(ctx.playerHero.maxMana, ctx.playerHero.mana + 1);
      ctx.log('🌀 Arcane Leyline expanded your permanent Mana capacity by +1 Max Mana!');
    }
  },

  // ==========================================
  // SHIELD & DEFENDER CARDS (Can't Attack, Protects Hero)
  // ==========================================
  iron_shield_spell: {
    name: 'Iron Shield',
    manaCost: 1,
    type: 'SPELL',
    rarity: 'COMMON',
    price: 25,
    subType: 'Shield',
    artEmoji: '🛡️',
    description: 'Raise Shield: Gain 6 Shield block to absorb incoming enemy damage.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playArtifact();
      ctx.addShieldToHero('player', 6);
      ctx.log('🛡️ Raised an Iron Shield (+6 Shield Block)!');
    }
  },
  tower_aegis_spell: {
    name: 'Tower Aegis',
    manaCost: 2,
    type: 'SPELL',
    rarity: 'UNCOMMON',
    price: 45,
    subType: 'Shield',
    artEmoji: '🏰',
    description: 'Fortify Defense: Gain 12 Shield block to protect your Hero from attacks.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playArtifact();
      ctx.addShieldToHero('player', 12);
      ctx.log('🏰 Raised a Tower Aegis barrier (+12 Shield Block)!');
    }
  },
  iron_shieldbearer: {
    name: 'Iron Shieldbearer',
    manaCost: 2,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 35,
    subType: 'Shield Guard',
    power: 0,
    toughness: 5,
    keywords: ['DEFENDER', 'SHIELD', 'TAUNT'],
    artEmoji: '🛡️',
    description: 'Shield Defender (Cannot attack). Guards the Hero; enemies must destroy this shield first.'
  },
  stone_bulwark: {
    name: 'Stone Bulwark',
    manaCost: 3,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 55,
    subType: 'Wall',
    power: 0,
    toughness: 8,
    keywords: ['DEFENDER', 'SHIELD', 'TAUNT'],
    artEmoji: '🧱',
    description: 'Shield Wall (Cannot attack). High toughness barricade guarding your Hero.'
  },
  treant_ancient: {
    name: 'Ancient Treant Wall',
    manaCost: 4,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 70,
    subType: 'Treefolk Wall',
    power: 0,
    toughness: 10,
    keywords: ['DEFENDER', 'SHIELD', 'TAUNT'],
    artEmoji: '🌲',
    description: 'Shield Wall (Cannot attack). Enormous living fortress of bark and roots.'
  },
  holy_barrier_spell: {
    name: 'Divine Barrier',
    manaCost: 3,
    type: 'SPELL',
    rarity: 'RARE',
    price: 75,
    subType: 'Shield',
    artEmoji: '✨',
    description: 'Sanctified Shield: Gain 16 Shield block and heal 4 HP.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.addShieldToHero('player', 16);
      ctx.healHero('player', 4);
      ctx.log('✨ Divine Barrier enveloped your Hero in 16 Shield and restored 4 HP!');
    }
  },

  // ==========================================
  // CREATURES (Offensive, Aerial, Deadly) - Varied Mana Costs
  // ==========================================
  goblin_scout: {
    name: 'Goblin Scout',
    manaCost: 1,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 25,
    subType: 'Goblin',
    power: 1,
    toughness: 1,
    keywords: ['HASTE'],
    artEmoji: '👺',
    description: 'Haste (Can attack immediately on the turn summoned).'
  },
  elven_archer: {
    name: 'Elven Archer',
    manaCost: 1,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 25,
    subType: 'Elf Scout',
    power: 1,
    toughness: 2,
    keywords: [],
    artEmoji: '🧝',
    description: 'Nimble elven vanguard with solid frontline aim.'
  },
  silvercoat_knight: {
    name: 'Silvercoat Knight',
    manaCost: 2,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 35,
    subType: 'Knight',
    power: 2,
    toughness: 2,
    keywords: [],
    artEmoji: '⚔️',
    description: 'Disciplined swordsman ready for frontline combat.'
  },
  goblin_berserker: {
    name: 'Goblin Berserker',
    manaCost: 2,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 40,
    subType: 'Goblin',
    power: 3,
    toughness: 1,
    keywords: ['HASTE'],
    artEmoji: '🪓',
    description: 'Haste. Fierce, reckless vanguard attack.'
  },
  deadly_recluse: {
    name: 'Deadly Recluse',
    manaCost: 2,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 55,
    subType: 'Spider',
    power: 1,
    toughness: 2,
    keywords: ['DEATHTOUCH'],
    artEmoji: '🕷️',
    description: 'Deathtouch (Any combat damage dealt destroys the target minion).'
  },
  wind_drake: {
    name: 'Wind Drake',
    manaCost: 3,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 45,
    subType: 'Drake',
    power: 2,
    toughness: 2,
    keywords: ['FLYING'],
    artEmoji: '🦅',
    description: 'Flying (Can fly over enemy blockers to attack enemy Hero directly).'
  },
  griffin_vanguard: {
    name: 'Griffin Vanguard',
    manaCost: 3,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 60,
    subType: 'Griffin',
    power: 3,
    toughness: 3,
    keywords: ['FLYING'],
    artEmoji: '🦅',
    description: 'Flying. Swift aerial talon strikes.'
  },
  vampire_nighthawk: {
    name: 'Vampire Nighthawk',
    manaCost: 3,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 90,
    subType: 'Vampire',
    power: 2,
    toughness: 3,
    keywords: ['FLYING', 'DEATHTOUCH', 'LIFELINK'],
    artEmoji: '🦇',
    description: 'Flying, Deathtouch, Lifelink (Damage dealt heals your Hero).'
  },
  royal_paladin: {
    name: 'Royal Paladin',
    manaCost: 4,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 70,
    subType: 'Holy Knight',
    power: 3,
    toughness: 5,
    keywords: ['LIFELINK'],
    artEmoji: '⚜️',
    description: 'Lifelink. Blessed crusader who heals your Hero upon dealing damage.'
  },
  water_elemental: {
    name: 'Water Elemental',
    manaCost: 4,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 50,
    subType: 'Elemental',
    power: 4,
    toughness: 4,
    keywords: [],
    artEmoji: '🌊',
    description: 'Torrent of fluid elemental power.'
  },
  serra_angel: {
    name: 'Serra Angel',
    manaCost: 5,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 110,
    subType: 'Angel',
    power: 4,
    toughness: 4,
    keywords: ['FLYING'],
    artEmoji: '👼',
    description: 'Flying. Winged avatar of divine retribution.'
  },
  colossal_dreadmaw: {
    name: 'Colossal Dreadmaw',
    manaCost: 6,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 75,
    subType: 'Dinosaur',
    power: 6,
    toughness: 6,
    keywords: [],
    artEmoji: '🦖',
    description: 'Apex prehistoric behemoth that stamps out enemy ranks.'
  },
  shivan_hellkite: {
    name: 'Shivan Hellkite',
    manaCost: 6,
    type: 'CREATURE',
    rarity: 'MYTHIC',
    price: 160,
    subType: 'Dragon',
    power: 5,
    toughness: 5,
    keywords: ['FLYING', 'HASTE'],
    artEmoji: '🐉',
    description: 'Flying, Haste. Swoops in and breathes cataclysmic dragonfire!'
  },
  archangel_of_dawn: {
    name: 'Archangel of Dawn',
    manaCost: 7,
    type: 'CREATURE',
    rarity: 'MYTHIC',
    price: 180,
    subType: 'Angel Legend',
    power: 6,
    toughness: 7,
    keywords: ['FLYING', 'LIFELINK'],
    artEmoji: '✨',
    description: 'Flying, Lifelink. Majestic celestial paragon.'
  },
  doomsday_colossus: {
    name: 'Doomsday Colossus',
    manaCost: 8,
    type: 'CREATURE',
    rarity: 'MYTHIC',
    price: 200,
    subType: 'Titan',
    power: 8,
    toughness: 8,
    keywords: [],
    artEmoji: '🗿',
    description: 'Ancient monolithic construct of apocalyptic force.'
  },

  // ==========================================
  // DIRECT SPELLS - Varied Mana Costs
  // ==========================================
  lightning_bolt: {
    name: 'Lightning Bolt',
    manaCost: 1,
    type: 'SPELL',
    rarity: 'COMMON',
    price: 30,
    subType: 'Instant',
    artEmoji: '⚡',
    description: 'Deal 3 damage to any enemy minion or the enemy Hero.',
    spellTarget: 'ANY',
    onPlay: (targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      if (!targetId || targetId === 'enemy_hero') {
        ctx.dealDamageToHero('enemy', 3);
        ctx.log('⚡ Lightning Bolt struck the enemy Hero for 3 damage!');
      } else {
        const targetCreature = ctx.enemyBoard.find(c => c.instanceId === targetId);
        if (targetCreature) {
          targetCreature.currentToughness -= 3;
          ctx.log(`⚡ Lightning Bolt struck ${targetCreature.name} for 3 damage!`);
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
    rarity: 'COMMON',
    price: 30,
    subType: 'Instant',
    artEmoji: '🌿',
    description: 'Give a friendly creature +3/+3.',
    spellTarget: 'FRIENDLY_CREATURE',
    onPlay: (targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      const target = ctx.playerBoard.find(c => c.instanceId === targetId) || ctx.playerBoard[0];
      if (target) {
        target.power += 3;
        target.currentToughness += 3;
        target.maxToughness += 3;
        ctx.log(`🌿 Giant Growth surged through ${target.name} (+3/+3)!`);
      } else {
        ctx.healHero('player', 3);
        ctx.log('🌿 Giant Growth restored 3 HP to Hero!');
      }
    }
  },
  doom_blade: {
    name: 'Doom Blade',
    manaCost: 2,
    type: 'SPELL',
    rarity: 'UNCOMMON',
    price: 60,
    subType: 'Instant',
    artEmoji: '🗡️',
    description: 'Instantly destroy target enemy creature.',
    spellTarget: 'ENEMY_CREATURE',
    onPlay: (targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      if (targetId) {
        const targetCreature = ctx.enemyBoard.find(c => c.instanceId === targetId);
        if (targetCreature) {
          ctx.log(`☠️ Doom Blade destroyed ${targetCreature.name}!`);
          ctx.destroyCreature(targetId);
        }
      }
    }
  },
  fireball: {
    name: 'Fireball',
    manaCost: 3,
    type: 'SPELL',
    rarity: 'UNCOMMON',
    price: 65,
    subType: 'Sorcery',
    artEmoji: '🔥',
    description: 'Deal 6 damage to any target.',
    spellTarget: 'ANY',
    onPlay: (targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      if (!targetId || targetId === 'enemy_hero') {
        ctx.dealDamageToHero('enemy', 6);
        ctx.log('🔥 Fireball detonated on the enemy Hero for 6 damage!');
      } else {
        const targetCreature = ctx.enemyBoard.find(c => c.instanceId === targetId);
        if (targetCreature) {
          targetCreature.currentToughness -= 6;
          ctx.log(`🔥 Fireball blasted ${targetCreature.name} for 6 damage!`);
          if (targetCreature.currentToughness <= 0) {
            ctx.destroyCreature(targetId);
          }
        }
      }
    }
  },
  blizzard: {
    name: 'Blizzard',
    manaCost: 4,
    type: 'SPELL',
    rarity: 'RARE',
    price: 100,
    subType: 'Sorcery',
    artEmoji: '❄️',
    description: 'Deal 4 damage to ALL enemy minions.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      const victims = [...ctx.enemyBoard];
      victims.forEach(c => {
        c.currentToughness -= 4;
        if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
      });
      ctx.log('❄️ Blizzard froze and swept through all enemy minions for 4 damage!');
    }
  },
  wrath_of_god: {
    name: 'Wrath of the Spire',
    manaCost: 5,
    type: 'SPELL',
    rarity: 'MYTHIC',
    price: 140,
    subType: 'Sorcery',
    artEmoji: '🌋',
    description: 'Destroy ALL creatures on both battlefields.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      [...ctx.playerBoard].forEach(c => ctx.destroyCreature(c.instanceId));
      [...ctx.enemyBoard].forEach(c => ctx.destroyCreature(c.instanceId));
      ctx.log('🌋 Wrath of the Spire obliterated every creature on the board!');
    }
  },
  meteor_strike: {
    name: 'Meteor Strike',
    manaCost: 6,
    type: 'SPELL',
    rarity: 'MYTHIC',
    price: 150,
    subType: 'Sorcery',
    artEmoji: '☄️',
    description: 'Deal 10 direct damage to the enemy Hero.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.dealDamageToHero('enemy', 10);
      ctx.log('☄️ Cataclysmic Meteor slammed into the enemy Hero for 10 damage!');
    }
  },

  // ==========================================
  // ARTIFACTS & ENCHANTMENTS
  // ==========================================
  war_horn: {
    name: 'War Horn',
    manaCost: 2,
    type: 'ARTIFACT',
    rarity: 'UNCOMMON',
    price: 70,
    subType: 'Relic',
    artEmoji: '📯',
    description: 'Artifact: All attacking friendly creatures gain +1 Power.',
    passiveEffectId: 'WAR_HORN'
  },
  ring_of_regeneration: {
    name: 'Ring of Regeneration',
    manaCost: 2,
    type: 'ARTIFACT',
    rarity: 'RARE',
    price: 85,
    subType: 'Ring',
    artEmoji: '💍',
    description: 'Artifact: At the start of your turn, restore 2 HP to your Hero.',
    passiveEffectId: 'REGEN_RING',
    onTurnStart: (ctx: GameContext) => {
      ctx.healHero('player', 2);
      ctx.log('💍 Ring of Regeneration mends 2 HP.');
    }
  },
  mana_vault_relic: {
    name: 'Mana Vault Relic',
    manaCost: 3,
    type: 'ARTIFACT',
    rarity: 'RARE',
    price: 95,
    subType: 'Relic',
    artEmoji: '💎',
    description: 'Artifact: You gain +1 bonus Mana crystal every turn.',
    passiveEffectId: 'MANA_VAULT'
  },
  glorious_anthem: {
    name: 'Glorious Anthem',
    manaCost: 4,
    type: 'ENCHANTMENT',
    rarity: 'RARE',
    price: 100,
    subType: 'Aura',
    artEmoji: '🌟',
    description: 'Enchantment: Friendly creatures gain +1/+1 permanently.',
    passiveEffectId: 'GLORIOUS_ANTHEM',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.playerBoard.forEach(c => {
        c.power += 1;
        c.currentToughness += 1;
        c.maxToughness += 1;
      });
      ctx.log('🌟 Glorious Anthem radiates across your ranks (+1/+1)!');
    }
  }
};

export function instantiateCard(key: string): Card {
  const template = CARD_DATABASE[key];
  if (!template) {
    throw new Error(`Card key "${key}" not found in CARD_DATABASE`);
  }
  return {
    ...template,
    key,
    id: generateCardId(key)
  };
}

export function getAllCardsList(): Card[] {
  return Object.keys(CARD_DATABASE).map(key => instantiateCard(key));
}

export function createStarterDeck(): Card[] {
  return [
    instantiateCard('mana_crystal'),       // 0 mana: gain mana!
    instantiateCard('aether_surge'),       // 0 mana: gain +2 mana!
    instantiateCard('goblin_scout'),       // 1 mana
    instantiateCard('elven_archer'),       // 1 mana
    instantiateCard('iron_shield_spell'),  // 1 mana: +6 shield block!
    instantiateCard('lightning_bolt'),     // 1 mana
    instantiateCard('iron_shieldbearer'),  // 2 mana: shield defender (cannot attack, protects player)
    instantiateCard('silvercoat_knight'),  // 2 mana
    instantiateCard('tower_aegis_spell'),  // 2 mana: +12 shield block!
    instantiateCard('wind_drake'),         // 3 mana
    instantiateCard('fireball'),           // 3 mana
    instantiateCard('treant_ancient')      // 4 mana: high toughness shield wall
  ];
}

export function getRandomRewardCards(count: number = 3): Card[] {
  const allKeys = Object.keys(CARD_DATABASE);
  const picked: Card[] = [];
  const usedKeys = new Set<string>();

  while (picked.length < count && usedKeys.size < allKeys.length) {
    const randomKey = allKeys[Math.floor(Math.random() * allKeys.length)];
    if (!usedKeys.has(randomKey)) {
      usedKeys.add(randomKey);
      picked.push(instantiateCard(randomKey));
    }
  }

  return picked;
}

export function generateShopInventory(count: number = 4): Card[] {
  const allKeys = Object.keys(CARD_DATABASE);
  const picked: Card[] = [];
  const usedKeys = new Set<string>();

  // Ensure variety across types
  const typesNeeded: Card['type'][] = ['CREATURE', 'SPELL', 'ARTIFACT', 'POTION'];

  typesNeeded.forEach(type => {
    const matchingKeys = allKeys.filter(k => CARD_DATABASE[k].type === type);
    if (matchingKeys.length > 0) {
      const chosen = matchingKeys[Math.floor(Math.random() * matchingKeys.length)];
      if (!usedKeys.has(chosen)) {
        usedKeys.add(chosen);
        picked.push(instantiateCard(chosen));
      }
    }
  });

  while (picked.length < count && usedKeys.size < allKeys.length) {
    const randomKey = allKeys[Math.floor(Math.random() * allKeys.length)];
    if (!usedKeys.has(randomKey)) {
      usedKeys.add(randomKey);
      picked.push(instantiateCard(randomKey));
    }
  }

  return picked;
}
