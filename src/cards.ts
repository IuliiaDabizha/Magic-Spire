import { Card, GameContext } from './types';
import { sound } from './sound';

let cardIdCounter = 0;

export function generateCardId(baseKey: string): string {
  cardIdCounter += 1;
  return `${baseKey}_${cardIdCounter}_${Date.now()}`;
}

export const CARD_DATABASE: Record<string, Omit<Card, 'id'>> = {
  // ==========================================
  // CREATURES (Common to Mythic)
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
    description: 'Haste (Can attack immediately on the turn it is summoned).'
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
    description: 'A nimble elven vanguard with resilient defense.'
  },
  silvercoat_knight: {
    name: 'Silvercoat Knight',
    manaCost: 2,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 35,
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
    rarity: 'COMMON',
    price: 35,
    subType: 'Soldier',
    power: 1,
    toughness: 4,
    keywords: ['TAUNT'],
    artEmoji: '🛡️',
    description: 'Taunt (Enemies must attack this creature before your hero).'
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
    description: 'Haste. Rushes recklessly into enemy ranks.'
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
    description: 'Deathtouch (Any damage dealt by this creature destroys the target).'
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
    description: 'Flying (Can bypass grounded enemy blockers to strike hero directly).'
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
    description: 'Flying. Soars over the frontline to strike with precision.'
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
    description: 'Flying, Deathtouch, Lifelink (Damage heals your hero).'
  },
  shadow_assassin: {
    name: 'Shadow Assassin',
    manaCost: 3,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 85,
    subType: 'Rogue',
    power: 4,
    toughness: 1,
    keywords: ['HASTE', 'DEATHTOUCH'],
    artEmoji: '🗡️',
    description: 'Haste, Deathtouch. Lethal strike from the darkness.'
  },
  goblin_warchief: {
    name: 'Goblin Warchief',
    manaCost: 3,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 65,
    subType: 'Goblin Leader',
    power: 2,
    toughness: 3,
    keywords: ['HASTE'],
    artEmoji: '🚩',
    description: 'Haste. Inspires aggressive vanguard raids.'
  },
  royal_paladin: {
    name: 'Royal Paladin',
    manaCost: 4,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 70,
    subType: 'Knight',
    power: 3,
    toughness: 5,
    keywords: ['TAUNT', 'LIFELINK'],
    artEmoji: '⚜️',
    description: 'Taunt, Lifelink. Stalwart guardian blessed with healing light.'
  },
  treant_protector: {
    name: 'Treant Ancient',
    manaCost: 4,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 70,
    subType: 'Treefolk',
    power: 2,
    toughness: 7,
    keywords: ['TAUNT'],
    artEmoji: '🌲',
    description: 'Taunt. Massive bark armor that withstands prolonged sieges.'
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
    description: 'A pure torrent of elemental force.'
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
    keywords: ['FLYING', 'TAUNT'],
    artEmoji: '👼',
    description: 'Flying, Taunt. Vigilant celestial defender.'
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
    description: 'Massive prehistoric apex predator that crushes the battlefield.'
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
    description: 'Flying, Haste. Rains cataclysmic fire upon arrival.'
  },
  frost_titan: {
    name: 'Frost Titan',
    manaCost: 6,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 120,
    subType: 'Giant',
    power: 6,
    toughness: 6,
    keywords: ['TAUNT'],
    artEmoji: '❄️',
    description: 'Taunt. Enormous glacial colossus that locks down enemy offense.'
  },
  archangel_of_dawn: {
    name: 'Archangel of Dawn',
    manaCost: 7,
    type: 'CREATURE',
    rarity: 'MYTHIC',
    price: 180,
    subType: 'Angel Legend',
    power: 5,
    toughness: 7,
    keywords: ['FLYING', 'TAUNT', 'LIFELINK'],
    artEmoji: '✨',
    description: 'Flying, Taunt, Lifelink. Majestic sovereign of dawn and restoration.'
  },
  doomsday_colossus: {
    name: 'Doomsday Colossus',
    manaCost: 8,
    type: 'CREATURE',
    rarity: 'MYTHIC',
    price: 200,
    subType: 'Golem Titan',
    power: 8,
    toughness: 8,
    keywords: ['TAUNT'],
    artEmoji: '🗿',
    description: 'Taunt. Ancient monolith of pure unyielding destruction.'
  },

  // ==========================================
  // SPELLS (Damage, Removal, Buffs, Card Draw)
  // ==========================================
  lightning_bolt: {
    name: 'Lightning Bolt',
    manaCost: 1,
    type: 'SPELL',
    rarity: 'COMMON',
    price: 30,
    subType: 'Instant',
    artEmoji: '⚡',
    description: 'Deal 3 damage to any enemy creature or the enemy Hero.',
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
    description: 'Give target friendly creature +3/+3.',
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
        ctx.log('🌿 Giant Growth blessed your Hero for 3 HP!');
      }
    }
  },
  healing_spring: {
    name: 'Healing Spring',
    manaCost: 1,
    type: 'SPELL',
    rarity: 'COMMON',
    price: 30,
    subType: 'Sorcery',
    artEmoji: '💧',
    description: 'Restore 7 HP to your Hero.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playHeal();
      ctx.healHero('player', 7);
      ctx.log('💧 Healing Spring bathed your Hero in vitality (+7 HP)!');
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
          ctx.log(`☠️ Doom Blade struck ${targetCreature.name} down into the void!`);
          ctx.destroyCreature(targetId);
        }
      }
    }
  },
  ancestral_knowledge: {
    name: 'Ancestral Recall',
    manaCost: 2,
    type: 'SPELL',
    rarity: 'RARE',
    price: 80,
    subType: 'Instant',
    artEmoji: '📜',
    description: 'Draw 3 cards from your spellbook.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.drawCard('player', 3);
      ctx.log('📜 Ancestral Recall channeled 3 cards into your hand!');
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
    description: 'Deal 6 damage to any enemy creature or the enemy Hero.',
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
  chain_lightning: {
    name: 'Chain Lightning',
    manaCost: 3,
    type: 'SPELL',
    rarity: 'RARE',
    price: 90,
    subType: 'Sorcery',
    artEmoji: '🌩️',
    description: 'Deal 3 damage to enemy Hero AND 2 damage to all enemy creatures.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.dealDamageToHero('enemy', 3);
      const victims = [...ctx.enemyBoard];
      victims.forEach(c => {
        c.currentToughness -= 2;
        if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
      });
      ctx.log('🌩️ Chain Lightning forked across all enemy forces!');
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
    description: 'Deal 4 damage to all enemy creatures.',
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
    manaCost: 5,
    type: 'SPELL',
    rarity: 'MYTHIC',
    price: 150,
    subType: 'Sorcery',
    artEmoji: '☄️',
    description: 'Deal 9 direct damage to the enemy Hero.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.dealDamageToHero('enemy', 9);
      ctx.log('☄️ Cataclysmic Meteor slammed into the enemy Hero for 9 damage!');
    }
  },

  // ==========================================
  // ARTIFACTS (Permanent Relics with ongoing passives)
  // ==========================================
  war_horn: {
    name: 'War Horn',
    manaCost: 2,
    type: 'ARTIFACT',
    rarity: 'UNCOMMON',
    price: 70,
    subType: 'Relic',
    artEmoji: '📯',
    description: 'Artifact: All your creatures enter battle with +1 Power.',
    passiveEffectId: 'WAR_HORN',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playArtifact();
      ctx.playerBoard.forEach(c => c.power += 1);
      ctx.log('📯 War Horn echoes! Friendly creatures rally with +1 Power.');
    }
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
  mirror_shield: {
    name: 'Mirror Shield',
    manaCost: 2,
    type: 'ARTIFACT',
    rarity: 'UNCOMMON',
    price: 65,
    subType: 'Shield',
    artEmoji: '🪞',
    description: 'Artifact: Gain 6 Shield at the start of each combat.',
    passiveEffectId: 'MIRROR_SHIELD'
  },
  tome_of_secrets: {
    name: 'Tome of Secrets',
    manaCost: 3,
    type: 'ARTIFACT',
    rarity: 'MYTHIC',
    price: 130,
    subType: 'Book',
    artEmoji: '📖',
    description: 'Artifact: Draw 1 extra card at the start of every turn.',
    passiveEffectId: 'TOME_SECRETS',
    onTurnStart: (ctx: GameContext) => {
      ctx.drawCard('player', 1);
      ctx.log('📖 Tome of Secrets reveals an additional card!');
    }
  },
  spiked_barricade: {
    name: 'Spiked Barricade',
    manaCost: 2,
    type: 'ARTIFACT',
    rarity: 'UNCOMMON',
    price: 60,
    subType: 'Fortification',
    artEmoji: '🚧',
    description: 'Artifact: Whenever an enemy creature attacks your Hero, it takes 2 damage.',
    passiveEffectId: 'SPIKED_BARRICADE'
  },

  // ==========================================
  // ENCHANTMENTS (Global Auras & World Rules)
  // ==========================================
  glorious_anthem: {
    name: 'Glorious Anthem',
    manaCost: 3,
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
  },
  underworld_dreams: {
    name: 'Underworld Dreams',
    manaCost: 2,
    type: 'ENCHANTMENT',
    rarity: 'RARE',
    price: 90,
    subType: 'Curse',
    artEmoji: '🔮',
    description: 'Enchantment: At the start of enemy turn, deal 2 damage to enemy Hero.',
    passiveEffectId: 'UNDERWORLD_DREAMS',
    onTurnStart: (ctx: GameContext) => {
      ctx.dealDamageToHero('enemy', 2);
      ctx.log('🔮 Underworld Dreams curses the enemy Hero for 2 damage!');
    }
  },
  sanctuary: {
    name: 'Aegis Sanctuary',
    manaCost: 3,
    type: 'ENCHANTMENT',
    rarity: 'RARE',
    price: 95,
    subType: 'Holy Domain',
    artEmoji: '🏛️',
    description: 'Enchantment: Reduce all damage taken by your Hero by 1 (minimum 1).',
    passiveEffectId: 'SANCTUARY'
  },
  mana_flare: {
    name: 'Mana Flare',
    manaCost: 2,
    type: 'ENCHANTMENT',
    rarity: 'UNCOMMON',
    price: 60,
    subType: 'Leyline',
    artEmoji: '🔆',
    description: 'Enchantment: Max mana grows by +2 each turn instead of +1.',
    passiveEffectId: 'MANA_FLARE'
  },

  // ==========================================
  // POTIONS & TACTICS (0-1 Mana Consumables)
  // ==========================================
  healing_draught: {
    name: 'Elixir of Vitality',
    manaCost: 0,
    type: 'POTION',
    rarity: 'COMMON',
    price: 25,
    subType: 'Potion',
    artEmoji: '🧪',
    description: 'Tactical: Restore 6 HP immediately.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playHeal();
      ctx.healHero('player', 6);
      ctx.log('🧪 Quaffed Elixir of Vitality (+6 HP)!');
    }
  },
  aether_surge: {
    name: 'Aether Flask',
    manaCost: 0,
    type: 'POTION',
    rarity: 'COMMON',
    price: 25,
    subType: 'Flask',
    artEmoji: '🏺',
    description: 'Tactical: Gain +2 Mana immediately for this turn.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playArtifact();
      ctx.playerHero.mana += 2;
      ctx.log('🏺 Shattered Aether Flask: Gained +2 Mana!');
    }
  },
  philosophers_gold: {
    name: "Alchemist's Pouch",
    manaCost: 0,
    type: 'POTION',
    rarity: 'UNCOMMON',
    price: 35,
    subType: 'Treasure',
    artEmoji: '💰',
    description: 'Tactical: Transmute into 40 Gold Coins instantly.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playCoin();
      ctx.playerHero.gold += 40;
      ctx.log('💰 Opened Alchemist’s Pouch (+40 Gold Coins)!');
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
    id: generateCardId(key)
  };
}

export function getAllCardsList(): Card[] {
  return Object.keys(CARD_DATABASE).map(key => instantiateCard(key));
}

export function createStarterDeck(): Card[] {
  return [
    instantiateCard('goblin_scout'),
    instantiateCard('goblin_scout'),
    instantiateCard('elven_archer'),
    instantiateCard('elven_archer'),
    instantiateCard('silvercoat_knight'),
    instantiateCard('iron_shieldbearer'),
    instantiateCard('lightning_bolt'),
    instantiateCard('lightning_bolt'),
    instantiateCard('giant_growth'),
    instantiateCard('healing_spring'),
    instantiateCard('healing_draught'),
    instantiateCard('war_horn')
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

  // Ensure variety across card types in the shop
  const typesNeeded: Card['type'][] = ['CREATURE', 'SPELL', 'ARTIFACT', 'ENCHANTMENT'];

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

  // Fill remaining slots
  while (picked.length < count && usedKeys.size < allKeys.length) {
    const randomKey = allKeys[Math.floor(Math.random() * allKeys.length)];
    if (!usedKeys.has(randomKey)) {
      usedKeys.add(randomKey);
      picked.push(instantiateCard(randomKey));
    }
  }

  return picked;
}
