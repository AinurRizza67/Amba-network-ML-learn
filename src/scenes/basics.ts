import type { SceneData, Text } from '../content/types';
import { list, num, palette, short, type Painter } from './painter';

type Label = string | Text;

export function vars(p: Painter, d: SceneData): void {
  const items = list<[string, string, string]>(d.items);
  const focus = num(d.focus, -1);
  const columns = Math.min(items.length, p.w < 520 ? 2 : 4) || 1;
  const rows = Math.ceil(items.length / columns);
  const w = Math.min(190, (p.w - 32) / columns - 14);
  const h = Math.min(104, (p.h - 24) / rows - 16);
  const left = (p.w - columns * (w + 14) + 14) / 2;
  const top = (p.h - rows * (h + 16) + 16) / 2;
  items.forEach(([name, type, value], index) => {
    const x = left + (index % columns) * (w + 14);
    const y = top + Math.floor(index / columns) * (h + 16);
    const active = focus < 0 || focus === index;
    p.alpha(active ? 1 : 0.45);
    p.box(x, y, w, h, palette.deep, focus === index ? palette.signal : palette.line);
    p.text(name, x + 12, y + 18, { align: 'left', color: palette.sky, mono: true, width: w - 24 });
    p.text(value, x + w / 2, y + h / 2 + 2, { mono: true, size: 19, bold: true, width: w - 20 });
    p.text(type, x + 12, y + h - 16, { align: 'left', color: palette.signal, size: 12, mono: true });
    p.alpha(1);
  });
}

export function loop(p: Painter, d: SceneData, time: number): void {
  const values = list<number>(d.values);
  if (values.length === 0) return;
  const threshold = num(d.threshold);
  const cursor = Math.floor(time * 1.3) % (values.length + 2);
  const size = Math.min(64, (p.w - 40) / values.length - 8);
  const left = (p.w - values.length * (size + 8) + 8) / 2;
  const y = p.h * 0.24;
  const kept: number[] = [];
  values.forEach((value, index) => {
    const x = left + index * (size + 8);
    const seen = index <= cursor;
    const passed = value >= threshold;
    if (seen && passed) kept.push(value);
    const active = index === cursor;
    p.box(x, y, size, size, active ? palette.main : palette.deep, seen && passed ? palette.neon : palette.line);
    p.text(short(value), x + size / 2, y + size / 2, { mono: true, size: 17, bold: true, color: seen && !passed ? palette.silver : palette.white });
    p.text(index, x + size / 2, y - 12, { mono: true, size: 12, color: palette.silver });
    if (active) p.arrow(x + size / 2, y + size + 34, x + size / 2, y + size + 6, palette.signal);
  });
  const mean = kept.length > 0 ? kept.reduce((a, b) => a + b, 0) / kept.length : 0;
  p.text(`${p.tr('keep if value >=', 'ambil jika nilai >=')} ${short(Math.round(threshold))}`, p.w / 2, p.h * 0.7, { color: palette.sky, size: 14 });
  p.text(`[${kept.map(short).join(', ')}]`, p.w / 2, p.h * 0.8, { mono: true, size: 15, width: p.w - 30 });
  if (kept.length > 0) {
    p.text(`${p.tr('mean', 'rata-rata')} = ${short(mean)}`, p.w / 2, p.h * 0.9, { color: palette.signal, mono: true });
  }
}

export function machine(p: Painter, d: SceneData, time: number): void {
  const inputs = list<string>(d.inputs);
  const w = Math.min(230, p.w * 0.34);
  const h = Math.min(120, p.h * 0.5);
  const x = (p.w - w) / 2;
  const y = (p.h - h) / 2;
  p.box(x, y, w, h, palette.deep, palette.neon, 6);
  p.text(p.say(d.name as Label), p.w / 2, p.h / 2, { mono: true, size: 18, bold: true, width: w - 16 });
  inputs.forEach((value, index) => {
    const row = p.h / 2 + (index - (inputs.length - 1) / 2) * 38;
    p.text(value, x - 74, row, { mono: true, align: 'right', color: palette.sky, width: x - 84 });
    p.arrow(x - 64, row, x - 4, row, palette.line, 2);
    p.circle(x - 64 + ((time * 0.5 + index * 0.2) % 1) * 56, row, 4, palette.signal);
  });
  p.arrow(x + w + 4, p.h / 2, x + w + 64, p.h / 2, palette.line, 2);
  p.circle(x + w + 4 + ((time * 0.5) % 1) * 54, p.h / 2, 4, palette.signal);
  p.text(p.say(d.output as Label), x + w + 74, p.h / 2, { mono: true, align: 'left', size: 20, bold: true, color: palette.signal });
}

function gridBox(p: Painter, rows: number[][], x: number, y: number, size: number, shade: (r: number, c: number) => string | undefined): void {
  rows.forEach((row, r) =>
    row.forEach((value, c) => {
      p.box(x + c * size, y + r * size, size - 4, size - 4, shade(r, c) ?? palette.deep, palette.line, 3);
      p.text(short(value), x + c * size + size / 2 - 2, y + r * size + size / 2 - 2, { mono: true, size: Math.min(17, size * 0.32) });
    }),
  );
}

