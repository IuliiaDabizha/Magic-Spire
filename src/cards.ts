import { Keyword, CreatureInstance, Card, ColorIdentity, EnemyIntent, GameContext, Tribe } from './types';
import { sound } from './sound';
import { CARD_IMAGE_MAP } from './cardArt';
import { auth } from './auth';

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
    imageUrl: '/art/mana_crystal.png',
    description: 'Channel Aether: Gain +1 Mana immediately and draw 1 card.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playArtifact();
      ctx.addManaToHero('player', 1);
      ctx.drawCard('player', 1);
      ctx.log('💎 Shattered Mana Crystal: Gained +1 Mana and drew 1 card!');
    }
  },
  fae_phial: {
    name: 'Fae Phial',
    manaCost: 0,
    type: 'POTION',
    rarity: 'UNCOMMON',
    price: 30,
    subType: 'Phial',
    artEmoji: '',
    imageUrl: '/art/fae_phial.png',
    description: 'Channel the Fae: Gain +1 Mana and heal 5 HP.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playHeal();
      ctx.addManaToHero('player', 1);
      ctx.healHero('player', 5);
      ctx.log('Drank Fae Phial: +1 Mana and 5 HP.');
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
    imageUrl: '/art/aether_surge.png',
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
      ctx.playerHero.battleMana = (ctx.playerHero.battleMana || 0) + 1;
      ctx.playerHero.maxMana = Math.min(12, ctx.playerHero.maxMana + 1);
      ctx.playerHero.mana += 1;
      ctx.log('🌀 Arcane Leyline expanded your permanent Mana capacity by +1 Max Mana!');
    }
  },

  // ==========================================
  // DEFENSIVE & GUARDIAN CARDS (Protects Hero)
  // ==========================================
  iron_shield_spell: {
    name: 'Iron Shield',
    manaCost: 1,
    type: 'SPELL',
    rarity: 'COMMON',
    price: 25,
    subType: 'Shield',
    artEmoji: '🛡️',
    imageUrl: '/art/iron_shield.png',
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
    keywords: ['DEFENDER', 'TAUNT'],
    artEmoji: '🛡️',
    description: 'Guards the Hero with impenetrable plate armor; enemies must destroy this shield first.'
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
    keywords: ['DEFENDER', 'TAUNT'],
    artEmoji: '🧱',
    description: 'High-toughness stone rampart that absorbs incoming blows to safeguard your Hero.'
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
    keywords: ['DEFENDER', 'TAUNT'],
    artEmoji: '🌲',
    description: 'Enormous living fortress of ancient bark and roots that deflects all enemy blows.'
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
    name: 'Venom Weaver',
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
    name: 'Duskwing Vampire',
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
    name: 'Dawnwing Angel',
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
    name: 'Colossal Ironmaw',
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
    name: 'Cinderpeak Hellkite',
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
    artEmoji: '',
    description: 'Ancient monolithic construct of apocalyptic force.'
  },
  phoenix_reborn: {
    name: 'Phoenix Reborn',
    manaCost: 4,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 90,
    subType: 'Phoenix',
    power: 3,
    toughness: 3,
    keywords: ['FLYING'],
    artEmoji: '',
    description: 'Flying. Solar Incandescence: Deals 2 direct damage to enemy Sovereign on summon.',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.dealDamageToHero('enemy', 2);
      ctx.log('🔥 Phoenix Reborn descended in flames! 2 damage dealt to enemy Sovereign.');
    }
  },
  frost_wyrm: {
    name: 'Frost Wyrm',
    manaCost: 5,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 110,
    subType: 'Dragon',
    power: 4,
    toughness: 5,
    keywords: ['FLYING'],
    artEmoji: '',
    description: 'Flying. Glacial Breath: Freezes all opposing creatures on summon so they miss their next turn.',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      if (ctx.enemyBoard.length > 0) {
        ctx.enemyBoard.forEach(c => {
          c.isFrozen = true;
          c.isTapped = true;
          c.canAttack = false;
        });
        ctx.log(`Frost Wyrm exhaled Glacial Breath, freezing ${ctx.enemyBoard.length} opposing unit(s)!`);
      } else {
        ctx.log('Frost Wyrm swooped onto the sanctum with chilling winds.');
      }
    }
  },
  shadow_assassin: {
    name: 'Shadow Assassin',
    manaCost: 3,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 65,
    subType: 'Rogue',
    power: 3,
    toughness: 2,
    keywords: ['HASTE', 'DEATHTOUCH'],
    artEmoji: '',
    description: 'Haste, Deathtouch. Strikes instantly from shadows; any damage dealt is lethal.'
  },
  sun_titan: {
    name: 'Dawnforged Titan',
    manaCost: 6,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 130,
    subType: 'Giant',
    power: 5,
    toughness: 6,
    keywords: ['TAUNT'],
    artEmoji: '☀️',
    imageUrl: '/art/sun_titan.png',
    description: 'Taunt. Solar Blessing: Restores 6 HP and raises 4 Shield on summon.',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.healHero('player', 6);
      ctx.addShieldToHero('player', 4);
      ctx.log('☀️ Dawnforged Titan descended: Restored 6 HP and gained +4 Shield!');
    }
  },
  drakon_hatchling: {
    name: 'Drakon Hatchling',
    manaCost: 1,
    type: 'CREATURE',
    rarity: 'COMMON',
    price: 25,
    subType: 'Dragon',
    power: 2,
    toughness: 1,
    keywords: ['FLYING'],
    artEmoji: '🐲',
    imageUrl: '/art/drakon_hatchling.png',
    description: 'Flying. Fierce newborn red drake with rapid aerial assault.'
  },
  ancient_lich: {
    name: 'Ancient Lich',
    manaCost: 5,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 120,
    subType: 'Undead',
    power: 4,
    toughness: 4,
    keywords: ['DEATHTOUCH'],
    artEmoji: '💀',
    imageUrl: '/art/ancient_lich.png',
    description: 'Deathtouch. Life Siphon: Steals 3 HP from the enemy sovereign on summon.',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.dealDamageToHero('enemy', 3);
      ctx.healHero('player', 3);
      ctx.log('💀 Ancient Lich siphoned 3 vitality from the enemy Sovereign!');
    }
  },
  storm_elemental: {
    name: 'Storm Elemental',
    manaCost: 4,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 80,
    subType: 'Elemental',
    power: 4,
    toughness: 3,
    keywords: ['HASTE'],
    artEmoji: '',
    description: 'Haste. Lightning Discharge: Strikes all opposing minions for 2 damage on summon.',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      [...ctx.enemyBoard].forEach(c => {
        c.currentToughness -= 2;
        if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
      });
      ctx.log('⚡ Storm Elemental discharged lightning across all enemy minions (-2 Toughness)!');
    }
  },
  obsidian_golem: {
    name: 'Obsidian Golem',
    manaCost: 4,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 75,
    subType: 'Golem',
    power: 2,
    toughness: 7,
    keywords: ['TAUNT'],
    artEmoji: '',
    description: 'Taunt. Massive volcanic monolith that intercepts all enemy aggression.'
  },
  void_stalker: {
    name: 'Void Stalker',
    manaCost: 3,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 85,
    subType: 'Beast',
    power: 3,
    toughness: 2,
    keywords: ['HASTE'],
    artEmoji: '',
    description: 'Haste. Phase Shift: Glides silently through enemy defenses to strike directly.'
  },
  celestial_seraph: {
    name: 'Celestial Seraph',
    manaCost: 7,
    type: 'CREATURE',
    rarity: 'MYTHIC',
    price: 180,
    subType: 'Angel',
    power: 6,
    toughness: 6,
    keywords: ['FLYING', 'TAUNT'],
    artEmoji: '',
    description: 'Flying, Taunt. Radiant Aura: Blesses all friendly minions with +2/+2 on summon!',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      [...ctx.playerBoard].forEach(c => {
        buffCreature(c, 2, 2);
      });
      ctx.log('✨ Celestial Seraph bestowed Radiant Aura: All friendly minions gained +2/+2!');
    }
  },

  // ==========================================
  // DIRECT SPELLS - Varied Mana Costs
  // ==========================================
  lightning_bolt: {
    name: 'Storm Lance',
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
        ctx.log('⚡ Storm Lance struck the enemy Hero for 3 damage!');
      } else {
        const targetCreature = ctx.enemyBoard.find(c => c.instanceId === targetId);
        if (targetCreature) {
          targetCreature.currentToughness -= 3;
          ctx.log(`⚡ Storm Lance struck ${targetCreature.name} for 3 damage!`);
          if (targetCreature.currentToughness <= 0) {
            ctx.destroyCreature(targetId);
          }
        }
      }
    }
  },
  giant_growth: {
    name: 'Verdant Surge',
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
        buffCreature(target, 3, 3);
        ctx.log(`🌿 Verdant Surge surged through ${target.name} (+3/+3)!`);
      } else {
        ctx.healHero('player', 3);
        ctx.log('🌿 Verdant Surge restored 3 HP to Hero!');
      }
    }
  },
  doom_blade: {
    name: 'Dusk Blade',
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
          ctx.log(`☠️ Dusk Blade destroyed ${targetCreature.name}!`);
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
    imageUrl: '/art/fireball.png',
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
    imageUrl: '/art/blizzard.png',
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
    imageUrl: '/art/war_horn.png',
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
    imageUrl: '/art/ring_of_regeneration.png',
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
    imageUrl: '/art/mana_vault_relic.png',
    description: 'Artifact: You gain +1 bonus Mana crystal every turn.',
    passiveEffectId: 'MANA_VAULT'
  },
  glorious_anthem: {
    name: 'Banner of Valor',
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
        buffCreature(c, 1, 1);
      });
      ctx.log('🌟 Banner of Valor radiates across your ranks (+1/+1)!');
    }
  },

  // ==========================================
  // EXPANSION CARDS (High Variety & Depth)
  // ==========================================
  memory_surge: {
    name: 'Memory Surge',
    manaCost: 2,
    type: 'SPELL',
    rarity: 'UNCOMMON',
    price: 45,
    subType: 'Arcane Draw',
    artEmoji: '📜',
    description: 'Draw 2 cards from your stock.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.drawCard('player', 2);
      ctx.log('Memory Surge drew 2 cards from your stock.');
    }
  },
  archive_scholar: {
    name: 'Archive Scholar',
    manaCost: 2,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 60,
    subType: 'Human Wizard',
    power: 1,
    toughness: 3,
    keywords: [],
    artEmoji: '🧙',
    description: 'When summoned, draw 1 card from your stock.',
    onPlay: (_targetId, ctx: GameContext) => {
      ctx.drawCard('player', 1);
      ctx.log('Archive Scholar found a card in your stock.');
    }
  },
  tome_of_secrets: {
    name: 'Tome of Secrets',
    manaCost: 2,
    type: 'SPELL',
    rarity: 'UNCOMMON',
    price: 45,
    subType: 'Arcane Book',
    artEmoji: '📖',
    description: 'Ancient Wisdom: Draw 2 cards and gain +1 Mana immediately.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.drawCard('player', 2);
      ctx.addManaToHero('player', 1);
      ctx.log('📖 Tome of Secrets opened! Drew 2 cards and gained +1 Mana.');
    }
  },
  smite_the_wicked: {
    name: 'Smite the Wicked',
    manaCost: 2,
    type: 'SPELL',
    rarity: 'UNCOMMON',
    price: 50,
    subType: 'Holy Smite',
    artEmoji: '⚔️',
    description: 'Divine Retribution: Deal damage to enemy sovereign equal to half your current Shield (min 4 damage).',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      const dmg = Math.max(4, Math.floor(ctx.playerHero.shield / 2));
      ctx.dealDamageToHero('enemy', dmg);
      ctx.log(`⚔️ Smite the Wicked struck the enemy Sovereign for ${dmg} holy damage!`);
    }
  },
  blood_frenzy_spell: {
    name: 'Blood Frenzy',
    manaCost: 1,
    type: 'SPELL',
    rarity: 'COMMON',
    price: 30,
    subType: 'Berserk',
    artEmoji: '🩸',
    description: 'Bloodlust: Deal 4 damage to target enemy creature. If it perishes, heal 4 HP.',
    spellTarget: 'ENEMY_CREATURE',
    onPlay: (targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      if (targetId) {
        const target = ctx.enemyBoard.find(c => c.instanceId === targetId);
        if (target) {
          target.currentToughness -= 4;
          ctx.log(`🩸 Blood Frenzy slashed ${target.name} for 4 damage!`);
          if (target.currentToughness <= 0) {
            ctx.destroyCreature(targetId);
            ctx.healHero('player', 4);
            ctx.log('🩸 Slain in frenzy! Restored 4 HP to your Hero.');
          }
        }
      }
    }
  },
  chaos_strike: {
    name: 'Chaos Strike',
    manaCost: 3,
    type: 'SPELL',
    rarity: 'RARE',
    price: 65,
    subType: 'Chaos Magic',
    artEmoji: '💥',
    description: 'Chaotic Burst: Deal 5 direct damage to the enemy sovereign and 2 damage to all enemy creatures.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.dealDamageToHero('enemy', 5);
      [...ctx.enemyBoard].forEach(c => {
        c.currentToughness -= 2;
        if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
      });
      ctx.log('Chaos Strike erupted! 5 damage to enemy Sovereign and 2 to all opposing minions.');
    }
  },

  // ==========================================
  // BURN, POISON, RESERVE WARDS & CHARGE RELICS
  // ==========================================
  cinder_spark: {
    name: 'Cinder Spark',
    manaCost: 1,
    type: 'SPELL',
    rarity: 'COMMON',
    price: 30,
    subType: 'Pyromancy',
    colorIdentity: 'FIRE',
    artEmoji: '',
    description: 'Searing Bolt: Deal 2 damage to any enemy target and inflict 3 Burn on Enemy Sovereign.',
    spellTarget: 'ANY',
    onPlay: (targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      if (!targetId || targetId === 'enemy_hero') {
        ctx.dealDamageToHero('enemy', 2);
      } else {
        const target = ctx.enemyBoard.find(c => c.instanceId === targetId);
        if (target) {
          target.currentToughness -= 2;
          ctx.inflictBurn(targetId, 2);
          if (target.currentToughness <= 0) ctx.destroyCreature(targetId);
        }
      }
      ctx.inflictBurn('enemy', 3);
      ctx.log('Cinder Spark scorched the foe (+3 Burn)!');
    }
  },
  venom_fang: {
    name: 'Venom Fang',
    manaCost: 1,
    type: 'SPELL',
    rarity: 'COMMON',
    price: 30,
    subType: 'Toxin',
    colorIdentity: 'TOXIC',
    artEmoji: '',
    description: 'Corrosive Sting: Deal 1 damage and inflict 3 Poison on Enemy Sovereign (4 dmg to minions).',
    spellTarget: 'ANY',
    onPlay: (targetId: string | null, ctx: GameContext) => {
      sound.playSpell();
      if (!targetId || targetId === 'enemy_hero') {
        ctx.dealDamageToHero('enemy', 1);
        ctx.inflictPoison('enemy', 3);
      } else {
        const target = ctx.enemyBoard.find(c => c.instanceId === targetId);
        if (target) {
          target.currentToughness -= 2;
          ctx.inflictPoison(targetId, 2);
          if (target.currentToughness <= 0) ctx.destroyCreature(targetId);
        }
        ctx.inflictPoison('enemy', 2);
      }
      ctx.log('Venom Fang injected piercing Poison into the adversary!');
    }
  },
  purifying_elixir: {
    name: 'Purifying Elixir',
    manaCost: 1,
    type: 'POTION',
    rarity: 'COMMON',
    price: 30,
    subType: 'Antidote',
    colorIdentity: 'HOLY',
    artEmoji: '',
    description: 'Cleanse & Mend: Heal 5 HP and remove all Burn & Poison stacks from your Hero.',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.cleanseStatus('player', 99);
      ctx.healHero('player', 5);
      ctx.log('Purifying Elixir cleansed all Burn/Poison and restored 5 HP!');
    }
  },
  ash_elemental: {
    name: 'Ash Elemental',
    manaCost: 2,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 55,
    subType: 'Elemental',
    tribe: 'ELEMENTAL',
    colorIdentity: 'FIRE',
    power: 3,
    toughness: 2,
    keywords: ['HASTE'],
    artEmoji: '',
    description: 'Haste. Cinder Wake: Inflicts 2 Burn on Enemy Sovereign upon summon.',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.inflictBurn('enemy', 2);
      ctx.log('Ash Elemental ignited the enemy Sovereign (+2 Burn)!');
    }
  },
  plague_viper: {
    name: 'Plague Viper',
    manaCost: 2,
    type: 'CREATURE',
    rarity: 'UNCOMMON',
    price: 55,
    subType: 'Venom Serpent',
    tribe: 'VENOM',
    colorIdentity: 'TOXIC',
    power: 2,
    toughness: 2,
    keywords: ['DEATHTOUCH'],
    artEmoji: '',
    description: 'Deathtouch. Venomous Bite: Inflicts 2 Poison on Enemy Sovereign upon summon.',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.inflictPoison('enemy', 2);
      ctx.log('Plague Viper spat venom at Enemy Sovereign (+2 Poison)!');
    }
  },
  cinder_mirror_ward: {
    name: 'Pyre Mirror Ward',
    manaCost: 1,
    type: 'WARD',
    rarity: 'UNCOMMON',
    price: 50,
    subType: 'Reserve Ward',
    colorIdentity: 'FIRE',
    artEmoji: '',
    wardReserveCost: 1,
    wardTrigger: 'ENEMY_ANY_ACTION',
    description: 'Ward: set it now. When the enemy acts, deals 4 damage and 3 Burn to them.',
    onWardTrigger: (_intent: EnemyIntent, ctx: GameContext) => {
      sound.playSpell();
      ctx.dealDamageToHero('enemy', 4);
      ctx.inflictBurn('enemy', 3);
      ctx.log('Pyre Mirror Ward erupted on Enemy turn: 4 damage + 3 Burn!');
      return false;
    }
  },
  thornguard_snare: {
    name: 'Thornguard Snare',
    manaCost: 1,
    type: 'WARD',
    rarity: 'UNCOMMON',
    price: 50,
    subType: 'Reserve Ward',
    colorIdentity: 'TOXIC',
    artEmoji: '',
    wardReserveCost: 1,
    wardTrigger: 'ENEMY_ANY_ACTION',
    description: 'Ward: set it now. When the enemy acts, +6 Shield, 2 damage and 3 Poison to them.',
    onWardTrigger: (_intent: EnemyIntent, ctx: GameContext) => {
      sound.playArtifact();
      ctx.addShieldToHero('player', 6);
      ctx.dealDamageToHero('enemy', 2);
      ctx.inflictPoison('enemy', 3);
      ctx.log('Thornguard Snare sprung! +6 Shield and +3 Poison to Adversary.');
      return false;
    }
  },
  ember_core_relic: {
    name: 'Pyre Conduit',
    manaCost: 2,
    type: 'ARTIFACT',
    rarity: 'RARE',
    price: 80,
    subType: 'Charge Relic',
    colorIdentity: 'FIRE',
    artEmoji: '',
    isChargeRelic: true,
    maxCharges: 3,
    charges: 1,
    chargeTrigger: 'SPELL_CAST',
    description: 'Charge Relic (+1 on Spell): Activate at 3 Charges -> 4 damage to ALL enemies + 3 Burn!',
    onActivate: (ctx: GameContext) => {
      sound.playSpell();
      [...ctx.enemyBoard].forEach(c => {
        c.currentToughness -= 4;
        if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
      });
      ctx.dealDamageToHero('enemy', 4);
      ctx.inflictBurn('enemy', 3);
      ctx.log('Pyre Conduit unleashed! 4 damage to all foes + 3 Burn!');
    }
  },
  aegis_reactor: {
    name: 'Prism Aegis Core',
    manaCost: 2,
    type: 'ARTIFACT',
    rarity: 'RARE',
    price: 80,
    subType: 'Charge Relic',
    colorIdentity: 'HOLY',
    artEmoji: '',
    isChargeRelic: true,
    maxCharges: 3,
    charges: 1,
    chargeTrigger: 'TURN_START',
    description: 'Charge Relic (+1 on Turn Start): Activate at 3 Charges -> Gain +10 Shield & Draw 1 card!',
    onActivate: (ctx: GameContext) => {
      sound.playArtifact();
      ctx.addShieldToHero('player', 10);
      ctx.drawCard('player', 1);
      ctx.log('Prism Aegis Core discharged! +10 Shield and drew 1 card.');
    }
  },

  // ==========================================
  // EXCLUSIVE PURCHASE-ONLY VAULT UNLOCKS
  // ==========================================
  plague_alchemist: {
    name: 'Plague Alchemist',
    manaCost: 3,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 85,
    subType: 'Venom Alchemist',
    tribe: 'VENOM',
    colorIdentity: 'TOXIC',
    power: 2,
    toughness: 4,
    keywords: ['DEATHTOUCH'],
    unlockRequired: true,
    unlockCost: 50,
    artEmoji: '',
    description: 'Deathtouch. Vault Exclusive: Inflicts 2 Poison on Enemy Sovereign; gains +1/+1 if already Poisoned.',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      const alreadyPoisoned = (ctx.enemyHero.poisonStacks || 0) > 0;
      ctx.inflictPoison('enemy', 2);
      if (alreadyPoisoned && ctx.playerBoard.length > 0) {
        const self = ctx.playerBoard[ctx.playerBoard.length - 1];
        buffCreature(self, 1, 1);
      }
      ctx.log('Plague Alchemist brewed virulent venom (+2 Poison)!');
    }
  },
  cinder_archmage: {
    name: 'Cinder Archmage',
    manaCost: 3,
    type: 'CREATURE',
    rarity: 'RARE',
    price: 90,
    subType: 'Pyromancer Elemental',
    tribe: 'ELEMENTAL',
    colorIdentity: 'FIRE',
    power: 3,
    toughness: 3,
    keywords: [],
    unlockRequired: true,
    unlockCost: 60,
    artEmoji: '',
    description: 'Vault Exclusive: Deals 2 dmg to all enemy units and inflicts 3 Burn on Enemy Sovereign on summon.',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      [...ctx.enemyBoard].forEach(c => {
        c.currentToughness -= 2;
        if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
      });
      ctx.inflictBurn('enemy', 3);
      ctx.log('Cinder Archmage bathed the board in fire (+3 Burn)!');
    }
  },
  aether_counterspell: {
    name: 'Aether Counterspell',
    manaCost: 1,
    type: 'WARD',
    rarity: 'RARE',
    price: 85,
    subType: 'Counter Ward',
    colorIdentity: 'ARCANE',
    unlockRequired: true,
    unlockCost: 55,
    artEmoji: '',
    wardReserveCost: 1,
    wardTrigger: 'ENEMY_ANY_ACTION',
    description: 'Vault Ward: cancels the enemy’s next spell, summon or buff and deals 5 damage. Against an attack: +5 Shield.',
    onWardTrigger: (intent: EnemyIntent, ctx: GameContext) => {
      sound.playSpell();
      ctx.dealDamageToHero('enemy', 5);
      if (intent.type !== 'ATTACK') {
        ctx.log(`Aether Counterspell NULLIFIED [${intent.label}] and dealt 5 arcane backlash damage!`);
        return true;
      }
      ctx.addShieldToHero('player', 5);
      ctx.log('Aether Counterspell deflected the assault (+5 Shield) and dealt 5 backlash damage!');
      return false;
    }
  },
  soul_phylactery: {
    name: 'Soul Phylactery',
    manaCost: 2,
    type: 'ARTIFACT',
    rarity: 'RARE',
    price: 95,
    subType: 'Charge Relic',
    colorIdentity: 'SHADOW',
    unlockRequired: true,
    unlockCost: 65,
    artEmoji: '',
    isChargeRelic: true,
    maxCharges: 3,
    charges: 1,
    chargeTrigger: 'CREATURE_DIE',
    description: 'Vault Charge Relic (+1 on any Death): Activate at 3 Charges -> Heal 5 HP, +1 Mana & 3 Poison!',
    onActivate: (ctx: GameContext) => {
      sound.playArtifact();
      ctx.healHero('player', 5);
      ctx.addManaToHero('player', 1);
      ctx.inflictPoison('enemy', 3);
      ctx.log('Soul Phylactery harvested Essence: +5 HP, +1 Mana, +3 Poison!');
    }
  },
  chrono_pendulum: {
    name: 'Chrono Pendulum',
    manaCost: 3,
    type: 'ARTIFACT',
    rarity: 'MYTHIC',
    price: 110,
    subType: 'Charge Relic',
    colorIdentity: 'ARCANE',
    unlockRequired: true,
    unlockCost: 75,
    artEmoji: '',
    isChargeRelic: true,
    maxCharges: 3,
    charges: 1,
    chargeTrigger: 'SUMMON',
    description: 'Vault Charge Relic (+1 per Summon/Ward): Activate at 3 Charges -> +2 Mana & +2/+1 to all allies!',
    onActivate: (ctx: GameContext) => {
      sound.playArtifact();
      ctx.addManaToHero('player', 2);
      ctx.playerBoard.forEach(c => {
        buffCreature(c, 2, 1);
      });
      ctx.log('Chrono Pendulum wound forward! +2 Mana and +2/+1 to your Vanguard.');
    }
  },
  venom_hydra: {
    name: 'Blightvenom Hydra',
    manaCost: 5,
    type: 'CREATURE',
    rarity: 'MYTHIC',
    price: 120,
    subType: 'Venom Hydra',
    tribe: 'VENOM',
    colorIdentity: 'TOXIC',
    power: 4,
    toughness: 6,
    keywords: ['TAUNT'],
    unlockRequired: true,
    unlockCost: 85,
    artEmoji: '',
    description: 'Taunt. Vault Exclusive: Inflicts 3 Poison and DOUBLES Enemy Sovereign Poison stacks on summon!',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      const extra = ctx.enemyHero.poisonStacks || 0;
      ctx.inflictPoison('enemy', 3 + extra);
      ctx.log(`Blightvenom Hydra erupted! Doubled Venom stacks (+${3 + extra} Poison)!`);
    }
  },
  crimson_hellfire: {
    name: 'Crimson Hellfire',
    manaCost: 4,
    type: 'SPELL',
    rarity: 'MYTHIC',
    price: 110,
    subType: 'Pyroclasm',
    colorIdentity: 'FIRE',
    unlockRequired: true,
    unlockCost: 75,
    artEmoji: '',
    description: 'Vault Exclusive: Deal 6 dmg to Enemy Sovereign, 3 dmg to all enemy units, and inflict 5 Burn!',
    spellTarget: 'NONE',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.dealDamageToHero('enemy', 6);
      [...ctx.enemyBoard].forEach(c => {
        c.currentToughness -= 3;
        if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
      });
      ctx.inflictBurn('enemy', 5);
      ctx.log('Crimson Hellfire scorched everything (+5 Burn)!');
    }
  },
  seraph_paragon: {
    name: 'Seraph Paragon',
    manaCost: 6,
    type: 'CREATURE',
    rarity: 'MYTHIC',
    price: 150,
    subType: 'Angel Paragon',
    tribe: 'ANGEL',
    colorIdentity: 'HOLY',
    power: 5,
    toughness: 6,
    keywords: ['FLYING', 'LIFELINK'],
    unlockRequired: true,
    unlockCost: 100,
    artEmoji: '',
    description: 'Flying, Lifelink. Vault Exclusive: Cleanses status, grants +10 Shield & +2/+2 to allied Angels/Knights!',
    onPlay: (_targetId, ctx: GameContext) => {
      sound.playSpell();
      ctx.cleanseStatus('player', 99);
      ctx.addShieldToHero('player', 10);
      ctx.playerBoard.forEach(c => {
        if (c.tribe === 'ANGEL' || c.tribe === 'KNIGHT') {
          buffCreature(c, 2, 2);
        }
      });
      ctx.log('Seraph Paragon descended! Cleansed all ailments, +10 Shield & blessed the Order!');
    }
  }
};

