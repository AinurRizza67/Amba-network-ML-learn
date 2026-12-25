import type { SceneData } from '../content/types';
import { list, num, palette, short, type Painter } from './painter';

export function vectors(p: Painter, d: SceneData): void {
  const a = list<number>(d.a);
  const b = list<number>(d.b);
  if (a.length < 2 || b.length < 2) return;
  const [ax, ay] = a.map((value) => num(value));
  const [bx, by] = b.map((value) => num(value));
  const reach = Math.max(4.5, ...[ax, ay, bx, by].map(Math.abs)) + 0.6;
  const unit = Math.min(p.w / 2, p.h / 2) / reach;
  const positive = Math.min(ax, ay, bx, by) >= 0;
  const scale = positive ? Math.min((p.h - 40) / (reach + 0.4), (p.w - 40) / reach) : unit;
  const cx = positive ? p.w / 2 - (reach * scale) / 2 : p.w / 2;
  const cy = positive ? p.h - 20 : p.h / 2;
  const X = (value: number) => cx + value * scale;
  const Y = (value: number) => cy - value * scale;
  for (let i = positive ? 0 : -Math.floor(reach); i <= Math.floor(reach); i += 1) {
    p.line(X(i), Y(positive ? 0 : -reach), X(i), Y(reach), i === 0 ? palette.line : palette.grid);
    p.line(X(positive ? 0 : -reach), Y(i), X(reach), Y(i), i === 0 ? palette.line : palette.grid);
  }
  if (d.mode === 'distance') {
    p.line(X(ax), Y(ay), X(bx), Y(ay), palette.silver, 2, 5);
    p.line(X(bx), Y(ay), X(bx), Y(by), palette.silver, 2, 5);
    p.line(X(ax), Y(ay), X(bx), Y(by), palette.signal, 3);
    p.text(short(Math.abs(bx - ax)), (X(ax) + X(bx)) / 2, Y(ay) + (by >= ay ? 14 : -14), { color: palette.silver, mono: true });
    p.text(short(Math.abs(by - ay)), X(bx) + (bx >= ax ? 22 : -22), (Y(ay) + Y(by)) / 2, { color: palette.silver, mono: true });
    p.text(`d = ${short(Math.hypot(bx - ax, by - ay))}`, (X(ax) + X(bx)) / 2 - 38, (Y(ay) + Y(by)) / 2 - 14, { color: palette.signal, mono: true, bold: true, size: 15 });
    p.marker(X(ax), Y(ay), 0, 7);
    p.marker(X(bx), Y(by), 2, 7);
  } else {
    p.arrow(X(0), Y(0), X(ax), Y(ay), palette.neon, 3.5);
    p.arrow(X(0), Y(0), X(bx), Y(by), palette.white, 3.5);
    const size = Math.hypot(ax, ay) * Math.hypot(bx, by);
    if (size > 1e-6) {
      const start = Math.atan2(ay, ax);
      const cosine = Math.max(-1, Math.min(1, (ax * bx + ay * by) / size));
      const turn = Math.acos(cosine) * Math.sign(ax * by - ay * bx || 1);
      const arc = Array.from({ length: 25 }, (_, i): [number, number] => {
        const angle = start + (turn * i) / 24;
        return [X(0) + Math.cos(angle) * 34, Y(0) - Math.sin(angle) * 34];
      });
      p.path(arc, palette.signal, 2.5);
      p.text(`cos = ${cosine.toFixed(3)}`, 16, 20, { align: 'left', color: palette.signal, mono: true, bold: true, size: 15 });
      p.text(`${((Math.abs(turn) * 180) / Math.PI).toFixed(0)}°`, 16, 42, { align: 'left', color: palette.silver, mono: true });
    }
  }
  const nudge = (value: number) => (value >= 0 ? -16 : 18);
  const crowded = Math.abs(X(ax) - X(bx)) < 90 && Math.abs(Y(ay) - Y(by)) < 20;
  p.text(`a (${short(ax)}, ${short(ay)})`, X(ax) + (crowded ? 36 : 0), Y(ay) + (crowded ? 18 : nudge(ay)), { color: palette.neon, mono: true });
  p.text(`b (${short(bx)}, ${short(by)})`, X(bx), Y(by) + nudge(by), { mono: true });
}

