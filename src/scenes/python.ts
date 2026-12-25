import type { SceneData } from '../content/types';
import { list, num, palette, short, type Painter } from './painter';

export function branch(p: Painter, d: SceneData, time: number): void {
  const value = Math.round(num(d.value));
  const branches = list<[string, number | null, string]>(d.branches);
  const taken = branches.findIndex(([, limit]) => limit === null || value >= limit);
  const row = Math.min(82, (p.h - 30) / branches.length);
  const top = (p.h - row * branches.length) / 2;
  const box = Math.min(220, p.w * 0.36);
  const left = Math.max(96, p.w * 0.24);
  const right = Math.min(p.w - 44, left + box + Math.max(70, p.w * 0.16));
  const trunk = left - 34;
  const middle = (index: number) => top + row * (index + 0.5);
  p.text(value, trunk - 32, middle(0), { mono: true, size: 24, bold: true, color: palette.signal });
  p.line(trunk, middle(0), trunk, middle(branches.length - 1), palette.line, 2);
  p.line(trunk, middle(0), trunk, middle(taken), palette.signal, 3);
  branches.forEach(([label, , result], index) => {
    const y = middle(index);
    const active = index === taken;
    p.alpha(index > taken ? 0.45 : 1);
    p.line(trunk, y, left, y, active ? palette.signal : palette.line, active ? 3 : 2);
    p.box(left, y - row * 0.32, box, row * 0.64, active ? palette.fill : palette.deep, active ? palette.signal : palette.line);
    p.text(`${['if', 'elif'][index] ?? ''} ${label}`.trim(), left + box / 2, y - 8, { mono: true, bold: active, width: box - 12 });
    const verdict = index > taken ? p.tr('skipped', 'dilewati') : active ? 'True' : 'False';
    p.text(verdict, left + box / 2, y + 13, { size: 12, color: active ? palette.signal : palette.silver });
    p.arrow(left + box + 4, y, right - 26, y, active ? palette.signal : palette.line, 2);
    p.circle(right, y, Math.min(22, row * 0.32), active ? palette.signal : palette.deep, active ? palette.white : palette.line);
    p.text(result, right, y, { bold: true, size: 18, color: active ? palette.night : palette.silver });
    p.alpha(1);
  });
  const drop = Math.abs(middle(taken) - middle(0));
  const reach = right - 26 - trunk;
  const spot = ((time * 0.45) % 1) * (drop + reach);
  const x = trunk + Math.max(0, spot - drop);
  if (x > left - 4 && x < left + box + 4) return;
  p.circle(x, middle(0) + Math.min(spot, drop), 5, palette.white);
}

export function slots(p: Painter, d: SceneData): void {
  const values = list<number>(d.values);
  if (values.length === 0) return;
  const [start, stop] = [num(d.start), num(d.stop, values.length)];
  const size = Math.min(82, (p.w - 40) / values.length - 8);
  const left = (p.w - values.length * (size + 8) + 8) / 2;
  const y = p.h * 0.5 - size / 2;
  values.forEach((value, index) => {
    const x = left + index * (size + 8);
    const inside = index >= start && index < stop;
    p.box(x, y, size, size, inside ? palette.fill : palette.deep, inside ? palette.signal : palette.line);
    p.text(short(Math.round(value)), x + size / 2, y + size / 2, { mono: true, size: 20, bold: inside, color: inside ? palette.white : palette.silver });
    p.text(index, x + size / 2, y - 16, { mono: true, color: inside ? palette.signal : palette.silver });
    p.text(index - values.length, x + size / 2, y + size + 18, { mono: true, size: 12, color: palette.silver });
  });
  const picked = values.slice(start, stop).map((value) => short(Math.round(value)));
  p.text(`values[${start}:${stop}]  =  [${picked.join(', ')}]`, p.w / 2, Math.min(p.h - 16, y + size + 56), { mono: true, size: 16, color: palette.sky, width: p.w - 24 });
}

export function repeat(p: Painter, d: SceneData, time: number): void {
  const losses = list<number>(d.losses).map((value) => num(value));
  if (losses.length === 0) return;
  const target = num(d.target, 0.1);
  const cursor = Math.min(losses.length - 1, Math.floor(time * 1.1) % (losses.length + 3));
  const area = p.frame(64, 24, 48, 30);
  const step = area.w / losses.length;
  const peak = Math.max(...losses, target);
  const Y = (value: number) => area.y + area.h - (value / peak) * area.h;
  const running = losses[cursor] > target;
  p.text(`while ${short(losses[cursor])} > ${short(target)}`, p.w / 2, 18, { mono: true, size: 17, bold: true, align: 'right' });
  p.text(running ? 'True' : 'False', p.w / 2 + 16, 18, { mono: true, size: 17, bold: true, align: 'left', color: running ? palette.neon : palette.signal });
  p.axes(area);
  losses.forEach((loss, index) => {
    if (index > cursor) return;
    const width = Math.min(64, step * 0.62);
    const x = area.x + index * step + (step - width) / 2;
    p.box(x, Y(loss), width, area.y + area.h - Y(loss), loss > target ? palette.main : palette.signal, index === cursor ? palette.white : undefined, 2);
    p.text(short(loss), x + width / 2, Y(loss) - 11, { mono: true, size: 12, bold: index === cursor });
    p.text(index, x + width / 2, area.y + area.h + 15, { mono: true, size: 12, color: palette.silver });
  });
  p.line(area.x, Y(target), area.x + area.w, Y(target), palette.signal, 2, 6);
  p.text('target', area.x - 8, Y(target), { mono: true, size: 12, align: 'right', color: palette.signal });
}
