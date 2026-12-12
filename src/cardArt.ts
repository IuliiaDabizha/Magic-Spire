// Rich Vintage Fantasy Artwork Generator & Image Resolver for Magic Spire Cards

export const CARD_IMAGE_MAP: Record<string, string> = {
  purifying_elixir: '/art/purifying_elixir.png',
  fae_phial: '/art/fae_phial.png',
  archive_scholar: '/art/archive_scholar.png',
  // Mana Ramp & Expansion
  mana_crystal: '/art/mana_crystal.png',
  aether_surge: '/art/aether_surge.png',
  arcane_growth: '/art/arcane_growth.png',
  arcane_leyline: '/art/arcane_growth.png',

  // Shields & Defense
  iron_shield: '/art/iron_shield.png',
  iron_shield_spell: '/art/iron_shield.png',
  tower_aegis: '/art/tower_aegis_spell.png',
  tower_aegis_spell: '/art/tower_aegis_spell.png',
  iron_shieldbearer: '/art/iron_shieldbearer.png',
  stone_bulwark: '/art/stone_bulwark.png',
  treant_ancient: '/art/treant_ancient.png',
  ancient_treant: '/art/treant_ancient.png',
  ancient_treant_wall: '/art/treant_ancient.png',
  holy_barrier: '/art/holy_barrier_spell.png',
  holy_barrier_spell: '/art/holy_barrier_spell.png',
  divine_barrier: '/art/holy_barrier_spell.png',

  // Creatures
  goblin_scout: '/art/goblin_scout.png',
  elven_archer: '/art/elven_archer.png',
  silvercoat_knight: '/art/silvercoat_knight.png',
  goblin_berserker: '/art/goblin_berserker.png',
  deadly_recluse: '/art/deadly_recluse.png',
  wind_drake: '/art/wind_drake.png',
  griffin_vanguard: '/art/griffin_vanguard.png',
  vampire_nighthawk: '/art/vampire_nighthawk.png',
  royal_paladin: '/art/royal_paladin.png',
  water_elemental: '/art/water_elemental.png',
  serra_angel: '/art/serra_angel.png',
  colossal_dreadmaw: '/art/colossal_dreadmaw.png',
  shivan_hellkite: '/art/shivan_hellkite.png',
  archangel_of_dawn: '/art/archangel_of_dawn.png',
  doomsday_colossus: '/art/doomsday_colossus.png',

  // 10 Expansion Creatures
  phoenix_reborn: '/art/phoenix_reborn.png',
  frost_wyrm: '/art/frost_wyrm.png',
  shadow_assassin: '/art/shadow_assassin.png',
  sun_titan: '/art/sun_titan.png',
  'sun titan': '/art/sun_titan.png',
  drakon_hatchling: '/art/drakon_hatchling.png',
  ancient_lich: '/art/ancient_lich.png',
  'ancient lich': '/art/ancient_lich.png',
  storm_elemental: '/art/storm_elemental.png',
  obsidian_golem: '/art/obsidian_golem.png',
  void_stalker: '/art/void_stalker.png',
  celestial_seraph: '/art/celestial_seraph.png',

  // Direct Spells & Tactical Magic
  lightning_bolt: '/art/lightning_bolt.png',
  giant_growth: '/art/giant_growth.png',
  doom_blade: '/art/doom_blade.png',
  fireball: '/art/fireball.png',
  blizzard: '/art/blizzard.png',
  wrath_of_god: '/art/wrath_of_god.png',
  wrath_of_the_spire: '/art/wrath_of_god.png',
  meteor_strike: '/art/meteor_strike.png',

  // Relics & Auras
  war_horn: '/art/war_horn.png',
  ring_of_regeneration: '/art/ring_of_regeneration.png',
  mana_vault: '/art/mana_vault_relic.png',
  mana_vault_relic: '/art/mana_vault_relic.png',
  glorious_anthem: '/art/glorious_anthem.png',

  // Expansion Cards
  tome_of_secrets: '/art/tome_of_secrets.png',
  memory_surge: '/art/tome_of_secrets.png',
  smite_the_wicked: '/art/smite_the_wicked.png',
  blood_frenzy: '/art/blood_frenzy_spell.png',
  blood_frenzy_spell: '/art/blood_frenzy_spell.png',
  chaos_strike: '/art/chaos_strike.png',

  // Burn, Poison, Wards, Charge Relics & Vault Unlocks
  cinder_spark: '/art/cinder_spark.png',
  venom_fang: '/art/venom_fang.png',
  ash_elemental: '/art/ash_elemental.png',
  cinder_elemental: '/art/cinder_elemental.png',
  magma_imp: '/art/cinder_spark.png',
  plague_viper: '/art/plague_viper.png',
  cinder_mirror_ward: '/art/cinder_mirror_ward.png',
  thornguard_snare: '/art/thornguard_snare.png',
  ember_core_relic: '/art/ember_core_relic.png',
  aegis_reactor: '/art/aegis_reactor.png',
  plague_alchemist: '/art/plague_alchemist.png',
  cinder_archmage: '/art/cinder_archmage.png',
  aether_counterspell: '/art/aether_counterspell.png',
  soul_phylactery: '/art/soul_phylactery.png',
  chrono_pendulum: '/art/chrono_pendulum.png',
  venom_hydra: '/art/venom_hydra.png',
  crimson_hellfire: '/art/crimson_hellfire.png',
  seraph_paragon: '/art/seraph_paragon.png',

  // Non-Goblin Enemy Creature Artwork Mappings
  ember_drake: '/art/ember_drake.png',
  void_chronomancer: '/art/void_chronomancer.png',
  abyssal_dreadknight: '/art/abyssal_dreadknight.png',
  brass_automaton: '/art/brass_automaton.png',
  risen_ghoul: '/art/risen_ghoul.png',
  bone_wraith: '/art/bone_wraith.png',
  spore_basilisk: '/art/spore_basilisk.png',
  venomfang_basilisk: '/art/venomfang_basilisk.png',
  caustic_slime: '/art/caustic_slime.png',
  plague_reaver: '/art/plague_reaver.png',
  graveyard_banshee: '/art/graveyard_banshee.png',
  mirror_construct: '/art/mirror_construct.png',
  rune_sentinel: '/art/rune_sentinel.png',
  magma_golem: '/art/magma_golem.png',
  abyssal_wyrm: '/art/abyssal_wyrm.png',
  goblin_bombardier: '/art/cinder_spark.png',
  elder_barkwall: '/art/elder_barkwall.png',
  hobgoblin_bombardier: '/art/hobgoblin_bombardier.png',
  gale_spirit: '/art/gale_spirit.png',
  scrap_golem: '/art/scrap_golem.png',
  venomroot_hydra: '/art/venomroot_hydra.png',
  obsidian_barrier: '/art/obsidian_barrier.png',
  goblin_runt: '/art/goblin_runt.png',
  crimson_thrall: '/art/crimson_thrall.png',
};