function inferTribe(subType?: string, key?: string): Tribe | undefined {
  const s = `${subType || ''} ${key || ''}`.toLowerCase();
  if (s.includes('goblin')) return 'GOBLIN';
  if (s.includes('knight') || s.includes('paladin')) return 'KNIGHT';
  if (s.includes('angel') || s.includes('seraph')) return 'ANGEL';
  if (s.includes('dragon') || s.includes('drake') || s.includes('hellkite') || s.includes('phoenix') || s.includes('wyrm')) return 'DRAGON';
  if (s.includes('elemental')) return 'ELEMENTAL';
  if (s.includes('spider') || s.includes('recluse') || s.includes('venom') || s.includes('viper') || s.includes('hydra') || s.includes('alchemist') || s.includes('basilisk')) return 'VENOM';
  if (s.includes('undead') || s.includes('lich') || s.includes('vampire') || s.includes('ghoul') || s.includes('banshee')) return 'UNDEAD';
  if (s.includes('golem') || s.includes('wall') || s.includes('shield guard') || s.includes('titan') || s.includes('automaton') || s.includes('construct')) return 'CONSTRUCT';
  if (s.includes('elf') || s.includes('treefolk')) return 'ELF';
  if (s.includes('beast') || s.includes('griffin') || s.includes('dinosaur')) return 'BEAST';
  return undefined;
}

