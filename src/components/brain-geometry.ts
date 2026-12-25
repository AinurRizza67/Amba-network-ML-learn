type Vector = [number, number, number];

export interface Network {
  readonly positions: Float32Array;
  readonly edges: readonly (readonly [number, number])[];
}

export interface Shell {
  readonly frame: Float32Array;
  readonly glass: Float32Array;
}

type Random = () => number;
type Shape = (direction: Vector) => Vector;

const CORNER_STEPS = 6;

function createRandom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

const add = (a: Vector, b: Vector): Vector => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const subtract = (a: Vector, b: Vector): Vector => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: Vector, factor: number): Vector => [a[0] * factor, a[1] * factor, a[2] * factor];
const dot = (a: Vector, b: Vector): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mix = (a: Vector, b: Vector, amount: number): Vector => add(scale(a, 1 - amount), scale(b, amount));
const unit = (a: Vector): Vector => scale(a, 1 / (Math.hypot(...a) || 1));
const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const average = (points: readonly Vector[]): Vector =>
  scale(points.reduce(add, [0, 0, 0]), 1 / points.length);

const cortex: Shape = ([x, y, z]) => {
  const height = y < 0 ? y * 0.46 : y * 0.74;
  const taper = 1 - 0.12 * Math.max(0, z) * Math.max(0, y);
  return [x * 0.76 * taper, height + 0.16, z * 1.14];
};

const cerebellum: Shape = ([x, y, z]) => [x * 0.46, y * 0.34 - 0.24, z * 0.46 - 0.46];

function sphereSeeds(count: number, random: Random): Vector[] {
  return Array.from({ length: count }, (_, index) => {
    const height = 1 - (2 * (index + 0.5)) / count;
    const ring = Math.sqrt(1 - height * height);
    const angle = index * 2.39996 + random() * 0.55;
    return unit([ring * Math.cos(angle), height + random() * 0.12, ring * Math.sin(angle)]);
  });
}

