import type { SceneData } from '../content/types';

const DISCRETE = new Set(['layers', 'k', 'trees', 'top', 'row', 'axis', 'focus', 'depth', 'nodes', 'rows', 'steps', 'active', 'left', 'right', 'start', 'stop', 'losses', 'branches', 'image', 'kernel', 'edges', 'path']);

function blend(current: unknown, target: unknown, amount: number): unknown {
  if (typeof current === 'number' && typeof target === 'number') {
    const gap = target - current;
    return Math.abs(gap) < Math.max(1e-3, Math.abs(target) * 0.005) ? target : current + gap * amount;
  }
  if (Array.isArray(current) && Array.isArray(target) && current.length === target.length) {
    return target.map((item, index) => blend(current[index], item, amount));
  }
  return target;
}

export function tween(current: SceneData, target: SceneData, amount: number): SceneData {
  return Object.fromEntries(
    Object.entries(target).map(([key, value]) => [
      key,
      DISCRETE.has(key) ? value : blend(current[key], value, amount),
    ]),
  );
}