function inferColor(card: Omit<Card, 'id'>, key: string): ColorIdentity {
  if (card.colorIdentity) return card.colorIdentity;
  const s = `${key} ${card.name} ${card.subType || ''}`.toLowerCase();
  if (s.includes('fire') || s.includes('cinder') || s.includes('hellkite') || s.includes('phoenix') || s.includes('meteor') || s.includes('drakon') || s.includes('chaos') || s.includes('frenzy') || s.includes('goblin')) return 'FIRE';
  if (s.includes('venom') || s.includes('plague') || s.includes('recluse') || s.includes('treant') || s.includes('growth') || s.includes('dreadmaw') || s.includes('elf')) return 'TOXIC';
  if (s.includes('holy') || s.includes('divine') || s.includes('angel') || s.includes('seraph') || s.includes('paladin') || s.includes('knight') || s.includes('sun') || s.includes('smite') || s.includes('wrath') || s.includes('aegis') || s.includes('griffin')) return 'HOLY';
  if (s.includes('lich') || s.includes('vampire') || s.includes('doom') || s.includes('shadow') || s.includes('void')) return 'SHADOW';
  if (s.includes('iron') || s.includes('stone') || s.includes('golem') || s.includes('colossus') || s.includes('horn')) return 'IRON';
  return 'ARCANE';
}

