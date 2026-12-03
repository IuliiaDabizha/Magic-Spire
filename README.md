# Magic Spire: The Gathering Roguelike

A turn-based, deck-building fantasy web game combining **TCG / Magic: The Gathering mechanics** with a **5-floor roguelike dungeon climb, gold economy, card shop, and rich variety of card types**.

---

## Quick Start with Docker

The project comes fully containerized with a multi-stage `Dockerfile` and `docker-compose.yml` served via Nginx.

```bash
cd ~/project1

# Start the game container
docker compose up -d --build
```

Open your browser to:
**`http://localhost:8000`**

To stop the container:
```bash
docker compose down
```

---

## Running Locally (without Docker)

```bash
cd ~/project1
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## Key Features

### 1. Hero Classes & Archetypes
* **Aether Arcanist** (*Eldrin*): Starts with Mana Crystals, Aether Surge, and burn magic. Passive: *Arcane Resonance* (Every spell cast grants +1 Shield; every 3rd spell in a turn unleashes 3 bonus combo damage).
* **Solar Templar** (*Lady Valora*): Starts with Iron Shields, Holy Barriers, and holy crusaders. Passive: *Divine Aegis* (Begins battle with 8 Shield; healing grants +2 bonus Shield).
* **Chaos Berserker** (*Kragmar*): Starts with fast Goblin swarms, deathtouch, and dragons. Passive: *Bloodfrenzy* (Minions gain +1 Power on summoning; slaying enemies heals 2 HP).

### 2. Branching Spire Map & Encounter Nodes
* **Procedural Sanctum Map**: Choose your route across branching paths in each of the 5 Sanctums.
  * ⚔️ **Vanguard Skirmish**: Tactical minion fights with card spoils drafts.
  * 💀 **Elite Champion**: Perilous minibosses (Gorgon, Ironclad Centurion, Nether Drake) with high gold bounties.
  * 🔮 **Mystic Shrine Events**: Narrative risk/reward encounters (*The Cursed Obelisk*, *Grimzod the Gambler*, *The Fae Spring*, *The Blood Altar*, *The Mirror of Duality*).
  * ⛺ **Campfire Haven**: Rest to heal 35% Max HP OR visit the forge to upgrade any card into an Ensorcelled `+` version!
  * 🛒 **Grimvald's Bazaar**: Card markets, deck purges, permanent mana attunement, and potions.
  * 👑 **Sanctum Boss**: Climactic floor guardians (*Krenko*, *Nissa*, *Liliana*, *Karn*, *Nicol Dragon*).

### 3. Card Forging & Ensorcelled (+) Upgrades
* Every card in the Grimoire can be permanently forged at Campfires into its **Ensorcelled (+)** version, featuring reduced mana costs, enhanced damage, fortified shield barriers, and gilded gold animations.
* Post-combat card drafts allow players to draft 1 of 3 cards or claim bonus gold coins.

### 4. Rich Variety of Card Types (40+ Cards)
* **Creatures**: Minions summoned to your battlefield with **Power / Toughness**, summoning sickness, and tapping.
  * Tribes: Goblins, Elves, Knights, Spiders, Angels, Dragons, Dinosaurs, Golems, and Elementals.
* **Spells**: Single-cast tactical magic for direct damage, heals, board wipes, and card draw (e.g., *Lightning Bolt*, *Fireball*, *Wrath of the Spire*, *Blizzard*, *Ancestral Recall*).
* **Artifacts**: Persistent magical relics that remain active across the run, providing continuous passive effects:
  * *War Horn*: +1 Power to all friendly creatures.
  * *Ring of Regeneration*: Restore 2 HP to your Hero at the start of each turn.
  * *Mana Vault Relic*: Gain +1 extra bonus Mana every turn.
  * *Mirror Shield*: Begin each combat with 6 Shield barrier.
  * *Tome of Secrets*: Draw 1 additional card at turn start.
  * *Spiked Barricade*: Reflect 2 damage back whenever an enemy creature attacks your Hero.
* **Enchantments**: Global magical auras altering the rules of engagement:
  * *Glorious Anthem*: All friendly creatures gain +1/+1.
  * *Underworld Dreams*: Enemy Hero suffers 2 damage whenever enemy turn begins.
  * *Aegis Sanctuary*: Hero takes 1 less damage from all attacks.
  * *Mana Flare*: Max mana grows by +2 each turn instead of +1.
* **Potions & Tactics**: Fast 0-mana consumables for clutch combat recovery:
  * *Elixir of Vitality*: Heal 6 HP immediately.
  * *Aether Flask*: Gain +2 Mana immediately for the current turn.
  * *Alchemist's Pouch*: Transmute into +40 Gold Coins instantly.
* **Rarity System**: Common, Uncommon, Rare, and Mythic cards with distinct visual borders and shop values.

### 3. Gold Coins & Merchant Shop Economy
* **Earn Coins**: Conquering floor bosses rewards Gold Coins (50g, 75g, 100g, 130g, 250g).
* **The Spire Merchant's Bazaar**: After clearing each floor, visit Grimvald's Emporium:
  * **Card Market**: Purchase 4 rotating cards across all card types with Gold.
  * **Deck Purge**: Pay 40 Coins to permanently remove a weak card from your deck (deck thinning).
  * **Health Tonics**: Restore 10 HP for 25 Coins.
  * **Titan's Elixir**: Permanently boost Max HP by +5 and heal for 45 Coins.
  * **Restock Goods**: Pay 15 Coins to refresh the merchant's card inventory.

### 4. Core Combat & Tactical Mechanics
* **Hidden Enemy Actions**: Opponent actions are revealed when they happen during the enemy turn.
* **Multi-Phase Enraged Bosses (< 50% HP)**:
  * When any Floor Sovereign drops below 50% HP, they trigger a dramatic **🔥 ENRAGED** state.
  * In Enraged mode, bosses unleash devastating abilities (e.g. Krenko's *Enraged Horde Rush*, Nissa's *Cataclysmic Roots*, Liliana's *Soul Siphon*, Karn's *Core Meltdown*, and Nicol's *Apocalyptic Inferno*).
* **Singleton Starter Decks (Highlander Rule - 0 Repeats)**:
  * All starting decks are composed of 10 strictly unique cards tailored to the hero archetype with no duplicate copies.
* **Physical TCG Aesthetic & Holographic Foil Finish**:
  * Holographic light-sweep foiling across cards on hover and for Ensorcelled `(+)` versions.
  * Handcrafted SVG illustrations for every card combined with 1-to-1 mapped card artwork.
* **Mana Curve & Leyline Channeling**:
  * Mana expands each turn up to 10+. Players can channel leylines once per turn for free bonus mana, or transmute gold into emergency mana reserves.
* **Creature Combat**:
  * **Tapping**: Attacking tilts the creature token until untapping on your next turn.
  * **Keywords**: **Haste**, **Taunt**, **Flying**, **Lifelink**, **Deathtouch**, and **Shield Defenders** (0-power guards that block damage).
* **5-Floor Boss Ladder**:
  * **Floor 1**: *Krenko, Goblin Chieftain* (HP 34)
  * **Floor 2**: *Nissa, Deepwood Dryad* (HP 48)
  * **Floor 3**: *Liliana, Lich Sorceress* (HP 62)
  * **Floor 4**: *Karn, Golem Titan* (HP 78)
  * **Floor 5**: *Nicol, Dragon Overlord* (HP 95)
  * **Floor 5**: *Nicol, Dragon Overlord* (HP 60)

---

## Project Structure

```
project1/
├── Dockerfile              # Multi-stage production build (Node 24 -> Nginx Alpine)
├── docker-compose.yml      # Service configuration (mapped to 8000:80)
├── nginx.conf              # Production Nginx server configuration
├── index.html              # Main menu, combat arena, shop, and modal dialogs
├── package.json            # Scripts & dependencies (Vite + TypeScript)
├── tsconfig.json           # Modern TypeScript configuration
└── src/
    ├── types.ts            # Interfaces (Card, CreatureInstance, CardType, Rarity, ScreenView)
    ├── cards.ts            # 40+ cards catalog, generator helpers, shop inventory logic
    ├── enemies.ts          # 5 dungeon bosses, gold rewards, and combat AI
    ├── game.ts             # Game engine, mana curve, artifacts, shop & gold transactions
    ├── sound.ts            # Web Audio API retro synth sound effects (coins, purchase, spells)
    ├── style.css           # Fantasy UI theme, cards, shop bazaar, tokens, modals
    └── main.ts             # Screen manager, UI event handling, and combat targeting
```
