import type { SceneData } from '../content/types';
import { list, num, palette, short, type Painter } from './painter';

const MAX_SHOWN = 10;

export function network(p: Painter, d: SceneData, time: number): void {
  const layers = list<number>(d.layers).slice(0, 8);
  if (layers.length < 2) return;
  const activations = list<string>(d.activations);
  const backward = num(d.flow, 1) < 0;
  const inputs = list<number>(d.inputs);
  const weights = list<number>(d.weights);
  const single = weights.length > 0 && weights.length === layers[0] && layers.length === 2;
  const area = { x: single ? 110 : 70, y: 22, w: p.w - (single ? 230 : 140), h: p.h - 74 };
  const columns = layers.map((count, layer) => {
    const shown = Math.min(count, MAX_SHOWN);
    const x = area.x + (layer / (layers.length - 1)) * area.w;
    const gap = Math.min(44, area.h / shown);
    return Array.from({ length: shown }, (_, i) => ({ x, y: area.y + area.h / 2 + (i - (shown - 1) / 2) * gap }));
  });
  const phase = (time * 0.42) % 1;
  const progress = (backward ? 1 - phase : phase) * (layers.length - 1);
  columns.slice(1).forEach((nodes, layer) => {
    const local = progress - layer;
    nodes.forEach((to, j) =>
      columns[layer].forEach((from, i) => {
        const weight = single ? weights[i] : Math.sin(i * 12.9 + j * 78.2 + layer * 37.7);
        p.alpha(single ? 0.9 : 0.22 + Math.abs(weight) * 0.4);
        p.line(from.x, from.y, to.x, to.y, weight >= 0 ? palette.main : palette.silver, single ? 1 + Math.min(6, Math.abs(weight) * 3) : 1);
        p.alpha(1);
        if (single) p.text(`w=${weight.toFixed(1)}`, from.x + (to.x - from.x) * 0.34, from.y + (to.y - from.y) * 0.34 - 11, { size: 12, mono: true, color: palette.sky });
        if (local >= 0 && local < 1 && (i + j) % Math.ceil((nodes.length * columns[layer].length) / 28) === 0) {
          p.circle(from.x + (to.x - from.x) * local, from.y + (to.y - from.y) * local, 3, backward ? palette.signal : palette.white);
        }
      }),
    );
  });
  columns.forEach((nodes, layer) => {
    const glow = Math.max(0, 1 - Math.abs(progress - layer) * 1.8);
    const radius = Math.min(13, area.h / nodes.length / 2.6);
    nodes.forEach(({ x, y }, i) => {
      p.circle(x, y, radius, layer === 0 ? palette.deep : palette.fill, glow > 0.3 ? palette.signal : palette.neon, 2);
      if (single && layer === 0) p.text(num(inputs[i]).toFixed(1), x - 24, y, { align: 'right', mono: true });
    });
    const { x } = nodes[0];
    const role = layer === 0 ? p.tr('input', 'masukan') : layer === layers.length - 1 ? p.tr('output', 'keluaran') : p.tr('hidden', 'tersembunyi');
    p.text(layers[layer], x, p.h - 38, { mono: true, bold: true, size: 15, color: palette.signal });
    p.text(role, x, p.h - 21, { size: 12, color: palette.silver });
    if (layer > 0 && activations[layer - 1]) p.text(activations[layer - 1], x, p.h - 7, { size: 12, mono: true, color: palette.sky, width: Math.min(136, area.w / (layers.length - 1)) });
    if (layers[layer] > MAX_SHOWN) p.text(`+${layers[layer] - MAX_SHOWN}`, x, 10, { size: 12, mono: true, color: palette.silver });
  });
  if (single && d.output !== undefined) {
    const { x, y } = columns[1][0];
    p.text(num(d.output).toFixed(3), x + 24, y, { align: 'left', mono: true, bold: true, size: 18, color: palette.signal });
    p.text(`b=${num(d.bias).toFixed(1)}`, x, y - 28, { mono: true, size: 12, color: palette.sky });
  } else {
    const total = layers.slice(1).reduce((sum, count, i) => sum + layers[i] * count + count, 0);
    p.text(`${total} ${p.tr('parameters', 'parameter')}`, p.w - 14, 12, { align: 'right', mono: true, color: palette.sky, size: 12 });
  }
}