// Ensure all cards in CARD_DATABASE have their key, tribe, colorIdentity and artwork mapped
for (const [key, card] of Object.entries(CARD_DATABASE)) {
  (card as any).key = key;
  (card as any).imageUrl = card.imageUrl || CARD_IMAGE_MAP[key] || `/art/${key}.png`;
  if (card.type === 'CREATURE' && !card.tribe) {
    (card as any).tribe = inferTribe(card.subType, key);
  }
  if (!card.colorIdentity) {
    (card as any).colorIdentity = inferColor(card, key);
  }
}

// Guards never attack, so no buff gives them Power
export const isGuard = (c: { keywords?: Keyword[] }) => !!(c.keywords?.includes('DEFENDER') || c.keywords?.includes('SHIELD'));

export function buffCreature(c: CreatureInstance, power: number, toughness: number): void {
  if (!isGuard(c)) c.power += power;
  c.currentToughness += toughness;
  c.maxToughness += toughness;
}

export function instantiateCard(key: string): Card {
  const template = CARD_DATABASE[key];
  if (!template) {
    throw new Error(`Card key "${key}" not found in CARD_DATABASE`);
  }
  const imageUrl = template.imageUrl || CARD_IMAGE_MAP[key] || `/art/${key}.png`;
  return {
    ...template,
    imageUrl,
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
    instantiateCard('iron_shieldbearer'),  // 2 mana: shield defender (protects player)
    instantiateCard('silvercoat_knight'),  // 2 mana
    instantiateCard('tower_aegis_spell'),  // 2 mana: +12 shield block!
    instantiateCard('wind_drake'),         // 3 mana
    instantiateCard('fireball'),           // 3 mana
    instantiateCard('treant_ancient')      // 4 mana: high toughness shield wall
  ];
}

