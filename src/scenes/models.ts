import type { SceneData, Text } from '../content/types';
import { mixColor } from '../theme/palettes';
import { classColor, list, num, palette, short, type Painter } from './painter';

const regions = (): string[] => [palette.regionA, palette.regionB, palette.regionC, palette.regionD];

export function plane(p: Painter, d: SceneData): void {
  const bounds = list<number>(d.bounds);
  const [x0, x1, y0, y1] = bounds.length === 4 ? bounds : [0, 8, 0, 8];
  const losses = list<number>(d.losses);
  const side = losses.length > 0 && p.w > 620 ? p.w * 0.3 : 0;
  const area = { ...p.frame(d.ylabel ? 44 : 20, 20 + side, 14, d.xlabel ? 34 : 18) };
  const X = (x: number) => area.x + ((x - x0) / (x1 - x0)) * area.w;
  const Y = (y: number) => area.y + area.h - ((y - y0) / (y1 - y0)) * area.h;
  const inside = (x: number, y: number) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const grid = d.grid as { size: number; values: number[] } | undefined;
  if (grid?.values) {
    const size = Math.round(grid.size);
    const [cw, ch] = [area.w / size, area.h / size];
    const several = Math.max(...grid.values) > 1.01;
    const zones = regions();
    const ramp = Array.from({ length: 17 }, (_, i) => mixColor(palette.regionA, palette.regionB, i / 16));
    grid.values.forEach((value, i) => {
      const color = several ? zones[Math.round(value) % zones.length] : ramp[Math.round(Math.max(0, Math.min(1, num(value))) * 16)];
      p.cell(area.x + (i % size) * cw, area.y + area.h - (Math.floor(i / size) + 1) * ch, cw + 0.7, ch + 0.7, color);
    });
  }
  p.axes(area, d.xlabel as Text, d.ylabel as Text);
  const points = list<number[]>(d.points);
  const line = list<number>(d.line);
  if (line.length === 2) {
    const at = (x: number) => line[0] * x + line[1];
    if (d.residuals) points.forEach(([x, y]) => p.line(X(x), Y(y), X(x), Y(at(x)), palette.signal, 2, 4));
    p.line(X(x0), Y(at(x0)), X(x1), Y(at(x1)), palette.neon, 3);
    if (d.residuals && points.length > 0) {
      const mse = points.reduce((sum, [x, y]) => sum + (y - at(x)) ** 2, 0) / points.length;
      p.text(`y = ${line[0].toFixed(2)}x + ${line[1].toFixed(2)}`, area.x + 14, area.y + 14, { align: 'left', mono: true, color: palette.sky });
      p.text(`MSE = ${mse.toFixed(2)}`, area.x + 14, area.y + 36, { align: 'left', mono: true, bold: true, color: palette.signal, size: 15 });
    }
  }
  points.forEach(([x, y, kind]) => p.marker(X(x), Y(y), Math.round(num(kind))));
  const query = list<number>(d.query);
  if (query.length === 2) drawNeighbors(p, points, query, num(d.k, 5), X, Y);
  list<number[]>(d.centroids).forEach(([x, y]) => {
    if (!inside(x, y)) return;
    p.circle(X(x), Y(y), 12, palette.night, palette.signal, 3);
    p.line(X(x) - 5, Y(y), X(x) + 5, Y(y), palette.signal, 2.5);
    p.line(X(x), Y(y) - 5, X(x), Y(y) + 5, palette.signal, 2.5);
  });
  if (side > 0) drawCurve(p, { x: p.w - side + 24, y: 40, w: side - 44, h: p.h - 80 }, [losses], [palette.neon], 'loss');
}