export const ART_VERSION = 'v=20261218_enemies';

export function getCardArtImage(cardKey: string, cardName: string = '', directImageUrl?: string): string | null {
  const cleanKey = (cardKey || '').toLowerCase().trim();
  const cleanName = (cardName || '').toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');

  let imgUrl = directImageUrl || CARD_IMAGE_MAP[cardKey] || CARD_IMAGE_MAP[cleanKey] || CARD_IMAGE_MAP[cleanName];

  // If cardKey is an instance ID like 'goblin_scout_1_174160...', extract prefix
  if (!imgUrl && cleanKey.includes('_')) {
    const parts = cleanKey.split('_');
    for (let i = parts.length - 1; i >= 1; i--) {
      const prefix = parts.slice(0, i).join('_');
      if (CARD_IMAGE_MAP[prefix]) {
        imgUrl = CARD_IMAGE_MAP[prefix];
        break;
      }
    }
  }

  // Fallback direct art check
  if (!imgUrl && cleanKey) {
    imgUrl = `/art/${cleanKey}.png`;
  }

  if (imgUrl) {
    const versionedUrl = imgUrl.includes('?') ? `${imgUrl}&${ART_VERSION}` : `${imgUrl}?${ART_VERSION}`;
    const alt = cardName || cardKey || 'Artwork';
    return `<img src="${versionedUrl}" alt="${alt}" class="art-img" loading="eager" decoding="sync" />`;
  }
  return null;
}

const preloadedUrls = new Set<string>();
export function preloadCardArtwork(keys?: string[]) {
  const targets = keys && keys.length > 0
    ? keys.map(k => CARD_IMAGE_MAP[k] || `/art/${k}.png`)
    : Array.from(new Set(Object.values(CARD_IMAGE_MAP)));
  targets.forEach(url => {
    const versioned = url.includes('?') ? `${url}&${ART_VERSION}` : `${url}?${ART_VERSION}`;
    if (preloadedUrls.has(versioned)) return;
    preloadedUrls.add(versioned);
    const img = new Image();
    img.decoding = 'async';
    img.src = versioned;
  });
}

export function getCardArtSvg(cardKey: string, cardName: string = '', directImageUrl?: string): string {
  return getCardArtImage(cardKey, cardName, directImageUrl) || '';
}
