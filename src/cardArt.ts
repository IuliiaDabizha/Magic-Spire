// Rich Vintage Fantasy Artwork Generator & Image Resolver for Magic Spire Cards

export const CARD_IMAGE_MAP: Record<string, string> = {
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
  archive_scholar: '/art/void_chronomancer.png',
  smite_the_wicked: '/art/smite_the_wicked.png',
  blood_frenzy: '/art/blood_frenzy_spell.png',
  blood_frenzy_spell: '/art/blood_frenzy_spell.png',
  chaos_strike: '/art/chaos_strike.png',

  // Burn, Poison, Wards, Charge Relics & Vault Unlocks
  cinder_spark: '/art/cinder_spark.png',
  venom_fang: '/art/venom_fang.png',
  purifying_elixir: '/art/mana_crystal.png',
  ash_elemental: '/art/ash_elemental.png',
  cinder_elemental: '/art/ash_elemental.png',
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
  risen_ghoul: '/art/ancient_lich.png',
  bone_wraith: '/art/void_chronomancer.png',
  spore_basilisk: '/art/plague_viper.png',
  venomfang_basilisk: '/art/plague_viper.png',
  caustic_slime: '/art/venom_hydra.png',
  plague_reaver: '/art/plague_alchemist.png',
  graveyard_banshee: '/art/vampire_nighthawk.png',
  mirror_construct: '/art/aegis_reactor.png',
  rune_sentinel: '/art/iron_shieldbearer.png',
  magma_golem: '/art/brass_automaton.png',
  abyssal_wyrm: '/art/ember_drake.png',
  goblin_bombardier: '/art/cinder_spark.png'
};