function drawNeighbors(p: Painter, points: number[][], query: number[], k: number, X: (x: number) => number, Y: (y: number) => number): void {
  const [qx, qy] = query;
  const nearest = points
    .map((point) => ({ point, distance: Math.hypot(point[0] - qx, point[1] - qy) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, Math.max(0, Math.min(50, Math.round(k))));
  const votes = new Map<number, number>();
  nearest.forEach(({ point }) => {
    const kind = Math.round(point[2]);
    votes.set(kind, (votes.get(kind) ?? 0) + 1);
    p.line(X(qx), Y(qy), X(point[0]), Y(point[1]), palette.white, 1.5);
    p.circle(X(point[0]), Y(point[1]), 9, undefined, palette.white, 1.5);
  });
  const winner = [...votes].sort((a, b) => b[1] - a[1])[0]?.[0];
  p.circle(X(qx), Y(qy), 11, winner === undefined ? palette.night : classColor(winner), palette.white, 3);
  p.text('?', X(qx), Y(qy), { bold: true, color: winner === undefined ? palette.white : palette.night });
  p.text(`k = ${Math.round(k)}`, p.w - 24, 24, { align: 'right', mono: true, bold: true, size: 16, color: palette.signal });
}

function drawCurve(p: Painter, area: { x: number; y: number; w: number; h: number }, series: number[][], colors: string[], label: string): void {
  const values = series.flat().map((value) => num(value));
  const top = Math.max(...values, 1e-6);
  p.axes(area);
  p.text(label, area.x + area.w / 2, area.y - 14, { color: palette.silver });
  series.forEach((items, index) => {
    p.path(items.map((value, i): [number, number] => [area.x + (i / Math.max(1, items.length - 1)) * area.w, area.y + area.h - (num(value) / top) * area.h]), colors[index], 3);
  });
  p.text(top.toFixed(2), area.x + 6, area.y + 4, { align: 'left', size: 11, mono: true, color: palette.silver });
}

export function curves(p: Painter, d: SceneData): void {
  const series = list<{ name: Text; values: number[] }>(d.series);
  const area = p.frame(30, 130, 36, 36);
  const colors = [palette.neon, palette.signal, palette.white];
  drawCurve(p, area, series.map((item) => item.values), colors, 'log loss');
  p.text(d.xlabel as Text, area.x + area.w / 2, area.y + area.h + 20, { color: palette.silver, size: 12 });
  const top = Math.max(...series.flatMap((item) => item.values), 1e-6);
  const ends = series.map((item) => area.y + area.h - (item.values[item.values.length - 1] / top) * area.h);
  if (ends.length === 2 && Math.abs(ends[0] - ends[1]) < 18) {
    const middle = (ends[0] + ends[1]) / 2;
    const lower = ends[0] > ends[1] ? 0 : 1;
    ends[lower] = middle + 9;
    ends[1 - lower] = middle - 9;
  }
  series.forEach((item, i) => p.text(`${p.say(item.name)} ${short(item.values[item.values.length - 1])}`, area.x + area.w + 10, ends[i], { align: 'left', color: colors[i], bold: true }));
}

export function confusion(p: Painter, d: SceneData): void {
  const [tp, fp, fn, tn] = [d.tp, d.fp, d.fn, d.tn].map((value) => Math.round(num(value)));
  const size = Math.min(112, (p.h - 54) / 2, p.w * 0.2);
  const x = p.w * 0.34 - size;
  const y = (p.h - size * 2) / 2 + 14;
  const cells: [number, string, boolean][] = [[tp, 'TP', true], [fn, 'FN', false], [fp, 'FP', false], [tn, 'TN', true]];
  const most = Math.max(tp, fp, fn, tn, 1);
  cells.forEach(([value, name, good], i) => {
    const cx = x + (i % 2) * size;
    const cy = y + Math.floor(i / 2) * size;
    const strength = value / most;
    p.box(cx + 2, cy + 2, size - 4, size - 4, good ? mixColor(palette.deep, palette.main, strength) : mixColor(palette.deep, palette.mark, strength), palette.line);
    p.text(value, cx + size / 2, cy + size / 2 - 6, { mono: true, bold: true, size: 24 });
    p.text(name, cx + size / 2, cy + size / 2 + 20, { mono: true, size: 12, color: palette.silver });
  });
  p.text(p.tr('predicted 1', 'ditebak 1'), x + size / 2, y - 12, { size: 12, color: palette.sky });
  p.text(p.tr('predicted 0', 'ditebak 0'), x + size * 1.5, y - 12, { size: 12, color: palette.sky });
  p.text(p.tr('actual 1', 'asli 1'), x - 10, y + size / 2, { align: 'right', size: 12, color: palette.sky });
  p.text(p.tr('actual 0', 'asli 0'), x - 10, y + size * 1.5, { align: 'right', size: 12, color: palette.sky });
  const ratio = (top: number, bottom: number) => (bottom > 0 ? top / bottom : 0);
  const precision = ratio(tp, tp + fp);
  const recall = ratio(tp, tp + fn);
  const metrics: [string, number][] = [
    [p.tr('accuracy', 'akurasi'), ratio(tp + tn, tp + tn + fp + fn)],
    ['precision', precision],
    ['recall', recall],
    ['F1', ratio(2 * precision * recall, precision + recall)],
  ];
  const left = p.w * 0.56;
  const width = p.w - left - 70;
  metrics.forEach(([name, value], i) => {
    const row = y + 14 + i * ((size * 2 - 28) / 3);
    p.text(name, left, row - 13, { align: 'left', size: 13, color: palette.silver });
    p.box(left, row - 3, width, 10, palette.deep, palette.line, 3);
    p.box(left, row - 3, width * value, 10, palette.neon, undefined, 3);
    p.text(value.toFixed(2), left + width + 12, row + 2, { align: 'left', mono: true, bold: true });
  });
}

interface TreeNode {
  readonly left: number;
  readonly right: number;
  readonly text: string;
  readonly counts: readonly number[];
}

export function tree(p: Painter, d: SceneData): void {
  const nodes = list<TreeNode>(d.nodes);
  if (nodes.length === 0) return;
  const limit = num(d.depth, 9);
  const placed: { node: TreeNode; x: number; level: number; parent: number }[] = [];
  let leaves = 0;
  let deepest = 0;
  const visit = (index: number, level: number, parent: number): number => {
    const node = nodes[index];
    if (!node) return leaves;
    deepest = Math.max(deepest, level);
    const slot = placed.push({ node, x: 0, level, parent }) - 1;
    const split = node.left >= 0 && level < limit;
    const x = split ? (visit(node.left, level + 1, slot) + visit(node.right, level + 1, slot)) / 2 : (leaves += 1) - 0.5;
    placed[slot].x = x;
    return x;
  };
  visit(0, 0, -1);
  const rowHeight = p.h / (deepest + 1);
  const width = Math.min(190, p.w / leaves - 10, p.w - 20);
  const height = Math.min(66, rowHeight - 18);
  const X = (item: { x: number }) => (item.x / leaves) * p.w;
  const Y = (item: { level: number }) => (item.level + 0.5) * rowHeight;
  placed.forEach((item) => {
    const parent = placed[item.parent];
    if (!parent) return;
    p.line(X(parent), Y(parent) + height / 2, X(item), Y(item) - height / 2, palette.main, 2);
    const yes = item.x < parent.x;
    p.text(yes ? p.tr('yes', 'ya') : p.tr('no', 'tidak'), (X(parent) + X(item)) / 2 + (yes ? -18 : 20), (Y(parent) + Y(item)) / 2, { size: 12, color: palette.silver });
  });
  placed.forEach((item) => {
    const leaf = item.node.left < 0 || item.level >= limit;
    const [x, y] = [X(item) - width / 2, Y(item) - height / 2];
    p.box(x, y, width, height, leaf ? palette.fill : palette.deep, leaf ? palette.neon : palette.line);
    const mixed = leaf && item.node.left >= 0;
    p.text(mixed ? p.tr('mixed group', 'kelompok campur') : item.node.text, X(item), y + height * 0.34, { size: 13, bold: leaf, width: width - 10 });
    const total = item.node.counts.reduce((a, b) => a + b, 0) || 1;
    let offset = x + 10;
    item.node.counts.forEach((count, i) => {
      const part = (count / total) * (width - 20);
      p.cell(offset, y + height * 0.66, part, 7, classColor(i));
      offset += part;
    });
  });
}

export function forest(p: Painter, d: SceneData, time: number): void {
  const count = Math.max(1, Math.min(400, Math.round(num(d.trees, 25))));
  const votes = list<number>(d.votes);
  const area = { x: 20, y: 34, w: p.w - 40, h: p.h - 84 };
  const columns = Math.ceil(Math.sqrt((count * area.w) / area.h));
  const rows = Math.ceil(count / columns);
  const size = Math.min(area.w / columns, area.h / rows, 74);
  const left = (p.w - columns * size) / 2;
  const top = area.y + (area.h - rows * size) / 2;
  let positive = 0;
  for (let i = 0; i < count; i += 1) {
    const vote = votes[i % Math.max(1, votes.length)] ?? 1;
    positive += vote;
    const x = left + (i % columns) * size + size / 2;
    const y = top + Math.floor(i / columns) * size + size / 2;
    const color = vote ? palette.neon : palette.signal;
    const sway = Math.sin(time * 1.4 + i) * size * 0.02;
    p.line(x, y + size * 0.36, x, y, palette.silver, Math.max(1, size * 0.05));
    const crown = (scale: number, base: number): [number, number][] => [[x + sway, y - size * 0.4 * scale], [x + size * 0.28 * scale, y + base * size], [x - size * 0.28 * scale, y + base * size], [x + sway, y - size * 0.4 * scale]];
    p.path(crown(1, 0.12), palette.night, 1, color);
  }
  p.text(`${count} ${p.tr(count === 1 ? 'tree' : 'trees', 'pohon')}`, p.w / 2, 16, { color: palette.sky, bold: true });
  const share = positive / count;
  const width = p.w - 80;
  p.box(40, p.h - 34, width, 12, palette.signal, undefined, 2);
  p.box(40, p.h - 34, width * share, 12, palette.neon, undefined, 2);
  p.text(`${p.tr('class 1', 'kelas 1')} ${Math.round(share * 100)}%`, 40, p.h - 10, { align: 'left', size: 12 });
  p.text(`${p.tr('class 0', 'kelas 0')} ${Math.round((1 - share) * 100)}%`, 40 + width, p.h - 10, { align: 'right', size: 12 });
}
