# Magic Spire

A deck-building roguelike card battler that runs in your browser. Pick one of three heroes, climb five Sanctums, draft new cards after each fight and defeat the boss waiting at the top of each floor. Lose, and you start again with what you have learned.

Written in TypeScript with Vite, with pixel art and music generated in the browser through Web Audio. There is no backend: profiles and saved runs stay in your browser.

![Choosing a hero and opening the map](docs/climb.gif)

## The Game

**Fight.** Spend mana to summon creatures, cast spells and raise shields. Enemies show what they will do next, so you can block it, race it or counter it.

![Playing a card, attacking and the enemy's turn](docs/battle.gif)

**Win and grow.** Each victory pays gold and lets you draft one of three cards into your deck. Shops, shrines and campfires let you shape it further.

![Landing the final blow and drafting a card](docs/victory.gif)

- **3 heroes**, each with a passive trait and a charged ultimate
- **69 cards:** creatures, spells, wards, relics, auras and potions
- **5 bosses**, each with its own rule that changes how you fight
- **3 difficulty levels**, unlocked by winning
- **Saved runs**, so you can close the tab and continue later

---

## How to Run

```bash
git clone git@github.com:IuliiaDabizha/Magic-Spire.git
cd Magic-Spire
```

### With Docker (recommended)

```bash
docker compose up -d --build
```

Open **http://localhost:8000**. To stop it:

```bash
docker compose down
```

After pulling changes, run the `up` command again to rebuild.

### With Node.js (20 or newer)

```bash
npm install
npm run dev
```

Open **http://localhost:5173**. `npm run build` type-checks and builds the production files into `dist/`.

---

## Game Reference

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

### Difficulty and saving
- **Three difficulty levels:** Ascent, Trial and Torment. Winning a run unlocks the next one.
- **Boss rules:** each boss changes how you have to fight. The rule is shown on its plate and on the map.
- **Saved runs:** your run is saved between actions, per profile. Reloading during a fight restarts that fight.

### Controls
`1`-`8` play a card · `E` end turn · `U` ultimate · `M` music on/off · `Esc` / right-click cancel targeting. The Audio button mutes everything.

---

## Project Structure

```
Magic-Spire/
├── Dockerfile              # Multi-stage production build (Node 24 -> Nginx Alpine)
├── docker-compose.yml      # Service configuration (mapped to 8000:80)
├── nginx.conf              # Production Nginx server configuration
├── index.html              # Main menu, combat arena, shop, and modal dialogs
├── package.json            # Scripts & dependencies (Vite + TypeScript)
├── tsconfig.json           # Modern TypeScript configuration
├── public/                 # Card art, portraits, backgrounds, icons
├── docs/                   # GIFs shown in this README
├── scripts/                # Card art generator, pixelator and card audit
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
