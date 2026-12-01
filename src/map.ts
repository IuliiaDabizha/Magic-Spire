import { MapNode, MapNodeType } from './types';

export interface FloorMap {
  floor: number;
  steps: MapNode[][]; // 4 steps, each step having an array of nodes
  currentNodeId: string | null;
}

const STEP_0_PRESETS: MapNodeType[] = ['BATTLE', 'EVENT', 'BATTLE'];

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
      const bossNames = ['Krenko', 'Nissa', 'Liliana', 'Karn', 'Nicol Dragon'];
      return { title: `Sanctum Boss: ${bossNames[floor] || 'Archon'}`, icon: '/icons/node_boss.png' };
  }
}

export function generateFloorMap(floor: number): FloorMap {
  const steps: MapNode[][] = [];

  // Step 0: 3 entrance nodes (all available initially)
  const step0: MapNode[] = [];
  for (let lane = 0; lane < 3; lane++) {
    const type = STEP_0_PRESETS[lane];
    const { title, icon } = getNodeTitleAndIcon(type, floor);
    step0.push({
      id: `node_${floor}_0_${lane}`,
      floor,
      step: 0,
      lane,
      type,
      title,
      icon,
      nextNodes: [],
      isCompleted: false,
      isAvailable: true // Players can enter at any of the 3 starting paths
    });
  }
  steps.push(step0);

  // Step 1: 3 midway nodes
  const step1: MapNode[] = [];
  for (let lane = 0; lane < 3; lane++) {
    // Shuffle or alternate slightly based on floor
    // Campfires appear on alternating Sanctums so a full route cannot chain rests.
    const types: MapNodeType[] = floor % 2 === 0 ? ['CAMPFIRE', 'ELITE', 'EVENT'] : ['EVENT', 'BATTLE', 'ELITE'];
    const type = types[lane];
    const { title, icon } = getNodeTitleAndIcon(type, floor);
    step1.push({
      id: `node_${floor}_1_${lane}`,
      floor,
      step: 1,
      lane,
      type,
      title,
      icon,
      nextNodes: [],
      isCompleted: false,
      isAvailable: false
    });
  }
  steps.push(step1);

  // Step 2: 3 pre-boss preparation nodes
  const step2: MapNode[] = [];
  for (let lane = 0; lane < 3; lane++) {
    const types: MapNodeType[] = ['SHOP', 'EVENT', 'ELITE'];
    const type = types[lane];
    const { title, icon } = getNodeTitleAndIcon(type, floor);
    step2.push({
      id: `node_${floor}_2_${lane}`,
      floor,
      step: 2,
      lane,
      type,
      title,
      icon,
      nextNodes: [],
      isCompleted: false,
      isAvailable: false
    });
  }
  steps.push(step2);

  // Step 3: Boss Node
  const bossType: MapNodeType = 'BOSS';
  const { title: bossTitle, icon: bossIcon } = getNodeTitleAndIcon(bossType, floor);
  const bossNode: MapNode = {
    id: `node_${floor}_3_0`,
    floor,
    step: 3,
    lane: 1, // centered
    type: bossType,
    title: bossTitle,
    icon: bossIcon,
    nextNodes: [],
    isCompleted: false,
    isAvailable: false
  };
  steps.push([bossNode]);

  // Connect edges
  // Step 0 -> Step 1
  step0[0].nextNodes = [step1[0].id, step1[1].id];
  step0[1].nextNodes = [step1[0].id, step1[1].id, step1[2].id];
  step0[2].nextNodes = [step1[1].id, step1[2].id];

  // Step 1 -> Step 2
  step1[0].nextNodes = [step2[0].id, step2[1].id];
  step1[1].nextNodes = [step2[0].id, step2[1].id, step2[2].id];
  step1[2].nextNodes = [step2[1].id, step2[2].id];

  // Step 2 -> Step 3 (Boss)
  step2[0].nextNodes = [bossNode.id];
  step2[1].nextNodes = [bossNode.id];
  step2[2].nextNodes = [bossNode.id];

  return {
    floor,
    steps,
    currentNodeId: null
  };
}
