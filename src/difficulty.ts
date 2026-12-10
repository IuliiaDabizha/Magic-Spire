// Harder tiers unlock by winning the one below
export interface Difficulty {
  name: string;
  summary: string;
  enemyHp: number;        // multiplier
  enemyToughness: number; // added to every enemy creature
  campfireHeal: number;   // share of max HP
  bossHeal: number;       // share of max HP
  prices: number;         // multiplier
}

export const DIFFICULTIES: Difficulty[] = [
  { name: 'Ascent', summary: 'The Spire as it is.', enemyHp: 1, enemyToughness: 0, campfireHeal: 0.35, bossHeal: 0.4, prices: 1 },
  { name: 'Trial', summary: 'Enemies +15% HP, weaker healing, shops +25%.', enemyHp: 1.15, enemyToughness: 0, campfireHeal: 0.25, bossHeal: 0.3, prices: 1.25 },
  { name: 'Torment', summary: 'Enemies +25% HP, their creatures +1 toughness, little healing, shops +50%.', enemyHp: 1.25, enemyToughness: 1, campfireHeal: 0.2, bossHeal: 0.2, prices: 1.5 }
];

const key = (owner: string) => `magicspire_tier_v1_${owner}`;

export function unlockedTier(owner: string): number {
  const n = Number(localStorage.getItem(key(owner)) || 0);
  return Number.isInteger(n) ? Math.min(Math.max(n, 0), DIFFICULTIES.length - 1) : 0;
}

export function unlockTier(owner: string, tier: number): void {
  if (tier > unlockedTier(owner) && tier < DIFFICULTIES.length) localStorage.setItem(key(owner), String(tier));
}