export function getUnlockedCardKeys(unlockedOverride?: string[]): string[] {
  const unlocked = unlockedOverride ?? auth.getUnlockedCards();
  return Object.keys(CARD_DATABASE).filter(k => {
    const c = CARD_DATABASE[k];
    return !c.unlockRequired || unlocked.includes(k);
  });
}

export function getUnlockableVaultCards(): Card[] {
  return Object.keys(CARD_DATABASE)
    .filter(k => !!CARD_DATABASE[k].unlockRequired)
    .map(k => instantiateCard(k));
}

export function getRandomRewardCards(count: number = 3, unlockedOverride?: string[], excludedKeys: string[] = []): Card[] {
  const excluded = new Set(excludedKeys);
  const poolKeys = getUnlockedCardKeys(unlockedOverride).filter(key => !excluded.has(key));
  const picked: Card[] = [];
  const usedKeys = new Set<string>();

  while (picked.length < count && usedKeys.size < poolKeys.length) {
    const randomKey = poolKeys[Math.floor(Math.random() * poolKeys.length)];
    if (!usedKeys.has(randomKey)) {
      usedKeys.add(randomKey);
      picked.push(instantiateCard(randomKey));
    }
  }

  return picked;
}

export function generateShopInventory(count: number = 4, unlockedOverride?: string[], excludedKeys: string[] = []): Card[] {
  const excluded = new Set(excludedKeys);
  const poolKeys = getUnlockedCardKeys(unlockedOverride).filter(key => !excluded.has(key));
  const picked: Card[] = [];
  const usedKeys = new Set<string>();

  // Ensure variety across types including Wards and Relics
  const typesNeeded: Card['type'][] = ['CREATURE', 'SPELL', 'ARTIFACT', 'WARD'];

  typesNeeded.forEach(type => {
    const matchingKeys = poolKeys.filter(k => CARD_DATABASE[k].type === type);
    if (matchingKeys.length > 0) {
      const chosen = matchingKeys[Math.floor(Math.random() * matchingKeys.length)];
      if (!usedKeys.has(chosen)) {
        usedKeys.add(chosen);
        picked.push(instantiateCard(chosen));
      }
    }
  });

  while (picked.length < count && usedKeys.size < poolKeys.length) {
    const randomKey = poolKeys[Math.floor(Math.random() * poolKeys.length)];
    if (!usedKeys.has(randomKey)) {
      usedKeys.add(randomKey);
      picked.push(instantiateCard(randomKey));
    }
  }

  return picked;
}

