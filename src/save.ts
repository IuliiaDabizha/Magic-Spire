import type { FloorMap } from './map';
import type { HeroState } from './types';

// One saved run per player profile
export interface SavedCard {
  k: string;
  u?: boolean; // ensorcelled (+)
}

export interface RunSave {
  v: 1;
  classId: string;
  difficulty: number;
  floorIndex: number;
  floorMap: FloorMap;
  mapNodeId: string | null;
  screen: 'MAP' | 'SHOP' | 'CAMPFIRE';
  hero: HeroState;
  deck: SavedCard[];
  artifacts: SavedCard[];
  enchantments: SavedCard[];
  spark: number;
  pendingShield: number;
  shop: SavedCard[];
  eventId: string | null;
  reward: { gold: number; skipGold: number; relicName?: string; cards: SavedCard[] } | null;
  // Set while a fight is under way: reloading starts that same fight again
  battle: { type: 'BATTLE' | 'ELITE' | 'BOSS'; name: string } | null;
}

const keyFor = (owner: string) => `magicspire_run_v1_${owner}`;

export function writeRun(owner: string, run: RunSave): void {
  try {
    localStorage.setItem(keyFor(owner), JSON.stringify(run));
  } catch {
    // Storage full or blocked: the game still works, it just cannot be resumed
  }
}

export function readRun(owner: string): RunSave | null {
  try {
    const run = JSON.parse(localStorage.getItem(keyFor(owner)) || 'null');
    return run && run.v === 1 && run.hero && Array.isArray(run.deck) && run.floorMap?.steps ? run : null;
  } catch {
    return null;
  }
}

export function clearRun(owner: string): void {
  try {
    localStorage.removeItem(keyFor(owner));
  } catch {
    // nothing to clear
  }
}