export function matmul(p: Painter, d: SceneData, time: number): void {
  const left = list<number[]>(d.left);
  const right = list<number[]>(d.right);
  const inner = right.length;
  const columns = right[0]?.length ?? 0;
  if (left.length === 0 || columns === 0) return;
  if (left[0].length !== inner) {
    p.text(`(${left.length}, ${left[0].length}) @ (${inner}, ${columns})`, p.w / 2, p.h / 2 - 14, { mono: true, size: 18 });
    p.text(p.tr('The inner sizes do not match', 'Ukuran dalamnya tidak cocok'), p.w / 2, p.h / 2 + 16, { color: palette.signal });
    return;
  }
  const total = left.length * columns;
  const current = Math.floor(time * 0.9) % total;
  const row = Math.floor(current / columns);
  const column = current % columns;
  const across = inner + columns * 2;
  const size = Math.min(56, (p.w - 130) / across, (p.h - 60) / Math.max(left.length, inner));
  const middle = (p.h - 30) / 2;
  let x = (p.w - across * size - 90) / 2;
  const draw = (values: number[][], shade: (r: number, c: number) => string, seen: (r: number, c: number) => boolean) => {
    const y = middle - (values.length * size) / 2;
    values.forEach((items, r) =>
      items.forEach((value, c) => {
        p.box(x + c * size, y + r * size, size - 4, size - 4, shade(r, c), palette.line, 3);
        if (seen(r, c)) p.text(short(value), x + c * size + size / 2 - 2, y + r * size + size / 2 - 2, { mono: true, size: Math.min(16, size * 0.36), bold: true });
      }),
    );
    x += values[0].length * size;
  };
  const product = left.map((items) => right[0].map((_, c) => items.reduce((sum, value, k) => sum + value * right[k][c], 0)));
  draw(left, (r) => (r === row ? palette.main : palette.deep), () => true);
  p.text('×', x + 20, middle, { size: 22, color: palette.silver });
  x += 45;
  draw(right, (_, c) => (c === column ? palette.main : palette.deep), () => true);
  p.text('=', x + 20, middle, { size: 22, color: palette.silver });
  x += 45;
  draw(product, (r, c) => (r === row && c === column ? palette.mark : palette.deep), (r, c) => r * columns + c <= current);
  const terms = left[row].map((value, k) => `${short(value)}·${short(right[k][column])}`).join(' + ');
  p.text(`${terms} = ${short(product[row][column])}`, p.w / 2, p.h - 18, { mono: true, color: palette.signal, size: 15, width: p.w - 20 });
}

export function descent(p: Painter, d: SceneData, time: number): void {
  const area = p.frame(44, 24, 20, 34);
  const rate = num(d.rate, 0.1);
  let path = list<number>(d.path).map((value) => num(value));
  if (path.length === 0) {
    path = [num(d.start, -1)];
    for (let i = 0; i < num(d.steps, 20); i += 1) path.push(path[i] - rate * 2 * (path[i] - 3));
  }
  const [low, high] = [-3, 9];
  const loss = (w: number) => (w - 3) ** 2;
  const X = (w: number) => area.x + ((w - low) / (high - low)) * area.w;
  const Y = (value: number) => area.y + area.h - (Math.min(value, 40) / 40) * area.h;
  const curve = Array.from({ length: 90 }, (_, i): [number, number] => {
    const w = low + ((high - low) * i) / 89;
    return [X(w), Y(loss(w))];
  });
  p.axes(area, p.tr('weight w', 'bobot w'), 'loss');
  p.path(curve, palette.main, 3);
  const visible = path.filter((w) => w >= low && w <= high);
  const shown = Math.min(visible.length, 1 + (Math.floor(time * 3) % (visible.length + 6)));
  for (let i = 0; i < shown; i += 1) {
    const [x, y] = [X(visible[i]), Y(loss(visible[i]))];
    if (i > 0) p.line(X(visible[i - 1]), Y(loss(visible[i - 1])), x, y, palette.signal, 1.5);
    p.circle(x, y, i === shown - 1 ? 8 : 3.5, i === shown - 1 ? palette.signal : palette.white);
  }
  const now = visible[shown - 1] ?? path[0];
  p.text(`w = ${now.toFixed(3)}`, p.w / 2, 18, { mono: true, color: palette.signal, bold: true, size: 15 });
  p.text(`learning rate = ${rate.toFixed(2)}`, p.w - 20, 18, { mono: true, align: 'right', color: palette.sky });
  if (Math.abs(path[path.length - 1] - 3) > Math.abs(path[0] - 3)) {
    p.text(p.tr('The steps are growing. Lower the learning rate.', 'Langkahnya membesar. Turunkan learning rate.'), p.w / 2, area.y + 26, { color: palette.white });
  }
}