// ==========================================
// CARD UPGRADE / FORGING SYSTEM
// ==========================================
export function upgradeCard(card: Card): Card {
  if (card.isUpgraded) return card;
  const upgraded: Card = {
    ...card,
    id: `${card.id}_plus`,
    name: card.name.endsWith('+') ? card.name : `${card.name}+`,
    isUpgraded: true,
    price: Math.round(card.price * 1.5)
  };

  if (card.type === 'CREATURE') {
    const isShield = card.keywords?.includes('DEFENDER') || card.keywords?.includes('SHIELD') || card.power === 0;
    if (isShield) {
      upgraded.toughness = (card.toughness || 5) + 4;
      upgraded.description = `[Ensorcelled] Fortified Shield Wall: Absorb +4 more damage (${upgraded.toughness} HP total).`;
      return upgraded;
    } else if (card.key !== 'frost_wyrm') {
      upgraded.power = (card.power || 1) + 2;
      upgraded.toughness = (card.toughness || 1) + 2;
      upgraded.description = `[Ensorcelled] Enhanced battle prowess: +2 Power and +2 Toughness.${card.onPlay ? ' Keeps summon ability.' : ''}`;
      return upgraded;
    }
  }

  // Spells, Potions, Artifacts
  switch (card.key) {
    case 'mana_crystal':
      upgraded.description = '[Ensorcelled] Channel Aether: Gain +2 Mana immediately and draw 2 cards!';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playArtifact();
        ctx.addManaToHero('player', 2);
        ctx.drawCard('player', 2);
        ctx.log('💎✨ Shattered Ensorcelled Mana Crystal: +2 Mana and drew 2 cards!');
      };
      break;

    case 'aether_surge':
      upgraded.description = '[Ensorcelled] Overcharged Surge: Gain +3 Mana immediately for this turn!';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playArtifact();
        ctx.addManaToHero('player', 3);
        ctx.log('⚡✨ Overcharged Aether Surge! Gained +3 Mana this turn.');
      };
      break;

    case 'arcane_growth':
      upgraded.manaCost = 0;
      upgraded.description = '[Ensorcelled 0-Cost] Permanently increase your Max Mana capacity by +2!';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        ctx.playerHero.battleMana = (ctx.playerHero.battleMana || 0) + 2;
        ctx.playerHero.maxMana = Math.min(12, ctx.playerHero.maxMana + 2);
        ctx.playerHero.mana += 2;
        ctx.log('🌀✨ Arcane Leyline+ surged! Permanent Max Mana +2!');
      };
      break;

    case 'iron_shield_spell':
      upgraded.description = '[Ensorcelled] Raise Shield: Gain 12 Shield block to protect your Hero.';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playArtifact();
        ctx.addShieldToHero('player', 12);
        ctx.log('🛡️✨ Raised an Ensorcelled Iron Shield (+12 Shield Block)!');
      };
      break;

    case 'tower_aegis_spell':
      upgraded.description = '[Ensorcelled] Fortify Defense: Gain 20 Shield block and heal 3 HP.';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playArtifact();
        ctx.addShieldToHero('player', 20);
        ctx.healHero('player', 3);
        ctx.log('🏰✨ Raised an Ensorcelled Tower Aegis (+20 Shield Block & +3 HP)!');
      };
      break;

    case 'holy_barrier_spell':
      upgraded.description = '[Ensorcelled] Sanctified Shield: Gain 25 Shield block and heal 8 HP.';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        ctx.addShieldToHero('player', 25);
        ctx.healHero('player', 8);
        ctx.log('✨🌟 Ensorcelled Divine Barrier enveloped Hero in 25 Shield & restored 8 HP!');
      };
      break;

    case 'lightning_bolt':
      upgraded.description = '[Ensorcelled] Deal 5 damage to any enemy minion or the enemy Hero.';
      upgraded.onPlay = (targetId: string | null, ctx: GameContext) => {
        sound.playSpell();
        if (!targetId || targetId === 'enemy_hero') {
          ctx.dealDamageToHero('enemy', 5);
          ctx.log('⚡✨ Overcharged Storm Lance struck the enemy Hero for 5 damage!');
        } else {
          const target = ctx.enemyBoard.find(c => c.instanceId === targetId);
          if (target) {
            target.currentToughness -= 5;
            ctx.log(`⚡✨ Overcharged Storm Lance struck ${target.name} for 5 damage!`);
            if (target.currentToughness <= 0) ctx.destroyCreature(targetId);
          }
        }
      };
      break;

    case 'fireball':
      upgraded.manaCost = 2;
      upgraded.description = '[Ensorcelled 2-Cost] Deal 9 catastrophic damage to any target.';
      upgraded.onPlay = (targetId: string | null, ctx: GameContext) => {
        sound.playSpell();
        if (!targetId || targetId === 'enemy_hero') {
          ctx.dealDamageToHero('enemy', 9);
          ctx.log('🔥✨ Cataclysmic Fireball+ blasted the enemy Hero for 9 damage!');
        } else {
          const target = ctx.enemyBoard.find(c => c.instanceId === targetId);
          if (target) {
            target.currentToughness -= 9;
            ctx.log(`🔥✨ Cataclysmic Fireball+ blasted ${target.name} for 9 damage!`);
            if (target.currentToughness <= 0) ctx.destroyCreature(targetId);
          }
        }
      };
      break;

    case 'giant_growth':
      upgraded.description = '[Ensorcelled] Give a friendly creature +5/+5 (or restore 5 HP).';
      upgraded.onPlay = (targetId: string | null, ctx: GameContext) => {
        sound.playSpell();
        const target = ctx.playerBoard.find(c => c.instanceId === targetId) || ctx.playerBoard[0];
        if (target) {
          buffCreature(target, 5, 5);
          ctx.log(`🌿✨ Ensorcelled Verdant Surge surged through ${target.name} (+5/+5)!`);
        } else {
          ctx.healHero('player', 5);
          ctx.log('🌿✨ Ensorcelled Verdant Surge restored 5 HP to Hero!');
        }
      };
      break;

    case 'doom_blade':
      upgraded.manaCost = 1;
      upgraded.description = '[Ensorcelled 1-Cost] Instantly destroy target enemy creature and heal 3 HP.';
      upgraded.onPlay = (targetId: string | null, ctx: GameContext) => {
        sound.playSpell();
        if (targetId) {
          const target = ctx.enemyBoard.find(c => c.instanceId === targetId);
          if (target) {
            ctx.log(`☠️✨ Dusk Blade+ banished ${target.name}! Restored 3 HP.`);
            ctx.destroyCreature(targetId);
            ctx.healHero('player', 3);
          }
        }
      };
      break;

    case 'blizzard':
      upgraded.description = '[Ensorcelled] Deal 6 damage to ALL enemy minions and 2 damage to enemy Hero.';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        [...ctx.enemyBoard].forEach(c => {
          c.currentToughness -= 6;
          if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
        });
        ctx.dealDamageToHero('enemy', 2);
        ctx.log('❄️✨ Deep Arctic Blizzard froze all enemy minions for 6 damage + 2 to enemy Hero!');
      };
      break;

    case 'wrath_of_god':
      upgraded.manaCost = 4;
      upgraded.description = '[Ensorcelled 4-Cost] Destroy ALL creatures on both battlefields and gain 8 Shield.';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        [...ctx.playerBoard].forEach(c => ctx.destroyCreature(c.instanceId));
        [...ctx.enemyBoard].forEach(c => ctx.destroyCreature(c.instanceId));
        ctx.addShieldToHero('player', 8);
        ctx.log('🌋✨ Wrath of the Spire+ wiped the board and shielded your Hero for 8!');
      };
      break;

    case 'meteor_strike':
      upgraded.description = '[Ensorcelled] Deal 15 devastating direct damage to the enemy Hero.';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        ctx.dealDamageToHero('enemy', 15);
        ctx.log('☄️✨ Apocalyptic Meteor Strike+ obliterated the enemy Hero for 15 damage!');
      };
      break;

    case 'war_horn':
      upgraded.description = '[Ensorcelled Relic] All attacking friendly creatures gain +2 Power.';
      upgraded.passiveEffectId = 'WAR_HORN_PLUS';
      break;

    case 'ring_of_regeneration':
      upgraded.description = '[Ensorcelled Relic] At turn start, restore 4 HP to your Hero.';
      upgraded.onTurnStart = (ctx: GameContext) => {
        ctx.healHero('player', 4);
        ctx.log('💍✨ Ring of Regeneration+ restored 4 HP.');
      };
      break;

    case 'mana_vault_relic':
      upgraded.description = '[Ensorcelled Relic] Gain +2 extra bonus Mana crystal every turn.';
      upgraded.passiveEffectId = 'MANA_VAULT_PLUS';
      break;

    case 'glorious_anthem':
      upgraded.description = '[Ensorcelled Aura] Friendly creatures gain +2/+2 permanently.';
      upgraded.passiveEffectId = 'GLORIOUS_ANTHEM_PLUS';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        ctx.playerBoard.forEach(c => {
          buffCreature(c, 2, 2);
        });
        ctx.log('Banner of Valor+ radiates across your ranks (+2/+2 to all friendly minions)!');
      };
      break;

    case 'frost_wyrm':
      upgraded.power = (card.power || 4) + 2;
      upgraded.toughness = (card.toughness || 5) + 2;
      upgraded.description = '[Ensorcelled] Flying. Glacial Breath+: Freezes all opposing units and deals 2 damage to them!';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        [...ctx.enemyBoard].forEach(c => {
          c.isFrozen = true;
          c.isTapped = true;
          c.canAttack = false;
          c.currentToughness -= 2;
          if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
        });
        ctx.log('Frost Wyrm+ froze the opposing vanguard and shattered them for 2 damage!');
      };
      break;

    case 'tome_of_secrets':
      upgraded.manaCost = 1;
      upgraded.description = '[Ensorcelled 1-Cost] Draw 3 cards and gain +2 Mana this turn.';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        ctx.drawCard('player', 3);
        ctx.addManaToHero('player', 2);
        ctx.log('📖✨ Enlightened Tome of Secrets! Drew 3 cards and gained +2 Mana.');
      };
      break;

    case 'smite_the_wicked':
      upgraded.description = '[Ensorcelled] Deal damage to enemy Sovereign equal to your FULL current Shield (min 6 damage).';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        const dmg = Math.max(6, ctx.playerHero.shield);
        ctx.dealDamageToHero('enemy', dmg);
        ctx.log(`⚔️✨ Ensorcelled Smite struck the enemy Sovereign for ${dmg} holy damage!`);
      };
      break;

    case 'blood_frenzy_spell':
      upgraded.description = '[Ensorcelled] Deal 6 damage to target creature. If it perishes, restore 6 HP and gain +4 Shield.';
      upgraded.onPlay = (targetId: string | null, ctx: GameContext) => {
        sound.playSpell();
        if (targetId) {
          const target = ctx.enemyBoard.find(c => c.instanceId === targetId);
          if (target) {
            target.currentToughness -= 6;
            ctx.log(`🩸✨ Ensorcelled Frenzy slashed ${target.name} for 6 damage!`);
            if (target.currentToughness <= 0) {
              ctx.destroyCreature(targetId);
              ctx.healHero('player', 6);
              ctx.addShieldToHero('player', 4);
              ctx.log('🩸✨ Feast! Restored 6 HP and raised +4 Shield.');
            }
          }
        }
      };
      break;

    case 'cinder_spark':
      upgraded.description = '[Ensorcelled] Searing Bolt: Deal 4 damage and inflict 5 Burn on Enemy Sovereign!';
      upgraded.onPlay = (targetId: string | null, ctx: GameContext) => {
        sound.playSpell();
        if (!targetId || targetId === 'enemy_hero') {
          ctx.dealDamageToHero('enemy', 4);
        } else {
          const target = ctx.enemyBoard.find(c => c.instanceId === targetId);
          if (target) {
            target.currentToughness -= 4;
            ctx.inflictBurn(targetId, 3);
            if (target.currentToughness <= 0) ctx.destroyCreature(targetId);
          }
        }
        ctx.inflictBurn('enemy', 5);
        ctx.log('Ensorcelled Cinder Spark scorched the foe (+5 Burn)!');
      };
      break;

    case 'venom_fang':
      upgraded.description = '[Ensorcelled] Venom Bite: Deal 3 dmg and inflict 5 Poison on Enemy Sovereign!';
      upgraded.onPlay = (targetId: string | null, ctx: GameContext) => {
        sound.playSpell();
        if (!targetId || targetId === 'enemy_hero') {
          ctx.dealDamageToHero('enemy', 3);
          ctx.inflictPoison('enemy', 5);
        } else {
          const target = ctx.enemyBoard.find(c => c.instanceId === targetId);
          if (target) {
            target.currentToughness -= 4;
            ctx.inflictPoison(targetId, 3);
            if (target.currentToughness <= 0) ctx.destroyCreature(targetId);
          }
          ctx.inflictPoison('enemy', 4);
        }
        ctx.log('Ensorcelled Venom Fang injected lethal Poison!');
      };
      break;

    case 'crimson_hellfire':
      upgraded.description = '[Ensorcelled] Pyroclasm: 9 dmg to Enemy Hero, 5 to all enemy minions & 7 Burn!';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        ctx.dealDamageToHero('enemy', 9);
        [...ctx.enemyBoard].forEach(c => {
          c.currentToughness -= 5;
          if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
        });
        ctx.inflictBurn('enemy', 7);
        ctx.log('Ensorcelled Crimson Hellfire annihilated the battlefield (+7 Burn)!');
      };
      break;

    case 'chaos_strike':
      upgraded.description = '[Ensorcelled] Deal 8 direct damage to enemy Sovereign and 3 damage to all enemy minions.';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        ctx.dealDamageToHero('enemy', 8);
        [...ctx.enemyBoard].forEach(c => {
          c.currentToughness -= 3;
          if (c.currentToughness <= 0) ctx.destroyCreature(c.instanceId);
        });
        ctx.log('Ensorcelled Chaos Strike! 8 damage to enemy Sovereign and 3 to all opposing minions.');
      };
      break;

    case 'fae_phial':
      upgraded.description = '[Ensorcelled] Channel the Fae: Gain +2 Mana and heal 8 HP.';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playHeal();
        ctx.addManaToHero('player', 2);
        ctx.healHero('player', 8);
        ctx.log('Drank Fae Phial+: +2 Mana and 8 HP.');
      };
      break;

    case 'purifying_elixir':
      upgraded.description = '[Ensorcelled] Remove all Burn & Poison, heal 8 HP and gain +5 Shield.';
      upgraded.onPlay = (_targetId, ctx: GameContext) => {
        sound.playSpell();
        ctx.cleanseStatus('player', 99);
        ctx.healHero('player', 8);
        ctx.addShieldToHero('player', 5);
        ctx.log('Purifying Elixir+ cleansed all ailments, +8 HP and +5 Shield!');
      };
      break;

    case 'cinder_mirror_ward':
      upgraded.description = '[Ensorcelled] Ward: when the enemy acts, deals 6 damage and 5 Burn to them.';
      upgraded.onWardTrigger = (_intent: EnemyIntent, ctx: GameContext) => {
        sound.playSpell();
        ctx.dealDamageToHero('enemy', 6);
        ctx.inflictBurn('enemy', 5);
        ctx.log('Pyre Mirror Ward+ erupted: 6 damage + 5 Burn!');
        return false;
      };
      break;

    case 'thornguard_snare':
      upgraded.description = '[Ensorcelled] Ward: when the enemy acts, +10 Shield, 3 damage and 4 Poison to them.';
      upgraded.onWardTrigger = (_intent: EnemyIntent, ctx: GameContext) => {
        sound.playArtifact();
        ctx.addShieldToHero('player', 10);
        ctx.dealDamageToHero('enemy', 3);
        ctx.inflictPoison('enemy', 4);
        ctx.log('Thornguard Snare+ sprung! +10 Shield and +4 Poison to the Adversary.');
        return false;
      };
      break;

    case 'aether_counterspell':
      upgraded.description = '[Ensorcelled] Ward: cancels the enemy’s next spell, summon or buff and deals 8 damage. Against an attack: +10 Shield.';
      upgraded.onWardTrigger = (intent: EnemyIntent, ctx: GameContext) => {
        sound.playSpell();
        ctx.dealDamageToHero('enemy', 8);
        if (intent.type !== 'ATTACK') {
          ctx.log(`Aether Counterspell+ NULLIFIED [${intent.label}] and dealt 8 damage!`);
          return true;
        }
        ctx.addShieldToHero('player', 10);
        ctx.log('Aether Counterspell+ deflected the assault (+10 Shield) and dealt 8 damage!');
        return false;
      };
      break;

    default:
      if (upgraded.isChargeRelic && (upgraded.maxCharges || 2) > 2) {
        upgraded.maxCharges = (upgraded.maxCharges || 3) - 1;
        upgraded.charges = Math.min(upgraded.maxCharges, (upgraded.charges || 0) + 1);
        upgraded.description = `[Ensorcelled] Faster activation (${upgraded.maxCharges} Max Charges). ${card.description}`;
      } else {
        if (upgraded.manaCost > 1) upgraded.manaCost -= 1;
        else if (upgraded.type === 'WARD' && (upgraded.wardReserveCost || 0) > 0) upgraded.wardReserveCost = 0;
        upgraded.description = `[Ensorcelled] Enhanced mana efficiency and power. ${card.description}`;
      }
      break;
  }

  return upgraded;
}