export function matrix(p: Painter, d: SceneData, time: number): void {
  const rows = list<number[]>(d.rows);
  const columns = rows[0]?.length ?? 0;
  if (columns === 0) return;
  const axis = num(d.axis, -1);
  const extra = axis >= 0 ? 1.4 : 0;
  const size = Math.min(68, (p.h - 50) / (rows.length + (axis === 0 ? extra : 0)), (p.w - 60) / (columns + (axis === 1 ? extra + 0.6 : 0)));
  const x = (p.w - columns * size) / 2;
  const y = (p.h - (rows.length + (axis === 0 ? extra : 0)) * size) / 2 + 12;
  const sweep = Math.floor(time * 1.2) % (axis === 0 ? columns : rows.length);
  gridBox(p, rows, x, y, size, (r, c) => ((axis === 0 && c === sweep) || (axis === 1 && r === sweep) ? palette.main : undefined));
  p.text(`shape = (${rows.length}, ${columns})`, p.w / 2, y - 16, { mono: true, color: palette.signal });
  const label = p.tr('mean', 'rata-rata');
  if (axis === 0) {
    const bottom = y + rows.length * size + size * 0.35;
    for (let c = 0; c < columns; c += 1) {
      const mean = rows.reduce((sum, row) => sum + row[c], 0) / rows.length;
      p.text(short(mean), x + c * size + size / 2 - 2, bottom + size * 0.25, { mono: true, color: c === sweep ? palette.signal : palette.sky, bold: true, size: 15 });
    }
    p.text(label, x - 12, bottom + size * 0.25, { align: 'right', color: palette.silver });
  } else if (axis === 1) {
    rows.forEach((row, r) => {
      const mean = row.reduce((a, b) => a + b, 0) / columns;
      p.text(`${label} ${short(mean)}`, x + columns * size + 12, y + r * size + size / 2, { mono: true, align: 'left', color: r === sweep ? palette.signal : palette.sky });
    });
  }
}

export function table(p: Painter, d: SceneData): void {
  const columns = list<string>(d.columns);
  const rows = list<unknown[]>(d.rows);
  const marked = new Set(list<number>(d.marked));
  const result = d.result as { labels: string[]; values: number[] } | undefined;
  const wide = result && p.w > 560;
  const area = p.frame(16, 16, 12, 12);
  const width = wide ? area.w * 0.6 : area.w;
  if (columns.length > 0 && (wide || !result || p.w > 0)) {
    const height = Math.min(36, area.h / (rows.length + 1));
    const cell = width / columns.length;
    columns.forEach((name, c) => p.text(name, area.x + c * cell + 12, area.y + height / 2, { align: 'left', mono: true, bold: true, color: palette.sky, width: cell - 16 }));
    p.line(area.x, area.y + height, area.x + width, area.y + height, palette.neon, 1.5);
    rows.forEach((row, r) => {
      const y = area.y + (r + 1) * height;
      if (marked.has(r)) p.cell(area.x, y + 2, width, height - 3, palette.fill);
      row.forEach((value, c) => {
        const missing = value === null || value === undefined;
        p.text(missing ? 'NaN' : typeof value === 'number' ? short(value) : String(value), area.x + c * cell + 12, y + height / 2, { align: 'left', mono: true, color: missing ? palette.signal : palette.white, width: cell - 16 });
      });
    });
  }
  if (wide) drawBars(p, { x: area.x + width + 40, y: area.y + 14, w: area.w - width - 50, h: area.h - 44 }, result.labels, result.values, '');
}

function drawBars(p: Painter, area: { x: number; y: number; w: number; h: number }, labels: Label[], values: number[], unit: string): void {
  const top = Math.max(...values, 1e-6);
  const step = area.w / values.length;
  const width = Math.min(88, step * 0.6);
  p.line(area.x, area.y + area.h, area.x + area.w, area.y + area.h, palette.line, 1.5);
  values.forEach((value, index) => {
    const height = Math.max(0, (value / top) * (area.h - 24));
    const x = area.x + index * step + (step - width) / 2;
    p.box(x, area.y + area.h - height, width, height, value === top ? palette.neon : palette.main, undefined, 3);
    p.text(`${short(value)}${unit}`, x + width / 2, area.y + area.h - height - 12, { mono: true, bold: true });
    p.text(labels[index], x + width / 2, area.y + area.h + 15, { color: palette.silver, width: step - 4 });
  });
}

export function bars(p: Painter, d: SceneData): void {
  const values = list<number>(d.values).map((value) => num(value));
  if (values.length === 0) return;
  const title = d.title as Label | undefined;
  const area = p.frame(24, 24, title ? 36 : 14, 30);
  if (title) p.text(title, p.w / 2, 16, { color: palette.sky });
  drawBars(p, area, list<Label>(d.labels), values, typeof d.unit === 'string' ? d.unit : '');
}

export function flow(p: Painter, d: SceneData, time: number): void {
  const nodes = list<Label>(d.nodes);
  const active = num(d.active);
  const vertical = p.w < 560;
  const span = (vertical ? p.h : p.w) / nodes.length;
  const w = vertical ? Math.min(220, p.w - 40) : Math.min(140, span - 34);
  const h = vertical ? Math.min(40, span - 14) : 60;
  nodes.forEach((label, index) => {
    const cx = vertical ? p.w / 2 : span * (index + 0.5);
    const cy = vertical ? span * (index + 0.5) : p.h / 2;
    const reached = index <= active;
    if (index > 0) {
      const from = (vertical ? cy : cx) - span + (vertical ? h : w) / 2 + 4;
      const to = (vertical ? cy : cx) - (vertical ? h : w) / 2 - 4;
      if (vertical) p.arrow(cx, from, cx, to, palette.line, 2);
      else p.arrow(from, cy, to, cy, palette.line, 2);
      const spot = from + (to - from) * ((time * 0.7 + index * 0.13) % 1);
      if (reached) p.circle(vertical ? cx : spot, vertical ? spot : cy, 4, palette.signal);
    }
    p.box(cx - w / 2, cy - h / 2, w, h, reached ? palette.fill : palette.deep, index === active ? palette.signal : palette.line);
    p.text(label, cx, cy, { bold: index === active, width: w - 10 });
  });
}
