# Micro-Spire

A lightweight, turn-based roguelike deck-builder web game built with TypeScript, Vite, and modern CSS, inspired by *Slay the Spire*.

---

## Quick Start

### 1. Install & Run Dev Server
```bash
npm install
npm run dev
```
Open the local URL (usually `http://localhost:5173`) in your browser to play immediately!

### 2. Build for Production
```bash
npm run build
npm run preview
```
This compiles TypeScript and outputs optimized static assets into the `dist/` directory.

---

## Gameplay Mechanics

1. **Energy & Hand**:
   - Each turn, you draw 4 cards and start with 3 Energy.
   - Playing a card costs Energy (0 to 2). Unused energy and leftover cards expire at the end of the turn.
2. **Intent Telegraphing**:
   - Above the enemy, their telegraphed move for the turn is displayed (Attack damage, Shield gain, or Buff).
   - Use this information strategically to decide whether to play defense or all-out attack.
3. **Status Effects**:
   - **Poison**: Deals direct damage to HP at the start of each turn, bypassing Block.
   - **Strength**: Adds flat damage to every attack card played.
   - **Vulnerable**: Takes +50% extra damage from incoming attacks.
4. **Dungeon Progression (5 Floors)**:
   - **Floor 1**: Acid Slime (HP: 24)
   - **Floor 2**: Goblin Scout (HP: 35)
   - **Floor 3**: Dark Cultist (HP: 48 - scaling damage)
   - **Floor 4**: Armored Knight (HP: 60 - massive shields)
   - **Floor 5**: Final Boss: Dungeon Dragon (HP: 90)
5. **Card Draft & Recovery**:
   - Defeating an enemy heals 10 HP and offers 3 random cards to draft into your master deck.

---

## Project Structure

```
project1/
├── index.html              # Game arena DOM layout & modals
├── package.json            # Scripts & dependencies (Vite + TypeScript)
├── tsconfig.json           # Modern TypeScript configuration
├── dist/                   # Production build output
└── src/
    ├── types.ts            # Type definitions (CombatState, Cards, Intents)
    ├── cards.ts            # Starter deck & draftable reward cards catalog
    ├── enemies.ts          # The 5 dungeon floor encounters & move logic
    ├── game.ts             # Deterministic combat state machine engine
    ├── sound.ts            # Web Audio API sound synthesis (zero asset lag)
    ├── style.css           # Dark fantasy game UI, card styling, and animations
    └── main.ts             # UI rendering & interaction controller
```