export const ART_VERSION = 'v=20261113_masterpiece_v4';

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
  const customImg = getCardArtImage(cardKey, cardName, directImageUrl);
  if (customImg) return customImg;

  switch (cardKey) {
    // --- MANA RAMP & EXPANSION ---
    case 'arcane_growth':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="ag_sky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#021424"/>
              <stop offset="100%" stop-color="#0a2a4a"/>
            </linearGradient>
            <linearGradient id="ag_stone" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#4a5568"/>
              <stop offset="50%" stop-color="#2d3748"/>
              <stop offset="100%" stop-color="#1a202c"/>
            </linearGradient>
          </defs>
          <rect width="200" height="130" fill="url(#ag_sky)"/>
          <!-- Megalithic Standing Stones -->
          <polygon points="35,35 55,30 62,125 30,125" fill="url(#ag_stone)" stroke="#718096" stroke-width="1.2"/>
          <polygon points="135,30 158,35 165,125 130,125" fill="url(#ag_stone)" stroke="#718096" stroke-width="1.2"/>
          <polygon points="80,20 118,20 124,125 76,125" fill="#1f2937" stroke="#94a3b8" stroke-width="1.5"/>
          <!-- Glowing Runes on Stones -->
          <path d="M 98 35 L 102 55 L 94 75 L 104 95" stroke="#38bdf8" stroke-width="2.5" fill="none" opacity="0.9"/>
          <circle cx="100" cy="45" r="4" fill="#7dd3fc"/>
          <!-- Leyline energetic river -->
          <path d="M 0 115 C 60 90, 140 125, 200 100" fill="none" stroke="#00f5d4" stroke-width="3.5" opacity="0.8"/>
          <path d="M 0 120 C 70 100, 130 130, 200 108" fill="none" stroke="#70e000" stroke-width="1.8" opacity="0.6"/>
        </svg>
      `;

    // --- SHIELDS & DEFENDERS (EACH HAS DISTINCT ARTWORK) ---
    case 'iron_shieldbearer':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="isb_bg" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stop-color="#1e293b"/>
              <stop offset="100%" stop-color="#020617"/>
            </radialGradient>
          </defs>
          <rect width="200" height="130" fill="url(#isb_bg)"/>
          <!-- Armored Dwarven Sentinel Silhouette behind Shield -->
          <path d="M 75 40 Q 100 25 125 40 L 130 70 L 70 70 Z" fill="#334155"/>
          <rect x="85" y="45" width="30" height="6" fill="#38bdf8" rx="2" opacity="0.9"/>
          <!-- Massive Spiked Heavy Iron Tower Shield -->
          <path d="M 50 25 Q 100 15 150 25 L 145 105 Q 100 128 55 105 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="3"/>
          <path d="M 60 32 Q 100 24 140 32 L 136 98 Q 100 118 64 98 Z" fill="#0f172a" stroke="#cbd5e1" stroke-width="1"/>
          <!-- Iron Boss & Spikes -->
          <circle cx="100" cy="65" r="16" fill="#475569" stroke="#f1f5f9" stroke-width="2"/>
          <polygon points="100,48 106,65 100,82 94,65" fill="#f8fafc"/>
          <circle cx="72" cy="42" r="3" fill="#cbd5e1"/>
          <circle cx="128" cy="42" r="3" fill="#cbd5e1"/>
          <circle cx="72" cy="88" r="3" fill="#cbd5e1"/>
          <circle cx="128" cy="88" r="3" fill="#cbd5e1"/>
        </svg>
      `;

    case 'stone_bulwark':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#0a0a0f"/>
          <!-- Monolithic Obsidian Rampart -->
          <polygon points="20,130 35,40 70,30 85,130" fill="#1c1917" stroke="#44403c" stroke-width="2"/>
          <polygon points="115,130 130,30 165,40 180,130" fill="#1c1917" stroke="#44403c" stroke-width="2"/>
          <polygon points="65,130 75,20 125,20 135,130" fill="#292524" stroke="#57534e" stroke-width="2.5"/>
          <!-- Glowing Rune Fissures -->
          <path d="M 85 40 L 100 55 L 90 75 L 110 90 L 100 115" stroke="#14b8a6" stroke-width="3" fill="none" opacity="0.9"/>
          <circle cx="100" cy="55" r="5" fill="#5eead4"/>
          <!-- Floating stone shards -->
          <polygon points="40,20 46,28 38,32 32,25" fill="#44403c"/>
          <polygon points="160,20 168,26 162,34 154,26" fill="#44403c"/>
        </svg>
      `;

    case 'treant_ancient':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#05140b"/>
          <!-- Gnarled Great Oak Trunk -->
          <path d="M 60 130 C 65 75, 45 45, 35 15 C 65 25, 90 35, 100 55 C 110 35, 135 25, 165 15 C 155 45, 135 75, 140 130 Z" fill="#2d1c0f" stroke="#54371e" stroke-width="3"/>
          <!-- Dense Foliage Canopy -->
          <circle cx="45" cy="22" r="28" fill="#14361e" opacity="0.9"/>
          <circle cx="100" cy="15" r="32" fill="#1c4728" opacity="0.9"/>
          <circle cx="155" cy="22" r="28" fill="#14361e" opacity="0.9"/>
          <!-- Glowing Amber Eyes in Bark -->
          <ellipse cx="88" cy="62" rx="5" ry="3" fill="#f59e0b"/>
          <ellipse cx="112" cy="62" rx="5" ry="3" fill="#f59e0b"/>
          <!-- Entangled Roots Wall -->
          <path d="M 20 120 Q 80 100 100 85 Q 120 100 180 120" fill="none" stroke="#54371e" stroke-width="5"/>
        </svg>
      `;

    case 'tower_aegis_spell':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#081026"/>
          <!-- High Spire Citadel in moonlight -->
          <polygon points="80,130 90,40 110,40 120,130" fill="#1e293b" stroke="#334155" stroke-width="2"/>
          <polygon points="75,40 100,10 125,40" fill="#334155" stroke="#64748b" stroke-width="1.5"/>
          <!-- Spherical Aegis Forcefield Dome -->
          <circle cx="100" cy="70" r="52" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.85"/>
          <circle cx="100" cy="70" r="44" fill="none" stroke="#7dd3fc" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.6"/>
          <!-- Energy Grid Hexagons -->
          <polygon points="100,50 110,56 110,68 100,74 90,68 90,56" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="1.2"/>
        </svg>
      `;

    case 'holy_barrier_spell':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="hb_glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fef08a" stop-opacity="0.9"/>
              <stop offset="50%" stop-color="#f59e0b" stop-opacity="0.4"/>
              <stop offset="100%" stop-color="#050510" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="200" height="130" fill="#090514"/>
          <circle cx="100" cy="65" r="58" fill="url(#hb_glow)"/>
          <!-- Radiant Angelic Wings -->
          <path d="M 100 65 Q 60 20 20 40 Q 50 75 100 80" fill="#fef08a" opacity="0.85" stroke="#fde047" stroke-width="1.5"/>
          <path d="M 100 65 Q 140 20 180 40 Q 150 75 100 80" fill="#fef08a" opacity="0.85" stroke="#fde047" stroke-width="1.5"/>
          <!-- Solar Halo Ring & Cross -->
          <circle cx="100" cy="65" r="22" fill="none" stroke="#ffffff" stroke-width="2.5"/>
          <line x1="100" y1="35" x2="100" y2="95" stroke="#fff" stroke-width="2"/>
          <line x1="70" y1="65" x2="130" y2="65" stroke="#fff" stroke-width="2"/>
        </svg>
      `;

    // --- CREATURES (EACH WITH DISTINCT GORGEOUS ARTWORK) ---
    case 'goblin_scout':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#0d110d"/>
          <!-- Cavern stalactites -->
          <polygon points="30,0 45,35 60,0" fill="#1c1917"/>
          <polygon points="120,0 135,45 150,0" fill="#1c1917"/>
          <!-- Crouched Goblin with green hood -->
          <ellipse cx="100" cy="68" rx="28" ry="24" fill="#2d5a27"/>
          <!-- Pointed Goblin Ears -->
          <polygon points="76,60 50,45 78,72" fill="#2d5a27" stroke="#166534" stroke-width="1.5"/>
          <polygon points="124,60 150,45 122,72" fill="#2d5a27" stroke="#166534" stroke-width="1.5"/>
          <!-- Piercing Yellow Eyes -->
          <ellipse cx="90" cy="64" rx="5" ry="3" fill="#facc15"/>
          <ellipse cx="110" cy="64" rx="5" ry="3" fill="#facc15"/>
          <!-- Dagger Blade -->
          <polygon points="115,85 145,105 138,110 110,90" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1"/>
        </svg>
      `;

    case 'goblin_berserker':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#1a0604"/>
          <!-- Fiery Embers Background -->
          <circle cx="100" cy="65" r="50" fill="rgba(239,68,68,0.2)"/>
          <!-- Muscular Orc/Goblin Silhouette -->
          <circle cx="100" cy="55" r="22" fill="#450a0a" stroke="#7f1d1d" stroke-width="2"/>
          <path d="M 70 120 Q 100 80 130 120 Z" fill="#290707"/>
          <!-- Horned War Helm -->
          <polygon points="85,42 65,20 90,38" fill="#d97706"/>
          <polygon points="115,42 135,20 110,38" fill="#d97706"/>
          <!-- Dual Flaming Battle Axes -->
          <line x1="55" y1="110" x2="70" y2="40" stroke="#78350f" stroke-width="3"/>
          <path d="M 50 40 Q 75 30 70 65 Q 45 60 50 40 Z" fill="#dc2626" stroke="#f97316" stroke-width="1.5"/>
          <line x1="145" y1="110" x2="130" y2="40" stroke="#78350f" stroke-width="3"/>
          <path d="M 150 40 Q 125 30 130 65 Q 155 60 150 40 Z" fill="#dc2626" stroke="#f97316" stroke-width="1.5"/>
        </svg>
      `;

    case 'elven_archer':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#041209"/>
          <!-- Mystical Forest Vines -->
          <path d="M 10 130 Q 30 50 15 0" stroke="#166534" stroke-width="2.5" fill="none"/>
          <path d="M 190 130 Q 170 50 185 0" stroke="#166534" stroke-width="2.5" fill="none"/>
          <!-- Hooded Elf Figure -->
          <path d="M 85 45 Q 100 30 115 45 L 120 85 L 80 85 Z" fill="#14532d"/>
          <!-- Curved Recurve Bow & Emerald Arrow -->
          <path d="M 125 25 Q 155 65 125 105" stroke="#b45309" stroke-width="3" fill="none"/>
          <line x1="125" y1="25" x2="125" y2="105" stroke="#cbd5e1" stroke-width="1"/>
          <!-- Drawn Arrow Glowing Green -->
          <line x1="90" y1="65" x2="155" y2="65" stroke="#4ade80" stroke-width="2.5"/>
          <polygon points="155,62 165,65 155,68" fill="#22c55e"/>
        </svg>
      `;

    case 'silvercoat_knight':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#0a121e"/>
          <!-- Royal Blue Pennant -->
          <polygon points="20,15 90,25 20,45" fill="#1d4ed8" opacity="0.8"/>
          <!-- Polished Silver Knight Helm & Visor -->
          <path d="M 85 40 Q 100 20 115 40 L 120 75 Q 100 85 80 75 Z" fill="#cbd5e1" stroke="#f8fafc" stroke-width="2"/>
          <line x1="90" y1="52" x2="110" y2="52" stroke="#1e293b" stroke-width="3"/>
          <line x1="100" y1="42" x2="100" y2="68" stroke="#94a3b8" stroke-width="1.5"/>
          <!-- Broadsword Gleam -->
          <polygon points="140,25 145,20 150,25 145,115" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.2"/>
        </svg>
      `;

    case 'royal_paladin':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="rp_gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="50%" stop-color="#ca8a04"/>
              <stop offset="100%" stop-color="#713f12"/>
            </linearGradient>
          </defs>
          <rect width="200" height="130" fill="#171008"/>
          <!-- Sunburst Aura -->
          <circle cx="100" cy="55" r="42" fill="none" stroke="#facc15" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.7"/>
          <!-- Gilded Helm with Crown Crest -->
          <path d="M 85 38 Q 100 18 115 38 L 120 75 Q 100 85 80 75 Z" fill="url(#rp_gold)" stroke="#fef08a" stroke-width="2"/>
          <polygon points="90,20 95,28 100,18 105,28 110,20 112,32 88,32" fill="#fef08a"/>
          <!-- Radiant Sun Greatsword -->
          <line x1="145" y1="15" x2="145" y2="115" stroke="#fef08a" stroke-width="4"/>
          <circle cx="145" cy="55" r="10" fill="#f59e0b" opacity="0.8"/>
        </svg>
      `;

    case 'deadly_recluse':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#08040d"/>
          <!-- Cobweb Strands -->
          <line x1="0" y1="0" x2="90" y2="60" stroke="#334155" stroke-width="1" opacity="0.6"/>
          <line x1="200" y1="0" x2="110" y2="60" stroke="#334155" stroke-width="1" opacity="0.6"/>
          <circle cx="100" cy="65" r="30" fill="none" stroke="#475569" stroke-width="0.8" opacity="0.4"/>
          <!-- Giant Spider Abdomen & Legs -->
          <ellipse cx="100" cy="75" rx="22" ry="26" fill="#180e29" stroke="#7e22ce" stroke-width="1.5"/>
          <circle cx="100" cy="48" r="14" fill="#2e1065"/>
          <!-- 4 Pairs of Angular Jointed Legs -->
          <path d="M 88 52 Q 60 30 35 55" stroke="#581c87" stroke-width="2.5" fill="none"/>
          <path d="M 88 58 Q 50 60 30 85" stroke="#581c87" stroke-width="2.5" fill="none"/>
          <path d="M 112 52 Q 140 30 165 55" stroke="#581c87" stroke-width="2.5" fill="none"/>
          <path d="M 112 58 Q 150 60 170 85" stroke="#581c87" stroke-width="2.5" fill="none"/>
          <!-- Glowing Crimson Eyes & Poison Fangs -->
          <circle cx="96" cy="45" r="2.5" fill="#ef4444"/>
          <circle cx="104" cy="45" r="2.5" fill="#ef4444"/>
          <polygon points="95,58 98,66 93,64" fill="#a855f7"/>
          <polygon points="105,58 102,66 107,64" fill="#a855f7"/>
        </svg>
      `;

    case 'wind_drake':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#04121e"/>
          <!-- Stormclouds and lightning -->
          <ellipse cx="70" cy="30" rx="45" ry="18" fill="#1e293b" opacity="0.7"/>
          <ellipse cx="140" cy="25" rx="55" ry="20" fill="#1e293b" opacity="0.7"/>
          <path d="M 130 30 L 125 50 L 135 55 L 120 75" stroke="#38bdf8" stroke-width="1.5" fill="none" opacity="0.8"/>
          <!-- Sleek Azure Winged Drake Soaring -->
          <path d="M 40 85 Q 100 65 160 45" stroke="#0284c7" stroke-width="4" fill="none"/>
          <path d="M 90 70 Q 75 15 130 35 Q 115 65 90 70 Z" fill="#0369a1" stroke="#38bdf8" stroke-width="1.5"/>
          <polygon points="160,45 175,42 165,52" fill="#38bdf8"/>
        </svg>
      `;

    case 'griffin_vanguard':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#1e1808"/>
          <!-- Sky sunrise glow -->
          <circle cx="100" cy="70" r="50" fill="rgba(251,191,36,0.15)"/>
          <!-- Majestic Griffin Eagle Head & Golden Beak -->
          <path d="M 80 80 Q 95 40 120 45 Q 140 50 145 65 L 130 85 Z" fill="#fef3c7"/>
          <polygon points="140,55 160,65 140,70" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>
          <!-- Broad Feathered Wings -->
          <path d="M 90 60 Q 60 15 25 35 Q 60 65 90 70" fill="#fde68a" stroke="#d97706" stroke-width="1.5"/>
          <circle cx="125" cy="55" r="3" fill="#1e293b"/>
        </svg>
      `;

    case 'vampire_nighthawk':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#080208"/>
          <!-- Blood Moon -->
          <circle cx="100" cy="50" r="34" fill="#991b1b" opacity="0.9"/>
          <!-- Leathery Bat Wings -->
          <path d="M 100 65 Q 60 20 20 45 Q 45 80 65 75 Q 85 85 100 70" fill="#180518" stroke="#4a044e" stroke-width="1.5"/>
          <path d="M 100 65 Q 140 20 180 45 Q 155 80 135 75 Q 115 85 100 70" fill="#180518" stroke="#4a044e" stroke-width="1.5"/>
          <!-- Vampire Lord Silhouette -->
          <circle cx="100" cy="58" r="14" fill="#1c0a1c"/>
          <circle cx="96" cy="56" r="2" fill="#ef4444"/>
          <circle cx="104" cy="56" r="2" fill="#ef4444"/>
        </svg>
      `;

    case 'serra_angel':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#0a1224"/>
          <!-- Heavenly Light Beams -->
          <polygon points="100,0 70,130 130,130" fill="rgba(255,255,255,0.12)"/>
          <!-- Feathered Angelic Wings -->
          <path d="M 100 60 Q 55 10 15 35 Q 50 85 100 75" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
          <path d="M 100 60 Q 145 10 185 35 Q 150 85 100 75" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
          <!-- Angel Figure & Halo -->
          <circle cx="100" cy="40" r="16" fill="none" stroke="#fde047" stroke-width="2"/>
          <path d="M 90 52 Q 100 45 110 52 L 115 105 L 85 105 Z" fill="#ffffff"/>
        </svg>
      `;

    case 'archangel_of_dawn':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#1a1005"/>
          <!-- Six Wings of Radiant Golden Fire -->
          <path d="M 100 60 Q 50 5 10 30 Q 50 75 100 70" fill="#fef08a" opacity="0.85" stroke="#eab308" stroke-width="1.5"/>
          <path d="M 100 60 Q 150 5 190 30 Q 150 75 100 70" fill="#fef08a" opacity="0.85" stroke="#eab308" stroke-width="1.5"/>
          <path d="M 100 65 Q 40 50 15 80 Q 55 100 100 80" fill="#fde047" opacity="0.7"/>
          <path d="M 100 65 Q 160 50 185 80 Q 145 100 100 80" fill="#fde047" opacity="0.7"/>
          <!-- Solar Lance -->
          <line x1="140" y1="5" x2="140" y2="125" stroke="#fff" stroke-width="3"/>
          <polygon points="135,15 140,0 145,15" fill="#fde047"/>
        </svg>
      `;

    case 'colossal_dreadmaw':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#0c180e"/>
          <!-- Primeval Fern Leaves -->
          <path d="M 20 130 Q 40 80 15 40" stroke="#166534" stroke-width="3" fill="none"/>
          <path d="M 180 130 Q 160 80 185 40" stroke="#166534" stroke-width="3" fill="none"/>
          <!-- Giant Dinosaur / Behemoth Jaws -->
          <path d="M 60 90 Q 75 40 125 45 L 165 60 L 135 85 L 160 95 L 115 110 Z" fill="#14532d" stroke="#15803d" stroke-width="2.5"/>
          <!-- Razor Teeth -->
          <polygon points="130,62 135,72 140,64 145,74 150,66" fill="#f8fafc"/>
          <circle cx="115" cy="55" r="4" fill="#facc15"/>
        </svg>
      `;

    case 'shivan_hellkite':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#1c0505"/>
          <!-- Volcano Crater Background -->
          <polygon points="0,130 45,95 100,120 155,90 200,130" fill="#450a0a"/>
          <!-- Torrential Dragonfire Breath -->
          <polygon points="120,60 190,35 200,85" fill="#f97316" opacity="0.85"/>
          <polygon points="125,60 180,45 190,75" fill="#fef08a" opacity="0.9"/>
          <!-- Fierce Red Dragon Head & Horns -->
          <path d="M 70 85 Q 90 45 130 55 L 115 80 Z" fill="#991b1b" stroke="#ef4444" stroke-width="2"/>
          <polygon points="95,45 70,25 90,48" fill="#7f1d1d"/>
          <polygon points="105,48 85,30 100,52" fill="#7f1d1d"/>
          <circle cx="108" cy="58" r="3" fill="#fef08a"/>
        </svg>
      `;

    case 'doomsday_colossus':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#090a0f"/>
          <!-- Thunder Clouds -->
          <path d="M 30 50 Q 70 20 110 50 Q 150 20 190 50" stroke="#38bdf8" stroke-width="1.5" fill="none" opacity="0.5"/>
          <!-- Ancient Titan Automaton Monolith -->
          <rect x="75" y="35" width="50" height="60" fill="#1e293b" stroke="#64748b" stroke-width="2.5"/>
          <!-- Glowing Power Core Eye -->
          <circle cx="100" cy="55" r="12" fill="#ef4444" stroke="#fca5a5" stroke-width="2"/>
          <line x1="85" y1="55" x2="115" y2="55" stroke="#fff" stroke-width="2"/>
          <!-- Heavy Pillar Fists -->
          <rect x="50" y="70" width="22" height="45" fill="#334155"/>
          <rect x="128" y="70" width="22" height="45" fill="#334155"/>
        </svg>
      `;

    case 'water_elemental':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#031526"/>
          <!-- Swirling Cresting Ocean Waves -->
          <path d="M 10 120 C 40 40, 80 120, 100 50 C 120 120, 160 40, 190 120 Z" fill="#0284c7" opacity="0.75"/>
          <path d="M 30 125 C 60 60, 90 110, 100 65 C 110 110, 140 60, 170 125 Z" fill="#38bdf8" opacity="0.85"/>
          <!-- Sea Foam Crest -->
          <circle cx="100" cy="45" r="10" fill="#e0f2fe"/>
          <circle cx="85" cy="55" r="6" fill="#e0f2fe"/>
          <circle cx="115" cy="55" r="6" fill="#e0f2fe"/>
        </svg>
      `;

    case 'sun_titan':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="st_sun" cx="50%" cy="35%" r="50%">
              <stop offset="0%" stop-color="#fffbeb"/>
              <stop offset="30%" stop-color="#fde047"/>
              <stop offset="70%" stop-color="#d97706"/>
              <stop offset="100%" stop-color="#451a03"/>
            </radialGradient>
          </defs>
          <rect width="200" height="130" fill="#1c1006"/>
          <!-- Solar Halo -->
          <circle cx="100" cy="40" r="38" fill="url(#st_sun)" opacity="0.85"/>
          <!-- Mountains below -->
          <polygon points="0,130 50,75 100,130" fill="#292524"/>
          <polygon points="100,130 155,80 200,130" fill="#1c1917"/>
          <polygon points="40,130 100,60 160,130" fill="#44403c"/>
          <!-- Radiant Solar Titan silhouette with crown & hammer -->
          <polygon points="85,35 100,15 115,35 110,65 90,65" fill="#fbbf24" stroke="#ffffff" stroke-width="1.5"/>
          <polygon points="75,60 125,60 135,110 65,110" fill="#d97706" stroke="#fef08a" stroke-width="2"/>
          <!-- Sun Hammer raised high -->
          <line x1="120" y1="75" x2="165" y2="25" stroke="#f59e0b" stroke-width="4"/>
          <polygon points="155,15 175,35 160,50 140,30" fill="#fde047" stroke="#ffffff" stroke-width="2"/>
          <circle cx="158" cy="32" r="6" fill="#ffffff"/>
        </svg>
      `;

    case 'ancient_lich':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="al_glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#34d399" stop-opacity="0.9"/>
              <stop offset="50%" stop-color="#059669" stop-opacity="0.4"/>
              <stop offset="100%" stop-color="#022c22" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="200" height="130" fill="#04090b"/>
          <!-- Gothic crypt columns -->
          <rect x="15" y="10" width="16" height="120" fill="#0f172a" stroke="#334155"/>
          <rect x="169" y="10" width="16" height="120" fill="#0f172a" stroke="#334155"/>
          <!-- Necrotic Soulfire Aura -->
          <circle cx="100" cy="65" r="48" fill="url(#al_glow)"/>
          <!-- Shrouded Robes -->
          <polygon points="100,28 142,75 136,130 64,130 58,75" fill="#0f0717" stroke="#6b21a8" stroke-width="2"/>
          <!-- Crown of Spikes -->
          <polygon points="85,32 90,14 96,26 100,10 104,26 110,14 115,32" fill="#d97706" stroke="#fbbf24" stroke-width="1.2"/>
          <!-- Skull & Emerald Soul Eyes -->
          <ellipse cx="100" cy="46" rx="16" ry="18" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>
          <circle cx="94" cy="44" r="3.5" fill="#10b981"/>
          <circle cx="106" cy="44" r="3.5" fill="#10b981"/>
          <circle cx="94" cy="44" r="1.5" fill="#ffffff"/>
          <circle cx="106" cy="44" r="1.5" fill="#ffffff"/>
          <!-- Soul Siphon tendrils -->
          <path d="M 60 70 Q 75 50 90 60" stroke="#10b981" stroke-width="2" fill="none"/>
          <path d="M 140 70 Q 125 50 110 60" stroke="#10b981" stroke-width="2" fill="none"/>
        </svg>
      `;

    // --- SPELLS & COMBAT MAGIC ---
    case 'lightning_bolt':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#05081c"/>
          <polygon points="100,0 85,45 105,48 75,95 115,92 88,130 135,68 110,65 130,25" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="100" cy="65" r="40" fill="rgba(56,189,248,0.2)"/>
        </svg>
      `;

    case 'fireball':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#140402"/>
          <!-- Plasma flame tail -->
          <path d="M 20 65 Q 60 30 100 65 Q 60 100 20 65 Z" fill="#dc2626"/>
          <circle cx="120" cy="65" r="32" fill="#ea580c"/>
          <circle cx="125" cy="65" r="22" fill="#facc15"/>
          <circle cx="130" cy="65" r="12" fill="#ffffff"/>
        </svg>
      `;

    case 'meteor_strike':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#0f0505"/>
          <!-- Atmospheric Entry Re-entry Trail -->
          <polygon points="20,0 150,110 130,125 0,15" fill="#f97316" opacity="0.85"/>
          <polygon points="40,0 140,105 125,120 15,10" fill="#fef08a"/>
          <!-- Burning Cosmic Asteroid -->
          <circle cx="145" cy="105" r="22" fill="#7f1d1d" stroke="#ea580c" stroke-width="3"/>
          <circle cx="145" cy="105" r="12" fill="#f97316"/>
        </svg>
      `;

    case 'giant_growth':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#041407"/>
          <!-- Giant Sprouting Magical Oak Shoot -->
          <path d="M 100 130 Q 95 80 100 35" stroke="#15803d" stroke-width="7" fill="none"/>
          <path d="M 100 70 Q 60 50 50 30 Q 80 40 100 60" fill="#22c55e" stroke="#16a34a" stroke-width="1.5"/>
          <path d="M 100 50 Q 140 30 150 10 Q 120 20 100 40" fill="#22c55e" stroke="#16a34a" stroke-width="1.5"/>
          <circle cx="100" cy="30" r="10" fill="#86efac"/>
        </svg>
      `;

    case 'doom_blade':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#050208"/>
          <!-- Cursed Black Blade -->
          <polygon points="40,115 155,18 165,22 50,125" fill="#0f172a" stroke="#a855f7" stroke-width="2"/>
          <path d="M 80 75 Q 120 35 155 18" stroke="#c084fc" stroke-width="2" fill="none"/>
          <!-- Necrotic energy tendrils -->
          <circle cx="155" cy="20" r="8" fill="#581c87"/>
          <circle cx="155" cy="20" r="3" fill="#f3e8ff"/>
        </svg>
      `;

    case 'blizzard':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#071927"/>
          <!-- Swirling Frost Crystals -->
          <path d="M 20 30 Q 100 15 180 35" stroke="#bae6fd" stroke-width="2" fill="none" opacity="0.8"/>
          <path d="M 10 70 Q 90 95 190 65" stroke="#7dd3fc" stroke-width="3" fill="none" opacity="0.85"/>
          <path d="M 30 110 Q 110 85 180 115" stroke="#38bdf8" stroke-width="2" fill="none" opacity="0.7"/>
          <!-- Giant Snowflake Core -->
          <line x1="100" y1="40" x2="100" y2="90" stroke="#fff" stroke-width="2.5"/>
          <line x1="75" y1="65" x2="125" y2="65" stroke="#fff" stroke-width="2.5"/>
          <line x1="82" y1="47" x2="118" y2="83" stroke="#fff" stroke-width="2"/>
          <line x1="82" y1="83" x2="118" y2="47" stroke="#fff" stroke-width="2"/>
        </svg>
      `;

    case 'wrath_of_god':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#140802"/>
          <!-- Divine Pillar of Cleansing Retribution -->
          <polygon points="75,0 125,0 145,130 55,130" fill="#fef08a" opacity="0.85"/>
          <polygon points="90,0 110,0 120,130 80,130" fill="#ffffff"/>
          <!-- Shattered Ground Shockwave -->
          <ellipse cx="100" cy="115" rx="75" ry="12" fill="none" stroke="#f59e0b" stroke-width="3"/>
        </svg>
      `;

    case 'glorious_anthem':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#160d04"/>
          <!-- Cathedral Rose Window & Solar Aureole -->
          <circle cx="100" cy="65" r="48" fill="none" stroke="#d97706" stroke-width="3"/>
          <circle cx="100" cy="65" r="38" fill="none" stroke="#f59e0b" stroke-width="1.5"/>
          <line x1="100" y1="17" x2="100" y2="113" stroke="#fef08a" stroke-width="2"/>
          <line x1="52" y1="65" x2="148" y2="65" stroke="#fef08a" stroke-width="2"/>
          <circle cx="100" cy="65" r="16" fill="#fef08a" opacity="0.8"/>
        </svg>
      `;

    case 'tome_of_secrets':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#080718"/>
          <!-- Arcane aura -->
          <circle cx="100" cy="65" r="48" fill="rgba(147,51,234,0.2)"/>
          <!-- Floating Open Spellbook -->
          <path d="M 100 85 Q 70 80 40 90 L 45 45 Q 70 40 100 48 Z" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
          <path d="M 100 85 Q 130 80 160 90 L 155 45 Q 130 40 100 48 Z" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
          <!-- Runes floating from parchment -->
          <text x="65" y="65" fill="#9333ea" font-size="12" font-family="serif">✦</text>
          <text x="125" y="65" fill="#3b82f6" font-size="12" font-family="serif">✧</text>
          <circle cx="100" cy="40" r="6" fill="#38bdf8"/>
        </svg>
      `;

    case 'smite_the_wicked':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#171204"/>
          <!-- Celestial Solar Bolt -->
          <polygon points="100,0 106,60 125,65 95,130 102,80 82,75" fill="#fde047" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="100" cy="65" r="42" fill="rgba(253,224,71,0.25)"/>
        </svg>
      `;

    case 'blood_frenzy_spell':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#150303"/>
          <!-- Crossed Jagged Ritual Daggers -->
          <line x1="50" y1="20" x2="150" y2="110" stroke="#7f1d1d" stroke-width="4"/>
          <line x1="150" y1="20" x2="50" y2="110" stroke="#7f1d1d" stroke-width="4"/>
          <polygon points="45,25 55,15 155,105 145,115" fill="#dc2626"/>
          <!-- Floating Crimson Blood Orbs -->
          <circle cx="100" cy="40" r="8" fill="#ef4444" stroke="#fca5a5" stroke-width="1.5"/>
          <circle cx="75" cy="75" r="6" fill="#b91c1c"/>
          <circle cx="125" cy="75" r="6" fill="#b91c1c"/>
        </svg>
      `;

    case 'chaos_strike':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#12020a"/>
          <!-- Swirling Chaotic Vortex -->
          <path d="M 30 110 Q 100 10 170 110" stroke="#d946ef" stroke-width="3" fill="none" opacity="0.85"/>
          <path d="M 20 60 Q 100 120 180 60" stroke="#ef4444" stroke-width="3" fill="none" opacity="0.85"/>
          <circle cx="100" cy="65" r="18" fill="#dc2626"/>
          <circle cx="100" cy="65" r="8" fill="#fde047"/>
        </svg>
      `;

    default:
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#0f172a"/>
          <circle cx="100" cy="65" r="32" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.6"/>
          <polygon points="100,45 116,65 100,85 84,65" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
          <circle cx="100" cy="65" r="4" fill="#38bdf8"/>
        </svg>
      `;
  }
}
