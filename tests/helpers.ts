import { instantiateCard } from '../src/cards';
import { MagicSpireEngine } from '../src/game';

export function newRun(classId = 'aether_mage', difficulty = 0): MagicSpireEngine {
  const engine = new MagicSpireEngine();
  engine.difficulty = difficulty;
  engine.startNewRun();
  engine.difficulty = difficulty;
  engine.selectClass(classId);
  return engine;
}

export function fight(classId = 'aether_mage'): MagicSpireEngine {
  const engine = newRun(classId);
  engine.startCombatEncounter('BATTLE');
  engine.playerHero.mana = engine.playerHero.maxMana = 20;
  return engine;
}

export function play(engine: MagicSpireEngine, key: string, target: string | null = null): boolean {
  engine.playerHand.push(instantiateCard(key));
  return engine.playCardFromHand(engine.playerHand.length - 1, target);
}
