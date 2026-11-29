// Rich Vintage Fantasy SVG Artwork Generator for Magic Spire Cards

export function getCardArtSvg(cardKey: string, _cardName: string = ''): string {
  switch (cardKey) {
    // --- MANA RAMP & EXPANSION ---
    case 'mana_crystal':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="mc_glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#48cae4" stop-opacity="0.9"/>
              <stop offset="60%" stop-color="#023e8a" stop-opacity="0.4"/>
              <stop offset="100%" stop-color="#03071e" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="mc_crystal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ade8f8"/>
              <stop offset="40%" stop-color="#00b4d8"/>
              <stop offset="80%" stop-color="#0077b6"/>
              <stop offset="100%" stop-color="#03045e"/>
            </linearGradient>
          </defs>
          <rect width="200" height="130" fill="#060913"/>
          <circle cx="100" cy="65" r="58" fill="url(#mc_glow)"/>
          <!-- Arcane Runes circle -->
          <circle cx="100" cy="65" r="42" fill="none" stroke="#48cae4" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.6"/>
          <circle cx="100" cy="65" r="50" fill="none" stroke="#90e0ef" stroke-width="0.8" opacity="0.4"/>
          <!-- Crystal Shards -->
          <polygon points="100,20 120,62 100,108 80,62" fill="url(#mc_crystal)" stroke="#caf0f8" stroke-width="1.5"/>
          <polygon points="100,20 100,108 80,62" fill="#0096c7" opacity="0.65"/>
          <polygon points="100,20 120,62 100,108" fill="#caf0f8" opacity="0.35"/>
          <!-- Secondary Crystals -->
          <polygon points="68,52 82,75 72,95 58,72" fill="#0077b6" opacity="0.75" stroke="#90e0ef" stroke-width="1"/>
          <polygon points="132,52 146,72 136,95 122,75" fill="#0077b6" opacity="0.75" stroke="#90e0ef" stroke-width="1"/>
          <!-- Sparkles -->
          <circle cx="95" cy="40" r="1.5" fill="#fff"/>
          <circle cx="105" cy="80" r="1.5" fill="#fff"/>
        </svg>
      `;

    case 'aether_surge':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="as_bg" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stop-color="#7209b7"/>
              <stop offset="50%" stop-color="#3a0ca3"/>
              <stop offset="100%" stop-color="#05051a"/>
            </radialGradient>
          </defs>
          <rect width="200" height="130" fill="url(#as_bg)"/>
          <!-- Swirling vortex lines -->
          <path d="M 20 110 Q 70 30 100 65 T 180 20" fill="none" stroke="#4cc9f0" stroke-width="2.5" opacity="0.85"/>
          <path d="M 30 120 Q 80 40 110 75 T 170 30" fill="none" stroke="#f72585" stroke-width="1.5" opacity="0.75"/>
          <path d="M 10 70 Q 100 20 100 65 Q 100 110 190 60" fill="none" stroke="#b5179e" stroke-width="2" opacity="0.6"/>
          <!-- Starburst core -->
          <circle cx="100" cy="65" r="18" fill="#4cc9f0" opacity="0.8"/>
          <circle cx="100" cy="65" r="8" fill="#ffffff"/>
          <line x1="100" y1="25" x2="100" y2="105" stroke="#fff" stroke-width="1.5" opacity="0.9"/>
          <line x1="60" y1="65" x2="140" y2="65" stroke="#fff" stroke-width="1.5" opacity="0.9"/>
        </svg>
      `;

    case 'arcane_growth':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#0d1b2a"/>
          <!-- Megalithic Standing Stones -->
          <polygon points="40,40 55,35 60,120 35,120" fill="#1b263b" stroke="#415a77" stroke-width="1.5"/>
          <polygon points="140,35 155,40 160,120 135,120" fill="#1b263b" stroke="#415a77" stroke-width="1.5"/>
          <polygon points="85,25 115,25 120,120 80,120" fill="#243048" stroke="#415a77" stroke-width="1.5"/>
          <!-- Glowing Runes on Stones -->
          <line x1="95" y1="40" x2="105" y2="55" stroke="#00f5d4" stroke-width="2" opacity="0.85"/>
          <circle cx="100" cy="70" r="5" fill="none" stroke="#00f5d4" stroke-width="1.8" opacity="0.85"/>
          <!-- Leyline energetic river -->
          <path d="M 0 115 C 60 95, 140 125, 200 105" fill="none" stroke="#00f5d4" stroke-width="3" opacity="0.7"/>
          <path d="M 0 120 C 70 105, 130 130, 200 112" fill="none" stroke="#70e000" stroke-width="1.5" opacity="0.5"/>
        </svg>
      `;

    // --- SHIELDS & DEFENDERS ---
    case 'iron_shield_spell':
    case 'iron_shieldbearer':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="is_metal" cx="45%" cy="40%" r="55%">
              <stop offset="0%" stop-color="#94a3b8"/>
              <stop offset="50%" stop-color="#475569"/>
              <stop offset="100%" stop-color="#1e293b"/>
            </radialGradient>
            <linearGradient id="is_gold_trim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="50%" stop-color="#ca8a04"/>
              <stop offset="100%" stop-color="#713f12"/>
            </linearGradient>
          </defs>
          <rect width="200" height="130" fill="#0f172a"/>
          <!-- Castle Wall rampart background -->
          <rect x="0" y="85" width="200" height="45" fill="#1e293b"/>
          <line x1="0" y1="85" x2="200" y2="85" stroke="#334155" stroke-width="2"/>
          <!-- Spiked Tower Shield -->
          <path d="M 100 18 Q 145 22 145 68 Q 145 105 100 122 Q 55 105 55 68 Q 55 22 100 18 Z" fill="url(#is_metal)" stroke="url(#is_gold_trim)" stroke-width="3.5"/>
          <!-- Shield Cross Embossing -->
          <path d="M 100 24 L 100 115" stroke="url(#is_gold_trim)" stroke-width="2.5" opacity="0.8"/>
          <path d="M 65 55 L 135 55" stroke="url(#is_gold_trim)" stroke-width="2.5" opacity="0.8"/>
          <!-- Central Iron Boss / Spike -->
          <circle cx="100" cy="55" r="10" fill="#334155" stroke="#facc15" stroke-width="2"/>
          <polygon points="100,43 104,55 100,67 96,55" fill="#fef08a"/>
          <!-- Rivets -->
          <circle cx="68" cy="35" r="2" fill="#facc15"/>
          <circle cx="132" cy="35" r="2" fill="#facc15"/>
          <circle cx="68" cy="85" r="2" fill="#facc15"/>
          <circle cx="132" cy="85" r="2" fill="#facc15"/>
        </svg>
      `;

    case 'tower_aegis_spell':
    case 'stone_bulwark':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#0a0f1d"/>
          <!-- Ancient Fortress gate & Stone ramparts -->
          <path d="M 20 130 L 20 50 L 50 30 L 70 50 L 70 130 Z" fill="#1f293d" stroke="#334155" stroke-width="2"/>
          <path d="M 130 130 L 130 50 L 150 30 L 180 50 L 180 130 Z" fill="#1f293d" stroke="#334155" stroke-width="2"/>
          <rect x="70" y="60" width="60" height="70" fill="#131b2e" stroke="#475569" stroke-width="2"/>
          <!-- Aegis Energy Dome Barrier -->
          <path d="M 30 120 C 30 20, 170 20, 170 120" fill="none" stroke="#38bdf8" stroke-width="3.5" opacity="0.85"/>
          <path d="M 45 120 C 45 35, 155 35, 155 120" fill="none" stroke="#7dd3fc" stroke-width="1.8" opacity="0.5"/>
          <!-- Protective Runes -->
          <circle cx="100" cy="50" r="14" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="3 3"/>
          <polygon points="100,40 108,55 92,55" fill="#38bdf8" opacity="0.75"/>
        </svg>
      `;

    case 'treant_ancient':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#09180f"/>
          <!-- Gnarled Great Oak Trunk -->
          <path d="M 60 130 C 65 80, 50 50, 40 10 C 70 25, 90 40, 100 60 C 110 40, 130 25, 160 10 C 150 50, 135 80, 140 130 Z" fill="#2d1e12" stroke="#543d2b" stroke-width="2.5"/>
          <!-- Dense Foliage Canopy -->
          <circle cx="50" cy="25" r="30" fill="#14361e" opacity="0.9"/>
          <circle cx="100" cy="18" r="35" fill="#1c4728" opacity="0.9"/>
          <circle cx="150" cy="25" r="30" fill="#14361e" opacity="0.9"/>
          <!-- Glowing Amber Eyes in Bark -->
          <ellipse cx="88" cy="65" rx="5" ry="3" fill="#f59e0b"/>
          <ellipse cx="112" cy="65" rx="5" ry="3" fill="#f59e0b"/>
          <!-- Heavy Interlaced Root Barricade -->
          <path d="M 30 130 Q 70 95 100 125 T 170 130" fill="none" stroke="#785336" stroke-width="6"/>
          <path d="M 20 120 Q 80 110 100 95 Q 120 110 180 120" fill="none" stroke="#543d2b" stroke-width="4.5"/>
        </svg>
      `;

    case 'holy_barrier_spell':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="hb_sun" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stop-color="#fffbeb"/>
              <stop offset="35%" stop-color="#fef08a"/>
              <stop offset="70%" stop-color="#eab308"/>
              <stop offset="100%" stop-color="#1e1b4b"/>
            </radialGradient>
          </defs>
          <rect width="200" height="130" fill="#0f0e26"/>
          <circle cx="100" cy="55" r="65" fill="url(#hb_sun)" opacity="0.8"/>
          <!-- Cathedral Stained Glass Arch -->
          <path d="M 50 130 L 50 60 Q 100 15 150 60 L 150 130" fill="none" stroke="#facc15" stroke-width="3"/>
          <line x1="100" y1="20" x2="100" y2="130" stroke="#facc15" stroke-width="1.8"/>
          <line x1="50" y1="60" x2="150" y2="60" stroke="#facc15" stroke-width="1.8"/>
          <!-- Holy Cross & Rays -->
          <polygon points="100,32 103,45 116,45 105,53 109,66 100,58 91,66 95,53 84,45 97,45" fill="#ffffff"/>
        </svg>
      `;

    // --- CREATURES ---
    case 'goblin_scout':
    case 'goblin_berserker':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#2b0d0d"/>
          <!-- Cavern stalactites -->
          <polygon points="15,0 25,30 35,0" fill="#1a0606"/>
          <polygon points="70,0 80,45 90,0" fill="#1a0606"/>
          <polygon points="140,0 150,35 160,0" fill="#1a0606"/>
          <!-- Goblin Face in Shadow -->
          <circle cx="100" cy="70" r="28" fill="#3f6212" stroke="#1e293b" stroke-width="2"/>
          <!-- Long Pointy Goblin Ears -->
          <polygon points="75,65 30,50 75,78" fill="#4d7c0f" stroke="#1e293b" stroke-width="1.5"/>
          <polygon points="125,65 170,50 125,78" fill="#4d7c0f" stroke="#1e293b" stroke-width="1.5"/>
          <!-- Glowing Yellow Eyes -->
          <ellipse cx="90" cy="68" rx="6" ry="4" fill="#facc15"/>
          <circle cx="90" cy="68" r="2.5" fill="#991b1b"/>
          <ellipse cx="110" cy="68" rx="6" ry="4" fill="#facc15"/>
          <circle cx="110" cy="68" r="2.5" fill="#991b1b"/>
          <!-- Sharp Teeth Grin -->
          <path d="M 85 82 Q 100 95 115 82" stroke="#1a0606" stroke-width="3" fill="none"/>
          <polygon points="88,82 92,89 96,82" fill="#fff"/>
          <polygon points="104,82 108,89 112,82" fill="#fff"/>
          <!-- Jagged Dagger / Axe -->
          <path d="M 140 125 L 165 65 L 175 68 L 145 128 Z" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/>
          <line x1="135" y1="120" x2="150" y2="135" stroke="#713f12" stroke-width="4"/>
        </svg>
      `;

    case 'elven_archer':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#061a14"/>
          <!-- Moon in deep forest -->
          <circle cx="150" cy="35" r="22" fill="#ecfccb" opacity="0.7"/>
          <!-- Forest Pine Silhouettes -->
          <polygon points="30,130 50,40 70,130" fill="#0f2e24"/>
          <polygon points="130,130 150,55 170,130" fill="#0f2e24"/>
          <!-- Drawn Longbow & Silver Arrow -->
          <path d="M 80 25 Q 125 65 80 110" fill="none" stroke="#d97706" stroke-width="3.5"/>
          <line x1="80" y1="25" x2="80" y2="110" stroke="#f1f5f9" stroke-width="1.2"/>
          <!-- Silver Arrow -->
          <line x1="65" y1="65" x2="135" y2="65" stroke="#f8fafc" stroke-width="2.5"/>
          <polygon points="135,60 145,65 135,70" fill="#38bdf8"/>
          <!-- Fletching -->
          <polygon points="65,65 58,60 55,65 58,70" fill="#22c55e"/>
        </svg>
      `;

    case 'silvercoat_knight':
    case 'royal_paladin':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#141829"/>
          <!-- Knight Close Helm & Blue Plume -->
          <path d="M 90 25 C 80 5, 120 5, 110 25" fill="none" stroke="#3b82f6" stroke-width="7" stroke-linecap="round"/>
          <polygon points="85,30 115,30 120,65 100,85 80,65" fill="#94a3b8" stroke="#f8fafc" stroke-width="2"/>
          <!-- Helm Visor Slit -->
          <line x1="88" y1="52" x2="112" y2="52" stroke="#0f172a" stroke-width="4"/>
          <!-- Crossed Broadswords behind -->
          <line x1="45" y1="20" x2="155" y2="115" stroke="#e2e8f0" stroke-width="3.5"/>
          <line x1="155" y1="20" x2="45" y2="115" stroke="#e2e8f0" stroke-width="3.5"/>
          <!-- Golden Cross Guards -->
          <line x1="60" y1="30" x2="75" y2="45" stroke="#eab308" stroke-width="5"/>
          <line x1="140" y1="30" x2="125" y2="45" stroke="#eab308" stroke-width="5"/>
          <!-- Knight Crest Shield -->
          <polygon points="100,75 118,90 100,120 82,90" fill="#1d4ed8" stroke="#eab308" stroke-width="2"/>
        </svg>
      `;

    case 'deadly_recluse':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#120c1a"/>
          <!-- Spider Web Backdrop -->
          <line x1="0" y1="0" x2="200" y2="130" stroke="#334155" stroke-width="1"/>
          <line x1="200" y1="0" x2="0" y2="130" stroke="#334155" stroke-width="1"/>
          <circle cx="100" cy="65" r="45" fill="none" stroke="#475569" stroke-width="0.8"/>
          <!-- Giant Recluse Body -->
          <ellipse cx="100" cy="80" rx="20" ry="24" fill="#09090b" stroke="#a855f7" stroke-width="2"/>
          <ellipse cx="100" cy="50" rx="12" ry="10" fill="#18181b" stroke="#a855f7" stroke-width="1.5"/>
          <!-- Venomous Red/Purple Mark -->
          <polygon points="100,70 106,85 94,85" fill="#ef4444"/>
          <!-- 8 Creepy Jointed Legs -->
          <path d="M 90 50 Q 50 30 30 55" fill="none" stroke="#2e1065" stroke-width="3.5"/>
          <path d="M 90 55 Q 40 55 25 75" fill="none" stroke="#2e1065" stroke-width="3.5"/>
          <path d="M 90 60 Q 45 85 35 110" fill="none" stroke="#2e1065" stroke-width="3.5"/>
          <path d="M 110 50 Q 150 30 170 55" fill="none" stroke="#2e1065" stroke-width="3.5"/>
          <path d="M 110 55 Q 160 55 175 75" fill="none" stroke="#2e1065" stroke-width="3.5"/>
          <path d="M 110 60 Q 155 85 165 110" fill="none" stroke="#2e1065" stroke-width="3.5"/>
          <!-- Poison Drips -->
          <circle cx="96" cy="42" r="1.8" fill="#22c55e"/>
          <circle cx="104" cy="42" r="1.8" fill="#22c55e"/>
        </svg>
      `;

    case 'wind_drake':
    case 'griffin_vanguard':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="wd_sky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#0284c7"/>
              <stop offset="60%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#e0f2fe"/>
            </linearGradient>
          </defs>
          <rect width="200" height="130" fill="url(#wd_sky)"/>
          <!-- Mountain Peaks in Cloud -->
          <polygon points="0,130 50,80 100,130" fill="#475569"/>
          <polygon points="80,130 140,65 200,130" fill="#334155"/>
          <polygon points="125,65 140,65 145,80" fill="#fff"/>
          <!-- Soaring Flying Drake Silhouette -->
          <path d="M 100 45 Q 60 25 30 35 Q 65 55 90 52 L 100 70 L 110 52 Q 135 55 170 35 Q 140 25 100 45 Z" fill="#0f172a" stroke="#0284c7" stroke-width="1.5"/>
          <!-- Tail with Fin -->
          <path d="M 100 70 Q 100 95 115 105" fill="none" stroke="#0f172a" stroke-width="3.5"/>
          <polygon points="115,105 125,100 120,112" fill="#0284c7"/>
        </svg>
      `;

    case 'vampire_nighthawk':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#130717"/>
          <!-- Blood Red Full Moon -->
          <circle cx="100" cy="55" r="42" fill="#991b1b" stroke="#ef4444" stroke-width="2"/>
          <circle cx="100" cy="55" r="38" fill="#7f1d1d" opacity="0.6"/>
          <!-- Gothic Spire Castle Towers -->
          <polygon points="30,130 40,60 50,130" fill="#09050d"/>
          <polygon points="150,130 160,60 170,130" fill="#09050d"/>
          <!-- Bat-winged Vampire Silhouette -->
          <path d="M 100 50 Q 75 30 45 40 Q 60 65 75 60 Q 80 75 90 65 L 100 85 L 110 65 Q 120 75 125 60 Q 140 65 155 40 Q 125 30 100 50 Z" fill="#020105"/>
          <!-- Crimson Vampire Eyes -->
          <circle cx="97" cy="52" r="1.8" fill="#f43f5e"/>
          <circle cx="103" cy="52" r="1.8" fill="#f43f5e"/>
          <!-- Rapier Gleam -->
          <line x1="95" y1="80" x2="80" y2="115" stroke="#f1f5f9" stroke-width="2"/>
        </svg>
      `;

    case 'serra_angel':
    case 'archangel_of_dawn':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="sa_halo" cx="50%" cy="30%" r="50%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="50%" stop-color="#f59e0b" stop-opacity="0.6"/>
              <stop offset="100%" stop-color="#451a03" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="200" height="130" fill="#1c1917"/>
          <circle cx="100" cy="40" r="50" fill="url(#sa_halo)"/>
          <!-- Majestic Seraph Wings -->
          <path d="M 100 55 C 60 15, 20 20, 10 55 C 35 65, 60 70, 90 70 Z" fill="#f8fafc" stroke="#facc15" stroke-width="2"/>
          <path d="M 100 55 C 140 15, 180 20, 190 55 C 165 65, 140 70, 110 70 Z" fill="#f8fafc" stroke="#facc15" stroke-width="2"/>
          <!-- Golden Halo -->
          <ellipse cx="100" cy="30" rx="18" ry="6" fill="none" stroke="#facc15" stroke-width="2.5"/>
          <!-- Angelic Figure with Sword of Dawn -->
          <polygon points="95,40 105,40 108,105 92,105" fill="#fef9c3"/>
          <line x1="100" y1="35" x2="100" y2="120" stroke="#facc15" stroke-width="2.5"/>
          <line x1="90" y1="55" x2="110" y2="55" stroke="#facc15" stroke-width="2.5"/>
        </svg>
      `;

    case 'shivan_hellkite':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="sh_fire" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#dc2626"/>
              <stop offset="50%" stop-color="#ea580c"/>
              <stop offset="100%" stop-color="#7c2d12"/>
            </linearGradient>
          </defs>
          <rect width="200" height="130" fill="#1f0a0a"/>
          <!-- Volcano Crater -->
          <polygon points="10,130 80,75 120,75 190,130" fill="#450a0a"/>
          <ellipse cx="100" cy="75" rx="20" ry="6" fill="#f97316"/>
          <!-- Elder Dragon Head & Neck -->
          <path d="M 40 110 Q 70 80 90 55 L 125 45 L 140 50 L 120 62 L 95 75 Z" fill="url(#sh_fire)" stroke="#fbbf24" stroke-width="2"/>
          <!-- Horns and Frill -->
          <polygon points="90,52 80,30 95,45" fill="#7f1d1d" stroke="#fbbf24" stroke-width="1.5"/>
          <polygon points="105,48 100,22 110,42" fill="#7f1d1d" stroke="#fbbf24" stroke-width="1.5"/>
          <!-- Giant Horned Wings -->
          <path d="M 70 80 Q 20 20 80 15 Q 60 50 70 80" fill="#991b1b" stroke="#ea580c" stroke-width="2"/>
          <!-- Torrent of Dragonfire Breath -->
          <path d="M 135 52 Q 170 45 195 40 Q 175 65 135 58 Z" fill="#fbbf24"/>
          <circle cx="170" cy="48" r="8" fill="#ea580c" opacity="0.8"/>
        </svg>
      `;

    case 'colossal_dreadmaw':
    case 'doomsday_colossus':
    case 'water_elemental':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#0f172a"/>
          <!-- Primeval Jungle / Ruin backdrop -->
          <polygon points="20,130 50,70 80,130" fill="#14532d"/>
          <polygon points="120,130 150,70 180,130" fill="#14532d"/>
          <!-- Massive Colossus Monolith Head -->
          <rect x="75" y="30" width="50" height="65" rx="8" fill="#334155" stroke="#64748b" stroke-width="3"/>
          <!-- Ancient Rune Eyes -->
          <rect x="85" y="48" width="10" height="8" rx="2" fill="#38bdf8"/>
          <rect x="105" y="48" width="10" height="8" rx="2" fill="#38bdf8"/>
          <!-- Colossus Chest with Glowing Core -->
          <path d="M 60 95 L 140 95 L 155 130 L 45 130 Z" fill="#1e293b" stroke="#475569" stroke-width="3"/>
          <circle cx="100" cy="115" r="10" fill="#0284c7" stroke="#38bdf8" stroke-width="2"/>
        </svg>
      `;

    // --- SPELLS ---
    case 'lightning_bolt':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#090d16"/>
          <!-- Dark Storm Clouds -->
          <circle cx="50" cy="20" r="35" fill="#1e293b"/>
          <circle cx="100" cy="15" r="40" fill="#0f172a"/>
          <circle cx="150" cy="20" r="35" fill="#1e293b"/>
          <!-- Jagged Lightning Bolt Fork -->
          <polygon points="115,5 95,50 110,50 80,125 102,68 88,68" fill="#facc15" stroke="#ffffff" stroke-width="1.8"/>
          <!-- Ground Impact Spark -->
          <circle cx="80" cy="125" r="8" fill="#fde047" opacity="0.8"/>
          <line x1="80" y1="125" x2="60" y2="115" stroke="#fff" stroke-width="2"/>
          <line x1="80" y1="125" x2="100" y2="118" stroke="#fff" stroke-width="2"/>
        </svg>
      `;

    case 'giant_growth':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#052e16"/>
          <!-- Forest Leyline burst -->
          <circle cx="100" cy="65" r="50" fill="#15803d" opacity="0.5"/>
          <!-- Sprouting Giant Leaves -->
          <path d="M 100 125 Q 70 80 50 40 Q 90 60 100 125 Z" fill="#22c55e" stroke="#86efac" stroke-width="2"/>
          <path d="M 100 125 Q 130 80 150 40 Q 110 60 100 125 Z" fill="#16a34a" stroke="#86efac" stroke-width="2"/>
          <path d="M 100 125 Q 90 70 100 20 Q 110 70 100 125 Z" fill="#4ade80" stroke="#f0fdf4" stroke-width="2"/>
        </svg>
      `;

    case 'doom_blade':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#0f0714"/>
          <!-- Shadow void portal -->
          <circle cx="100" cy="65" r="48" fill="#3b0764" opacity="0.75"/>
          <circle cx="100" cy="65" r="30" fill="#581c87" opacity="0.6"/>
          <!-- Dark Obsidian Blade -->
          <polygon points="100,15 110,65 100,115 90,65" fill="#09050d" stroke="#c084fc" stroke-width="2.5"/>
          <line x1="100" y1="15" x2="100" y2="115" stroke="#e9d5ff" stroke-width="1.5"/>
          <!-- Dark Skull Emblem on Hilt -->
          <circle cx="100" cy="65" r="6" fill="#a855f7"/>
        </svg>
      `;

    case 'fireball':
    case 'meteor_strike':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="fb_core" cx="45%" cy="45%" r="55%">
              <stop offset="0%" stop-color="#fffbeb"/>
              <stop offset="30%" stop-color="#facc15"/>
              <stop offset="65%" stop-color="#ea580c"/>
              <stop offset="100%" stop-color="#7c2d12"/>
            </radialGradient>
          </defs>
          <rect width="200" height="130" fill="#1c0707"/>
          <!-- Swirling Fireball Core -->
          <circle cx="95" cy="65" r="42" fill="url(#fb_core)"/>
          <!-- Swirling Flame Tendrils -->
          <path d="M 95 23 Q 150 15 165 45 Q 140 55 95 65" fill="#f97316" opacity="0.85"/>
          <path d="M 95 107 Q 160 115 175 80 Q 135 75 95 65" fill="#ea580c" opacity="0.85"/>
          <circle cx="95" cy="65" r="15" fill="#ffffff" opacity="0.9"/>
          <!-- Flying Embers -->
          <circle cx="170" cy="50" r="3" fill="#facc15"/>
          <circle cx="185" cy="70" r="2.5" fill="#facc15"/>
          <circle cx="160" cy="85" r="2" fill="#facc15"/>
        </svg>
      `;

    case 'blizzard':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#082f49"/>
          <!-- Frozen Mountains -->
          <polygon points="0,130 60,60 120,130" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.5"/>
          <polygon points="80,130 145,45 200,130" fill="#075985" stroke="#7dd3fc" stroke-width="1.5"/>
          <!-- Swirling Blizzard Wind lines -->
          <path d="M 0 35 Q 100 65 200 20" fill="none" stroke="#e0f2fe" stroke-width="2.5" opacity="0.8"/>
          <path d="M 0 85 Q 100 45 200 90" fill="none" stroke="#bae6fd" stroke-width="2" opacity="0.8"/>
          <!-- Giant Snowflake Crystals -->
          <g transform="translate(100,65)">
            <line x1="0" y1="-20" x2="0" y2="20" stroke="#fff" stroke-width="2"/>
            <line x1="-20" y1="0" x2="20" y2="0" stroke="#fff" stroke-width="2"/>
            <line x1="-14" y1="-14" x2="14" y2="14" stroke="#fff" stroke-width="1.8"/>
            <line x1="-14" y1="14" x2="14" y2="-14" stroke="#fff" stroke-width="1.8"/>
          </g>
        </svg>
      `;

    case 'wrath_of_god':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#2e0505"/>
          <!-- Column of Divine Annihilation Light -->
          <polygon points="70,0 130,0 160,130 40,130" fill="#fef08a" opacity="0.85"/>
          <polygon points="85,0 115,0 130,130 70,130" fill="#ffffff"/>
          <!-- Shattered Ground & Shockwaves -->
          <ellipse cx="100" cy="120" rx="75" ry="10" fill="none" stroke="#f59e0b" stroke-width="3"/>
          <ellipse cx="100" cy="120" rx="90" ry="10" fill="none" stroke="#ef4444" stroke-width="2"/>
        </svg>
      `;

    // --- ARTIFACTS & ENCHANTMENTS ---
    case 'war_horn':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#1c1106"/>
          <!-- Ancient Mammoth Ivory War Horn -->
          <path d="M 40 95 Q 60 40 140 35 Q 155 35 165 48 Q 155 60 140 60 Q 90 65 60 105 Z" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/>
          <!-- Gold Inlay Bands -->
          <path d="M 80 52 L 75 75" stroke="#f59e0b" stroke-width="4"/>
          <path d="M 115 42 L 112 63" stroke="#f59e0b" stroke-width="4"/>
          <!-- Crimson Banner Ribbons -->
          <path d="M 60 105 Q 40 120 20 115 Q 40 100 60 105" fill="#dc2626"/>
          <!-- Sound Shockwave Rings -->
          <path d="M 160 25 C 180 35, 180 65, 160 75" fill="none" stroke="#f59e0b" stroke-width="2"/>
          <path d="M 172 15 C 200 30, 200 70, 172 85" fill="none" stroke="#f59e0b" stroke-width="1.5" opacity="0.7"/>
        </svg>
      `;

    case 'ring_of_regeneration':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="rr_gem" cx="45%" cy="40%" r="55%">
              <stop offset="0%" stop-color="#a7f3d0"/>
              <stop offset="50%" stop-color="#10b981"/>
              <stop offset="100%" stop-color="#064e3b"/>
            </radialGradient>
          </defs>
          <rect width="200" height="130" fill="#061811"/>
          <!-- Golden Twisted Vine Band -->
          <ellipse cx="100" cy="75" rx="42" ry="24" fill="none" stroke="#f59e0b" stroke-width="6"/>
          <!-- Large Emerald Setting -->
          <polygon points="100,30 118,48 100,66 82,48" fill="url(#rr_gem)" stroke="#fef08a" stroke-width="2.5"/>
          <!-- Healing Light Sparkles -->
          <circle cx="100" cy="48" r="3" fill="#ffffff"/>
          <circle cx="70" cy="40" r="2" fill="#34d399"/>
          <circle cx="130" cy="40" r="2" fill="#34d399"/>
        </svg>
      `;

    case 'mana_vault_relic':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#080e1a"/>
          <!-- Ancient Brass Vault Chest -->
          <rect x="55" y="45" width="90" height="65" rx="5" fill="#451a03" stroke="#d97706" stroke-width="3"/>
          <rect x="65" y="55" width="70" height="45" fill="#1e1b4b"/>
          <!-- Glowing Aether Energy within -->
          <circle cx="100" cy="78" r="16" fill="#38bdf8" opacity="0.85"/>
          <circle cx="100" cy="78" r="8" fill="#ffffff"/>
          <!-- Vault Clockwork Cogs -->
          <circle cx="100" cy="78" r="22" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/>
        </svg>
      `;

    case 'glorious_anthem':
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="ga_sun" cx="50%" cy="30%" r="60%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="40%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#1e1b4b"/>
            </radialGradient>
          </defs>
          <rect width="200" height="130" fill="url(#ga_sun)"/>
          <!-- Twin Heraldic Golden Trumpets -->
          <path d="M 40 90 L 85 45 L 90 40 L 95 48 L 45 98 Z" fill="#fef08a" stroke="#b45309" stroke-width="1.8"/>
          <polygon points="30,85 45,75 55,105 38,105" fill="#f59e0b"/>
          <path d="M 160 90 L 115 45 L 110 40 L 105 48 L 155 98 Z" fill="#fef08a" stroke="#b45309" stroke-width="1.8"/>
          <polygon points="170,85 155,75 145,105 162,105" fill="#f59e0b"/>
          <!-- Victorious Banner -->
          <polygon points="85,60 100,50 115,60 115,115 100,105 85,115" fill="#dc2626" stroke="#fbbf24" stroke-width="1.5"/>
        </svg>
      `;

    default:
      return `
        <svg viewBox="0 0 200 130" class="art-svg" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="130" fill="#111827"/>
          <circle cx="100" cy="65" r="40" fill="#1f2937" stroke="#4b5563" stroke-width="2"/>
          <text x="100" y="70" font-size="28" text-anchor="middle" fill="#e5e7eb">✦</text>
        </svg>
      `;
  }
}
