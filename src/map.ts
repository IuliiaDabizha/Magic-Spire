import { MapNode, MapNodeType } from './types';

export interface FloorMap {
  floor: number;
  steps: MapNode[][]; // 5 steps plus the boss, each step having an array of nodes
  currentNodeId: string | null;
}

function getNodeTitleAndIcon(type: MapNodeType, floor: number): { title: string; icon: string } {
  switch (type) {
    case 'BATTLE':
      return { title: 'Vanguard Skirmish', icon: '/icons/node_combat.png' };
    case 'ELITE':
      return { title: 'Elite Champion', icon: '/icons/node_elite.png' };
    case 'EVENT':
      return { title: 'Mystic Shrine', icon: '/icons/node_event.png' };
    case 'CAMPFIRE':
      return { title: 'Campfire Haven', icon: '/icons/node_rest.png' };
    case 'SHOP':
      return { title: "Grimvald's Bazaar", icon: '/icons/node_shop.png' };
    case 'BOSS':
      const bossNames = ['Grubnak', 'Sylwen', 'Morwenna', 'Brannoc', 'Vharzul Dragon'];
      return { title: `Sanctum Boss: ${bossNames[floor] || 'Archon'}`, icon: '/icons/node_boss.png' };
  }
}

// Fights are the rule. A Sanctum has only two breathing rows, and they never touch,
// so no route can offer more than two non-combat stops, or two in a row.
const FIGHT_ROW: MapNodeType[] = ['BATTLE', 'BATTLE', 'ELITE'];
const BREATHER_ROW: MapNodeType[] = ['EVENT', 'SHOP', 'BATTLE'];
const THRESHOLD_ROW: MapNodeType[] = ['CAMPFIRE', 'SHOP', 'ELITE'];
const STEPS = 5;

function shuffled(types: MapNodeType[]): MapNodeType[] {
  const pool = [...types];
  return types.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
}

function buildRows(): MapNodeType[][] {
  const breather = 1 + Math.floor(Math.random() * 2); // second or third row
  return Array.from({ length: STEPS }, (_, step) => {
    if (step === 0) return ['BATTLE', 'BATTLE', 'BATTLE'];
    if (step === STEPS - 1) return shuffled(THRESHOLD_ROW);
    return shuffled(step === breather ? BREATHER_ROW : FIGHT_ROW);
  });
}

export function generateFloorMap(floor: number): FloorMap {
  const makeNode = (step: number, lane: number, type: MapNodeType): MapNode => ({
    id: `node_${floor}_${step}_${lane}`,
    floor,
    step,
    lane,
    type,
    ...getNodeTitleAndIcon(type, floor),
    nextNodes: [],
    isCompleted: false,
    isAvailable: step === 0
  });

  const steps = buildRows().map((row, step) => row.map((type, lane) => makeNode(step, lane, type)));
  const boss = makeNode(steps.length, 1, 'BOSS');

  // Lanes connect straight ahead plus one diagonal; the middle lane reaches all three
  for (let s = 0; s < steps.length - 1; s++) {
    const next = steps[s + 1];
    steps[s][0].nextNodes = [next[0].id, next[1].id];
    steps[s][1].nextNodes = [next[0].id, next[1].id, next[2].id];
    steps[s][2].nextNodes = [next[1].id, next[2].id];
  }
  steps[steps.length - 1].forEach(n => (n.nextNodes = [boss.id]));
  steps.push([boss]);

  return { floor, steps, currentNodeId: null };
}