export function conv(p: Painter, d: SceneData, time: number): void {
  const image = list<number[]>(d.image);
  const kernel = list<number[]>(d.kernel);
  const n = image.length;
  const k = kernel.length;
  const m = n - k + 1;
  if (n === 0 || m < 1) return;
  const units = n + k + m;
  const size = Math.min((p.w - 120) / units, (p.h - 66) / n, 40);
  const step = Math.floor(time * 2) % (m * m);
  const [row, column] = [Math.floor(step / m), step % m];
  const middle = p.h / 2 - 6;
  let x = (p.w - units * size - 90) / 2;
  const answer = (i: number, j: number) => kernel.reduce((sum, items, a) => sum + items.reduce((part, value, b) => part + value * num(image[i + a]?.[j + b]), 0), 0);
  const drawGrid = (count: number, label: string, value: (r: number, c: number) => number | null, fill: (r: number, c: number) => string) => {
    const y = middle - (count * size) / 2;
    for (let r = 0; r < count; r += 1) {
      for (let c = 0; c < count; c += 1) {
        const content = value(r, c);
        p.box(x + c * size, y + r * size, size - 2, size - 2, fill(r, c), palette.line, 2);
        if (content !== null) p.text(short(content), x + c * size + size / 2 - 1, y + r * size + size / 2, { mono: true, size: Math.min(14, size * 0.42), color: content > 6 && content < 10 ? palette.night : palette.white });
      }
    }
    p.text(label, x + (count * size) / 2, y + count * size + 14, { color: palette.silver, size: 12 });
    x += count * size;
  };
  const start = x;
  drawGrid(n, p.tr('image', 'gambar'), (r, c) => image[r][c], (r, c) => (image[r][c] > 5 ? palette.sky : palette.deep));
  p.box(start + column * size - 1, middle - (n * size) / 2 + row * size - 1, k * size, k * size, undefined, palette.signal, 2);
  p.box(start + column * size, middle - (n * size) / 2 + row * size, k * size - 2, k * size - 2, undefined, palette.signal, 2);
  p.text('×', x + 20, middle, { size: 20, color: palette.silver });
  x += 45;
  drawGrid(k, 'kernel', (r, c) => kernel[r][c], () => palette.fill);
  p.text('=', x + 20, middle, { size: 20, color: palette.silver });
  x += 45;
  drawGrid(m, p.tr('output', 'hasil'), (r, c) => (r * m + c <= step ? answer(r, c) : null), (r, c) => (r === row && c === column ? palette.mark : Math.abs(answer(r, c)) > 0 && r * m + c <= step ? palette.main : palette.deep));
}

export function attention(p: Painter, d: SceneData, time: number): void {
  const tokens = list<string>(d.tokens);
  const weights = list<number[]>(d.weights);
  const count = weights.length;
  if (count === 0) return;
  const row = Math.max(0, Math.min(count - 1, Math.round(num(d.row))));
  const size = Math.min(48, (p.h - 50) / count, (p.w * 0.42) / count);
  const left = Math.max(74, p.w * 0.2 - (count * size) / 4);
  const top = (p.h - count * size) / 2 + 12;
  weights.forEach((items, r) => {
    p.text(tokens[r], left - 10, top + (r + 0.5) * size, { align: 'right', mono: true, size: 12, color: r === row ? palette.signal : palette.silver });
    items.forEach((value, c) => {
      const strength = Math.min(1, num(value) * 1.4);
      p.box(left + c * size, top + r * size, size - 2, size - 2, `rgb(${10 + strength * 21},${26 + strength * 150},${63 + strength * 192})`, r === row ? palette.signal : undefined, 2);
      p.text(num(value).toFixed(2), left + c * size + size / 2 - 1, top + r * size + size / 2, { mono: true, size: Math.min(12, size * 0.3), color: strength > 0.75 ? palette.night : palette.white });
    });
  });
  tokens.forEach((token, c) => p.text(token, left + (c + 0.5) * size, top - 10, { mono: true, size: 11, color: palette.silver, width: size }));
  const from = left + count * size + 50;
  if (p.w - from < 180) return;
  const gap = (p.w - from - 40) / Math.max(1, count - 1);
  const [upper, lower] = [p.h * 0.24, p.h * 0.78];
  const X = (i: number) => from + i * gap;
  weights[row].forEach((value, i) => {
    p.alpha(0.15 + num(value));
    p.line(X(row), upper + 14, X(i), lower - 14, palette.neon, 1 + num(value) * 14);
    p.alpha(1);
    const local = (time * 0.6 + i * 0.1) % 1;
    if (num(value) > 0.08) p.circle(X(i) + (X(row) - X(i)) * local, lower - 14 + (upper - lower + 28) * local, 3.5, palette.signal);
    p.text(tokens[i], X(i), lower, { mono: true, width: gap - 6 });
    p.text(`${Math.round(num(value) * 100)}%`, X(i), lower + 18, { mono: true, size: 12, color: palette.sky });
  });
  p.text(tokens[row], X(row), upper, { mono: true, bold: true, size: 16, color: palette.signal });
}

