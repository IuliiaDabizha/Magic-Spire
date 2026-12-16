import { engine } from './engine';

const arenaGrandChamber = document.getElementById('arena-grand-chamber');
const enemyAvatar = document.getElementById('enemy-avatar')!;
const enemyHeroBanner = document.getElementById('enemy-hero-banner');
const playerAvatar = document.getElementById('player-avatar')!;
const playerHeroBanner = document.getElementById('player-hero-banner');
const floatingLayer = document.getElementById('floating-effects-layer')!;

export function triggerTransientClass(el: Element | null, className: string, ms: number = 420) {
  if (!el) return;
  el.classList.remove(className);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(className);
  window.setTimeout(() => el.classList.remove(className), ms);
}

// --- Floating Combat FX ---
// Numbers queue in an empty column of the board, one slot each, so none covers another or any text:
// the hero's above their panel, the enemy's under the control strip at the right edge.
const FX_SLOT_PX = 38;
function showFloatingEffect(type: 'damage' | 'heal' | 'shield' | 'combo', text: string, target: 'player' | 'enemy') {
  const el = document.createElement('div');
  el.className = `floating-fx fx-${type} fx-on-${target}`;
  el.innerText = text;

  const targetEl = target === 'player' ? playerAvatar : enemyAvatar;
  const targetBanner = target === 'player' ? playerHeroBanner : enemyHeroBanner;
  const rect = targetEl.getBoundingClientRect();

  const active = [...floatingLayer.querySelectorAll<HTMLElement>(`.fx-on-${target}`)];
  // A repeat of a message still on screen is counted rather than stacked
  const same = active.find(e => e.dataset.text === text);
  const count = same ? Number(same.dataset.count) + 1 : 1;
  el.dataset.text = text;
  el.dataset.count = String(count);
  if (count > 1) el.innerText = `${text} ×${count}`;

  const column = target === 'player' ? 6 : 5;
  const taken = new Set(active.filter(e => e !== same).map(e => Number(e.dataset.slot)));
  let slot = same ? Number(same.dataset.slot) : 0;
  same?.remove();
  if (!same) {
    while (taken.has(slot)) slot += 1;
    // Column full: the oldest message makes way
    if (slot >= column) {
      slot = Number(active[0].dataset.slot);
      active[0].remove();
    }
  }
  el.dataset.slot = String(slot);

  if (target === 'player') {
    const panel = playerHeroBanner!.getBoundingClientRect();
    el.style.left = `${panel.left + 4}px`;
    el.style.top = `${panel.top - 22 - slot * FX_SLOT_PX}px`;
  } else {
    const strip = document.getElementById('arena-control-strip')!.getBoundingClientRect();
    el.style.right = '18px';
    el.style.top = `${strip.bottom + 40 + slot * FX_SLOT_PX}px`;
  }
  floatingLayer.appendChild(el);
  window.setTimeout(() => el.remove(), 1250);

  if (type === 'damage') {
    triggerTransientClass(targetBanner, 'rostrum-hit', 420);
    if (target === 'player') {
      triggerTransientClass(arenaGrandChamber, 'arena-shake', 380);
    } else {
      const slash = document.createElement('div');
      slash.className = 'fx-slash-burst';
      slash.style.left = `${rect.left + rect.width / 2 - 36}px`;
      slash.style.top = `${rect.top + rect.height / 2 - 36}px`;
      floatingLayer.appendChild(slash);
      window.setTimeout(() => slash.remove(), 420);
    }
  } else if (type === 'shield') {
    triggerTransientClass(targetBanner, 'rostrum-shield-pulse', 450);
  } else if (type === 'heal') {
    triggerTransientClass(targetBanner, 'rostrum-heal-pulse', 450);
  }
}

// --- Attack animation ---
export const lungingIds = new Set<string>();
const LUNGE_MS = 440;

function fighterElement(id: string): HTMLElement | null {
  if (id === 'enemy_hero') return enemyAvatar;
  if (id === 'player_hero') return playerAvatar;
  return document.querySelector<HTMLElement>(`[data-creature="${id}"]`);
}

// A still copy that survives the board being redrawn underneath it
function ghostOf(el: HTMLElement, rect: DOMRect): HTMLElement {
  const ghost = el.cloneNode(true) as HTMLElement;
  ghost.removeAttribute('data-creature');
  ghost.classList.add('attack-ghost');
  Object.assign(ghost.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
  floatingLayer.appendChild(ghost);
  return ghost;
}

function hitNumber(rect: DOMRect, amount: number, dies: boolean) {
  const el = document.createElement('div');
  el.className = 'floating-fx fx-damage fx-creature';
  el.innerText = dies ? `-${amount} ☠` : `-${amount}`;
  el.style.left = `${rect.left + rect.width / 2}px`;
  el.style.top = `${rect.top + rect.height / 2}px`;
  floatingLayer.appendChild(el);
  window.setTimeout(() => el.remove(), 900);
}

engine.onAttack = ({ attackerId, targetId, dealt, taken, targetDies, attackerDies }) => {
  const attacker = fighterElement(attackerId);
  const target = fighterElement(targetId);
  if (!attacker || !target) return;
  const from = attacker.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const isCreature = !targetId.endsWith('_hero');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (isCreature) hitNumber(to, dealt, targetDies);
    if (taken > 0) hitNumber(from, taken, attackerDies);
    return;
  }

  const victim = isCreature ? ghostOf(target, to) : null;
  const ghost = ghostOf(attacker, from);
  const ids = isCreature ? [attackerId, targetId] : [attackerId];
  ids.forEach(id => lungingIds.add(id));
  attacker.classList.add('is-lunging');
  if (isCreature) target.classList.add('is-lunging');

  // Stop just short of the middle of the target
  const dx = (to.left + to.width / 2 - (from.left + from.width / 2)) * 0.85;
  const dy = (to.top + to.height / 2 - (from.top + from.height / 2)) * 0.85;
  ghost.animate(
    [
      { transform: 'translate(0, 0) scale(1)' },
      { transform: `translate(${dx}px, ${dy}px) scale(1.12)`, offset: 0.45, easing: 'ease-in' },
      { transform: `translate(${dx}px, ${dy}px) scale(1.12)`, offset: 0.6 },
      { transform: 'translate(0, 0) scale(1)' }
    ],
    { duration: LUNGE_MS, fill: 'forwards' }
  );

  window.setTimeout(() => {
    if (isCreature) hitNumber(to, dealt, targetDies);
    if (taken > 0) hitNumber(from, taken, attackerDies);
    victim?.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 160 });
  }, LUNGE_MS * 0.45);

  window.setTimeout(() => {
    ids.forEach(id => {
      lungingIds.delete(id);
      fighterElement(id)?.classList.remove('is-lunging');
    });
    for (const [el, dies] of [[ghost, attackerDies], [victim, targetDies]] as const) {
      if (!el) continue;
      if (!dies) el.remove();
      else el.animate([{ opacity: 1 }, { opacity: 0, filter: 'grayscale(1) brightness(0.4)' }], { duration: 320 }).onfinish = () => el.remove();
    }
  }, LUNGE_MS);
};

engine.onFloatingEffect = (type, text, target) => {
  showFloatingEffect(type, text, target);
};