// ==========================================
// HERO CLASSES & STARTER ARCHETYPES (100% UNIQUE CARDS)
// ==========================================
export const HERO_CLASSES: import('./types').HeroClass[] = [
  {
    id: 'aether_mage',
    name: 'Eldrin',
    title: 'Aether Arcanist',
    avatarEmoji: '🧙‍♂️',
    avatarUrl: '/portraits/player_arcanist.png?v=pix',
    description: 'Master of leyline energies, spell combos, and rapid mana ramp.',
    passiveName: 'Arcane Resonance',
    passiveDesc: 'Whenever you cast a spell, gain +1 Shield. Every 3rd spell cast in a turn deals 3 direct bonus damage to the enemy Hero!',
    startingHp: 32,
    startingGold: 50,
    startingRelicKey: 'mana_vault_relic',
    starterDeckKeys: [
      'mana_crystal',
      'aether_surge',
      'arcane_growth',
      'cinder_spark',
      'cinder_mirror_ward',
      'tome_of_secrets',
      'fireball',
      'wind_drake',
      'ash_elemental',
      'blizzard'
    ]
  },
  {
    id: 'solar_paladin',
    name: 'Lady Valora',
    title: 'Solar Templar',
    avatarEmoji: '🛡️',
    avatarUrl: '/portraits/player_templar.png?v=pix',
    description: 'Impenetrable divine bastion shielded by holy aegis, barriers, and angelic crusaders.',
    passiveName: 'Divine Aegis',
    passiveDesc: 'Begin combat with 8 Shield barrier. Whenever your Hero is healed, gain an additional +2 Shield! Your Shields fade slowly.',
    startingHp: 30,
    startingGold: 40,
    startingRelicKey: 'ring_of_regeneration',
    starterDeckKeys: [
      'iron_shield_spell',
      'purifying_elixir',
      'iron_shieldbearer',
      'holy_barrier_spell',
      'smite_the_wicked',
      'silvercoat_knight',
      'aegis_reactor',
      'royal_paladin',
      'serra_angel',
      'mana_crystal'
    ]
  },
  {
    id: 'chaos_berserker',
    name: 'Kragmar',
    title: 'Chaos Berserker',
    avatarEmoji: '👺',
    avatarUrl: '/portraits/player_berserker.png?v=pix',
    description: 'Vicious warlord commanding swift swarms, venomous ambushes, pyre relics, and dragonfire.',
    passiveName: 'Bloodfrenzy',
    passiveDesc: 'All friendly creatures gain +1 Power during their first turn. Slaying an enemy creature heals your Hero for 3 HP!',
    startingHp: 36,
    startingGold: 45,
    startingRelicKey: 'war_horn',
    starterDeckKeys: [
      'goblin_scout',
      'blood_frenzy_spell',
      'goblin_berserker',
      'venom_fang',
      'plague_viper',
      'giant_growth',
      'doom_blade',
      'ember_core_relic',
      'shivan_hellkite',
      'mana_crystal'
    ]
  }
];