export function tokens(p: Painter, d: SceneData, time: number): void {
  const pieces = list<string>(d.tokens).slice(0, 12);
  const ids = list<number>(d.ids);
  if (pieces.length === 0) return;
  const columns = Math.min(pieces.length, Math.max(2, Math.floor(p.w / 128)));
  const rows = Math.ceil(pieces.length / columns);
  const w = Math.min(150, (p.w - 24) / columns - 10);
  const h = Math.min(120, (p.h - 20) / rows - 12);
  const left = (p.w - columns * (w + 10) + 10) / 2;
  const top = (p.h - rows * (h + 12) + 12) / 2;
  const active = Math.floor(time * 1.1) % pieces.length;
  pieces.forEach((piece, i) => {
    const x = left + (i % columns) * (w + 10);
    const y = top + Math.floor(i / columns) * (h + 12);
    p.box(x, y, w, h, i === active ? palette.fill : palette.deep, piece.startsWith('##') ? palette.signal : palette.neon);
    p.text(piece, x + w / 2, y + h * 0.26, { mono: true, bold: true, size: 15, width: w - 10 });
    p.text(Math.round(num(ids[i])), x + w / 2, y + h * 0.52, { mono: true, color: palette.sky });
    const bars = Math.floor((w - 20) / 7);
    for (let b = 0; b < bars; b += 1) {
      const value = Math.sin(num(ids[i]) * 0.37 + b * 1.9);
      p.cell(x + 10 + b * 7, y + h * 0.82 - Math.max(0, value) * h * 0.13, 5, Math.abs(value) * h * 0.13 + 1, value > 0 ? palette.neon : palette.silver);
    }
  });
}

export function retrieval(p: Painter, d: SceneData, time: number): void {
  const documents = list<{ text: string; score: number }>(d.documents);
  const top = Math.round(num(d.top));
  const ranking = documents.map((item, index) => ({ index, score: num(item.score) })).sort((a, b) => b.score - a.score);
  const chosen = new Set(ranking.slice(0, top).map((item) => item.index));
  const best = ranking[0]?.index;
  const head = 46;
  p.box(16, 10, p.w - 32, head - 8, palette.fill, palette.signal);
  p.text(p.say(d.query as string), p.w / 2, 10 + (head - 8) / 2, { bold: true, size: 15, width: p.w - 60 });
  const row = Math.min(58, (p.h - head - 20) / Math.max(1, documents.length));
  const scoreWidth = Math.min(200, p.w * 0.26);
  documents.forEach((item, i) => {
    const y = head + 14 + i * row;
    const active = chosen.has(i) || (top === 0 && i === best);
    p.box(16, y, p.w - 32, row - 8, active ? palette.dim : palette.deep, active ? palette.neon : palette.line);
    p.text(item.text, 30, y + (row - 8) / 2, { align: 'left', width: p.w - scoreWidth - 90, color: active ? palette.white : palette.silver });
    const x = p.w - scoreWidth - 28;
    const value = Math.max(0, Math.min(1, num(item.score)));
    p.box(x, y + (row - 8) / 2 - 4, scoreWidth - 52, 8, palette.night, palette.line, 2);
    p.box(x, y + (row - 8) / 2 - 4, (scoreWidth - 52) * value, 8, active ? palette.neon : palette.main, undefined, 2);
    p.text(num(item.score).toFixed(2), p.w - 30, y + (row - 8) / 2, { align: 'right', mono: true, bold: active });
    if (active) p.circle(x + (scoreWidth - 52) * value * ((time * 0.6) % 1), y + (row - 8) / 2, 4, palette.signal);
  });
}
