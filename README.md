# Magic Spire: The Gathering Roguelike

A turn-based, deck-building web game inspired by **Magic: The Gathering (MTG)** combined with a **5-floor roguelike dungeon climb**.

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

## Magic: The Gathering Mechanics

1. **Mana Progression**:
   - Max Mana starts at 1 on Turn 1 and increases by +1 each turn (up to 10 Mana), refilling to maximum at the start of every turn.
2. **Creature Battlefield & Stats**:
   - Each creature features **Power / Toughness** (e.g. `2 / 2`).
   - **Tapping**: Attacking with a creature taps it (tilts 12°); tapped creatures untap at the start of your turn.
   - **Summoning Sickness**: Summoned creatures cannot attack on the turn they enter the battlefield unless they have **Haste**.
3. **Keywords**:
   - **Haste**: Can attack immediately on the turn it is summoned.
   - **Taunt**: Opponents must attack this creature before striking your Hero.
   - **Flying**: Bypasses grounded enemy blockers to strike any target.
   - **Lifelink**: Deals damage and heals your Hero by the same amount.
   - **Deathtouch**: Any damage dealt destroys the target creature regardless of its toughness.
4. **Spells & Direct Damage**:
   - Spells like *Lightning Bolt*, *Giant Growth*, *Fireball*, and *Wrath of God* can be cast targeting creatures or the enemy Hero.
5. **5 Floors Roguelike Progression**:
   - **Floor 1**: *Krenko, Goblin Chieftain* (Fast goblin horde & grenades)
   - **Floor 2**: *Nissa, Deepwood Dryad* (Defensive treants & beast buffs)
   - **Floor 3**: *Liliana, Lich Sorceress* (Deathtouch undead & life drain)
   - **Floor 4**: *Karn, Golem Titan* (Armored colossi & steam blasts)
   - **Floor 5**: *Nicol, Dragon Overlord* (Flying dragons & apocalyptic firestorms)
6. **Card Drafting**:
   - Defeating a floor boss heals 6 HP and presents 3 random MTG cards to draft into your permanent spellbook.

---

## Project Structure

```
project1/
├── Dockerfile              # Multi-stage production build (Node -> Nginx Alpine)
├── docker-compose.yml      # Service configuration (ports 8000:80)
├── nginx.conf              # Production web server configuration
├── index.html              # Game arena DOM layout & modals
├── package.json            # Scripts & dependencies (Vite + TypeScript)
├── tsconfig.json           # Modern TypeScript configuration
└── src/
    ├── types.ts            # Type definitions (CreatureInstance, Card, Keywords)
    ├── cards.ts            # MTG starter deck & draftable reward cards catalog
    ├── enemies.ts          # The 5 dungeon floor bosses & AI summon logic
    ├── game.ts             # MTG turn engine, mana curve, tapping, and combat
    ├── sound.ts            # Web Audio API sound synthesis (summon, clash, spells)
    ├── style.css           # MTG card styling, battlefield zones, animations
    └── main.ts             # UI rendering, creature selection & combat targeting
```
