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

### Heroes
| Hero | HP | Passive | Ultimate |
| --- | --- | --- | --- |
| **Eldrin**, Aether Arcanist | 32 | +1 Shield per spell; every 3rd spell in a turn deals 3 damage | *Aether Storm*: 3 damage to enemy creatures, 6 to the enemy Hero, draw 2 |
| **Lady Valora**, Solar Templar | 30 | Starts battle with 8 Shield; healing adds Shield; Shields fade slowly | *Dawn's Judgment*: +12 Shield, heal 6, creatures +1/+1 |
| **Kragmar**, Chaos Berserker | 36 | +1 Power on the turn a creature is summoned; kills heal 3 | *Rampage*: creatures +3 Power and attack again, 5 damage |

The Ultimate charges by playing cards and slaying creatures (8 charges) and carries over between battles.

### Combat
* **Telegraphed enemies**: each enemy shows its next action. Some wind up huge strikes you must block or outrace.
* **Enrage**: below half health, enemies are flagged enraged and bosses switch to a stronger action.
* **Burn and Poison**: deal damage equal to their stacks each turn, then lose 1 stack. Shields stop Burn, not Poison.
* **Shields** halve at the start of each turn (the Templar loses only a quarter).
* **Wards**: set them on your turn; they spring when the enemy acts. *Aether Counterspell* cancels non-attack actions.
* **Charge relics**: build charges from spells, turns, summons or deaths. Click a full relic to use it.
* **Creatures**: summoning sickness, Haste, Taunt, Flying (passes non-flying guards, on both sides), Lifelink, Deathtouch, Defender. Boards hold 5 of yours and 4 enemy creatures. Your dead creatures go to the crypt and are reshuffled.
* **Mana**: grows each turn; channel +1 free once per turn, then 10 Gold for +2.
* After turn 20 the Spire damages you every enemy turn.

### The climb
* Five Sanctums, each a randomly drawn map of five rows plus a boss (Krenko, Nissa, Liliana, Karn, Nicol). No route ever has two non-combat stops in a row, or more than two per Sanctum.
* **Skirmishes** and **Elites** (elites also grant a relic). After a win, **draft 1 of 3 cards** or skip for 15 Gold.
* **Shrines**: eight events, all seen before any repeats.
* **Campfire**: heal 35% or forge a card into its `+` version.
* **Bazaar**: cards, purge, mana, healing, max HP, restock.
* Decks are singleton: you never own two of the same card.

### Progression
Finished runs award **Vault Gold**, spent in the card Archive to unlock eight exclusive cards.

### Controls
`1`-`8` play a card · `E` end turn · `U` ultimate · `M` music on/off · `Esc` / right-click cancel targeting. The Audio button mutes everything.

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
    ├── cards.ts            # 69-card catalog, generator helpers, shop inventory logic
    ├── enemies.ts          # 5 dungeon bosses, gold rewards, and combat AI
    ├── game.ts             # Game engine, mana curve, artifacts, shop & gold transactions
    ├── sound.ts            # Web Audio synth sound effects and master bus
    ├── music.ts            # Generative background music (menu, map, combat, boss)
    ├── map.ts              # Randomised Sanctum maps
    ├── events.ts           # Shrine events
    ├── auth.ts             # Local profiles, scores, Vault Gold
    ├── style.css           # Fantasy UI theme, cards, shop bazaar, tokens, modals
    └── main.ts             # Screen manager, UI event handling, and combat targeting
```