function sphereCells(seeds: readonly Vector[]): Vector[][] {
  const cells: Vector[][] = seeds.map(() => []);
  for (let i = 0; i < seeds.length; i += 1) {
    for (let j = i + 1; j < seeds.length; j += 1) {
      for (let k = j + 1; k < seeds.length; k += 1) {
        const raw = unit(cross(subtract(seeds[j], seeds[i]), subtract(seeds[k], seeds[i])));
        const normal = dot(raw, seeds[i]) < 0 ? scale(raw, -1) : raw;
        const reach = dot(normal, seeds[i]);
        const outer = seeds.every((seed) => dot(normal, seed) <= reach + 1e-9);
        if (outer) [i, j, k].forEach((index) => cells[index].push(normal));
      }
    }
  }
  return cells.map((corners, index) => {
    const seed = seeds[index];
    const side = unit(cross(seed, Math.abs(seed[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
    const up = cross(seed, side);
    const angle = (corner: Vector) => Math.atan2(dot(corner, up), dot(corner, side));
    return [...corners].sort((a, b) => angle(a) - angle(b));
  });
}

function outline(corners: readonly Vector[], round: number, sharp: boolean): Vector[] {
  return corners.flatMap((corner, index) => {
    const before = corners[(index + corners.length - 1) % corners.length];
    const after = corners[(index + 1) % corners.length];
    const start = mix(corner, before, round);
    const end = mix(corner, after, round);
    return Array.from({ length: CORNER_STEPS + 1 }, (_, step) => {
      const at = step / CORNER_STEPS;
      if (sharp) return at < 0.5 ? mix(start, corner, at * 2) : mix(corner, end, at * 2 - 1);
      return mix(mix(start, corner, at), mix(corner, end, at), at);
    });
  });
}

function buildPanel(corners: readonly Vector[], frame: number[], glass: number[]): void {
  const center = average(corners);
  const normal = unit(cross(subtract(corners[1], corners[0]), subtract(corners[2], corners[0])));
  const outward = dot(normal, center) < 0 ? scale(normal, -1) : normal;
  const radius = corners.reduce((sum, corner) => sum + Math.hypot(...subtract(corner, center)), 0) / corners.length;
  const inset = (points: Vector[], width: number, lift: number): Vector[] =>
    points.map((point) => add(mix(point, center, Math.min(0.45, width / radius)), scale(outward, lift)));
  const sharp = outline(corners, 0.24, true);
  const soft = outline(corners, 0.24, false);
  const rings = [
    inset(sharp, 0, 0),
    inset(soft, 0.014, 0.004),
    inset(soft, 0.024, 0),
    inset(soft, 0.03, -0.012),
    inset(soft, 0.027, -0.034),
  ];
  const count = sharp.length;
  for (let ring = 0; ring < rings.length - 1; ring += 1) {
    for (let i = 0; i < count; i += 1) {
      const next = (i + 1) % count;
      const [a, b, c, d] = [rings[ring][i], rings[ring][next], rings[ring + 1][i], rings[ring + 1][next]];
      frame.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
  }
  const middle = add(center, scale(outward, 0.02));
  const edge = rings[3];
  edge.forEach((point, i) => glass.push(...middle, ...point, ...edge[(i + 1) % count]));
}

export function createShell(): Shell {
  const random = createRandom(4127);
  const frame: number[] = [];
  const glass: number[] = [];
  const parts: readonly [Shape, number][] = [[cortex, 30], [cerebellum, 14]];
  for (const [shape, count] of parts) {
    for (const cell of sphereCells(sphereSeeds(count, random))) {
      buildPanel(cell.map(shape), frame, glass);
    }
  }
  return { frame: new Float32Array(frame), glass: new Float32Array(glass) };
}

function connect(points: readonly Vector[], distance: number, limit: number): Network {
  const degree = new Uint8Array(points.length);
  const edges: [number, number][] = [];
  points.forEach((point, i) => {
    const near: [number, number][] = [];
    for (let j = i + 1; j < points.length; j += 1) {
      const other = points[j];
      const [x, y, z] = [point[0] - other[0], point[1] - other[1], point[2] - other[2]];
      const length = x * x + y * y + z * z;
      if (length < distance * distance) near.push([length, j]);
    }
    near.sort((a, b) => a[0] - b[0]);
    for (const [, j] of near) {
      if (degree[i] >= limit) break;
      if (degree[j] >= limit) continue;
      edges.push([i, j]);
      degree[i] += 1;
      degree[j] += 1;
    }
  });
  return { positions: new Float32Array(points.flat()), edges };
}

const spread = (random: Random): number => random() + random() + random() - 1.5;

export function createCore(): Network {
  const random = createRandom(90210);
  const centers = sphereSeeds(26, random).map((seed) => cortex(scale(seed, 0.3 + random() * 0.45)));
  const points = Array.from({ length: 620 }, (_, index): Vector => {
    if (index % 9 === 0) return cerebellum(scale(unit([spread(random), spread(random), spread(random)]), random() * 0.75));
    const center = centers[index % centers.length];
    const width = index % 3 === 0 ? 0.42 : 0.13;
    const point = add(center, scale([spread(random), spread(random), spread(random)], width));
    const [x, y, z] = [point[0] / 0.7, (point[1] - 0.16) / (point[1] < 0.16 ? 0.4 : 0.68), point[2] / 1.05];
    const reach = Math.hypot(x, y, z);
    return reach > 0.86 ? cortex(scale([x, y, z], 0.86 / reach)) : point;
  });
  return connect(points, 0.2, 5);
}

export function createField(): Network {
  const random = createRandom(777);
  const centers = Array.from({ length: 34 }, (): Vector => [
    (random() - 0.5) * 11,
    (random() - 0.5) * 6.4,
    -0.9 - random() * 3.4,
  ]);
  const points = Array.from({ length: 1050 }, (_, index): Vector => {
    if (index % 3 === 0) {
      return [(random() - 0.5) * 12, (random() - 0.5) * 7, -0.8 - random() * 3.8];
    }
    const width = 0.35 + (index % 5) * 0.14;
    return add(centers[index % centers.length], scale([spread(random), spread(random), spread(random)], width));
  });
  return connect(points, 0.85, 5);
}