export function histogram(p: Painter, d: SceneData): void {
  const mean = num(d.mean, 70);
  const std = Math.max(0.1, num(d.std, 10));
  const limit = num(d.limit, 80);
  const area = p.frame(24, 24, 26, 34);
  const [low, high] = [20, 120];
  const X = (value: number) => area.x + ((value - low) / (high - low)) * area.w;
  const density = (x: number) => Math.exp(-0.5 * ((x - mean) / std) ** 2);
  const counts = list<number>(d.counts);
  const edges = list<number>(d.edges);
  const top = Math.max(...counts, 1);
  counts.forEach((count, i) => {
    const height = (count / top) * area.h * 0.92;
    p.cell(X(edges[i]) + 1, area.y + area.h - height, Math.max(1, X(edges[i + 1]) - X(edges[i]) - 2), height, edges[i] >= limit ? palette.mark : palette.fill);
  });
  const at = (x: number): [number, number] => [X(x), area.y + area.h - density(x) * area.h * 0.92];
  const range = (from: number, to: number) => Array.from({ length: 100 }, (_, i) => at(from + ((to - from) * i) / 99));
  if (counts.length === 0 && limit < high) {
    p.path([[X(limit), area.y + area.h], ...range(limit, high), [X(high), area.y + area.h]], palette.signal, 1, palette.mark);
  }
  p.path(range(low, high), palette.neon, 3);
  p.axes(area, p.tr('score', 'skor'));
  p.line(X(mean), area.y, X(mean), area.y + area.h, palette.white, 1.5, 5);
  p.line(X(limit), area.y, X(limit), area.y + area.h, palette.signal, 2);
  for (let tick = 40; tick <= 100; tick += 20) p.text(tick, X(tick), area.y + area.h + 10, { size: 11, color: palette.silver, mono: true });
  const z = (limit - mean) / std;
  const k = 1 / (1 + 0.2316419 * Math.abs(z));
  const tail = (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429))));
  const chance = z >= 0 ? tail : 1 - tail;
  p.text(`P(X > ${Math.round(limit)}) = ${chance.toFixed(3)}`, area.x + area.w, 14, { align: 'right', mono: true, bold: true, color: palette.signal, size: 15 });
  p.text(`${p.tr('mean', 'rata-rata')} ${short(Number(mean.toFixed(1)))}   ${p.tr('deviation', 'simpangan')} ${short(Number(std.toFixed(1)))}`, area.x, 14, { align: 'left', mono: true, color: palette.sky });
}

export function sigmoid(p: Painter, d: SceneData): void {
  const weight = num(d.weight, 1);
  const bias = num(d.bias);
  const [low, high] = [num(d.xmin, 0), num(d.xmax, 8)];
  const area = p.frame(48, 24, 24, 36);
  const X = (x: number) => area.x + ((x - low) / (high - low)) * area.w;
  const Y = (y: number) => area.y + area.h - y * area.h;
  p.axes(area, p.tr('study hours', 'jam belajar'));
  [0, 0.5, 1].forEach((value) => {
    p.line(area.x, Y(value), area.x + area.w, Y(value), palette.grid, 1, value === 0.5 ? 5 : 0);
    p.text(value, area.x - 16, Y(value), { mono: true, size: 12, color: palette.silver });
  });
  const middle = -bias / weight;
  if (middle > low && middle < high) {
    p.line(X(middle), area.y, X(middle), area.y + area.h, palette.signal, 2, 6);
    p.text(`x = ${middle.toFixed(2)}`, X(middle) + 8, area.y + 10, { align: 'left', mono: true, color: palette.signal });
  }
  p.path(Array.from({ length: 120 }, (_, i): [number, number] => {
    const x = low + ((high - low) * i) / 119;
    return [X(x), Y(1 / (1 + Math.exp(-(weight * x + bias))))];
  }), palette.neon, 3.5);
  list<number[]>(d.points).forEach(([x, y]) => p.marker(X(x), Y(y), Math.round(y), 6));
  p.text(`w = ${weight.toFixed(2)}   b = ${bias.toFixed(2)}`, area.x + area.w, 12, { align: 'right', mono: true, color: palette.sky });
}
