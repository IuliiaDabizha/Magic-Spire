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

### 1. Main Menu & Navigation
* **Enter the Spire**: Begin your run from Floor 1 with 50 starting Gold Coins and a 12-card starter spellbook.
* **Card Codex (Encyclopedia)**: Browse all 40+ cards in the game across all rarities and types with interactive filter tabs.
* **How to Play & Rules Guide**: In-game rulebook explaining the mana curve, keywords, combat trades, card types, and merchant economy.
* **Deck Viewer**: Inspect your active deck list at any time during battle or shopping.

### 2. Rich Variety of Card Types (40+ Cards)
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

### 4. Core Combat & MTG Mechanics
* **Mana Curve**: Starts at 1 Mana on Turn 1 and increases by +1 each turn up to 10 Mana, replenishing each turn.
* **Creature Combat**:
  * **Tapping**: Attacking tilts the creature token until untapping on your next turn.
  * **Keywords**: **Haste**, **Taunt**, **Flying**, **Lifelink**, and **Deathtouch**.
  * **Simultaneous Trades**: Clash combat deals damage simultaneously to both attacker and defender.
* **5-Floor Boss Ladder**:
  * **Floor 1**: *Krenko, Goblin Chieftain* (HP 20)
  * **Floor 2**: *Nissa, Deepwood Dryad* (HP 28)
  * **Floor 3**: *Liliana, Lich Sorceress* (HP 36)
  * **Floor 4**: *Karn, Golem Titan* (HP 46)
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
