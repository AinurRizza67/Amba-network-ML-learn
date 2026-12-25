import type { Language, Text } from '../content/types';
import { palette } from '../theme/theme';

export { palette };

export const classColor = (kind: number): string =>
  [palette.neon, palette.signal, palette.white, palette.second][kind % 4];

export interface Area {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

type Label = string | number | Text | null | undefined;
interface TextStyle {
  readonly color?: string;
  readonly size?: number;
  readonly align?: CanvasTextAlign;
  readonly mono?: boolean;
  readonly bold?: boolean;
  readonly width?: number;
}

const NUMBER_FONT = '"Times New Roman", Tinos, serif';
const NUMBER_SCALE = 1.2;

export class Painter {
  readonly w: number;
  readonly h: number;
  private readonly context: CanvasRenderingContext2D;
  private readonly language: Language;

  constructor(context: CanvasRenderingContext2D, w: number, h: number, language: Language) {
    this.context = context;
    this.w = w;
    this.h = h;
    this.language = language;
  }

  say(value: Label): string {
    if (value === null || value === undefined) return '';
    return typeof value === 'object' ? String(value[this.language] ?? '') : String(value);
  }

  tr(en: string, id: string): string {
    return this.language === 'en' ? en : id;
  }

  alpha(value: number): void {
    this.context.globalAlpha = Math.max(0, Math.min(1, value));
  }

  line(x1: number, y1: number, x2: number, y2: number, color: string, width = 1, dash = 0): void {
    const c = this.context;
    c.beginPath();
    c.setLineDash(dash ? [dash, dash] : []);
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
    c.setLineDash([]);
  }

  path(points: readonly (readonly [number, number])[], color: string, width = 2, fill?: string): void {
    if (points.length === 0) return;
    const c = this.context;
    c.beginPath();
    points.forEach(([x, y], index) => (index === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineJoin = 'round';
    c.stroke();
  }

  circle(x: number, y: number, radius: number, fill?: string, stroke?: string, width = 1.5): void {
    const c = this.context;
    c.beginPath();
    c.arc(x, y, Math.max(0, radius), 0, Math.PI * 2);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }

  box(x: number, y: number, w: number, h: number, fill?: string, stroke?: string, radius = 4): void {
    const c = this.context;
    c.beginPath();
    c.roundRect(x, y, Math.max(0, w), Math.max(0, h), radius);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = 1.25;
      c.stroke();
    }
  }

  cell(x: number, y: number, w: number, h: number, fill: string): void {
    this.context.fillStyle = fill;
    this.context.fillRect(x, y, w, h);
  }

  marker(x: number, y: number, kind: number, radius = 4.5): void {
    const color = kind < 0 ? palette.silver : classColor(kind);
    if (kind === 1) {
      const r = radius * 1.25;
      this.path([[x, y - r], [x + r, y + r * 0.8], [x - r, y + r * 0.8], [x, y - r]], palette.night, 1, color);
    } else if (kind === 2) {
      this.box(x - radius, y - radius, radius * 2, radius * 2, color, palette.night, 1);
    } else {
      this.circle(x, y, radius, color, palette.night, 1);
    }
  }

  arrow(x1: number, y1: number, x2: number, y2: number, color: string, width = 2.5): void {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    if (Math.hypot(x2 - x1, y2 - y1) < 2) return;
    this.line(x1, y1, x2 - Math.cos(angle) * 7, y2 - Math.sin(angle) * 7, color, width);
    const side = (turn: number): [number, number] => [
      x2 - Math.cos(angle + turn) * 12,
      y2 - Math.sin(angle + turn) * 12,
    ];
    this.path([[x2, y2], side(0.42), side(-0.42), [x2, y2]], color, 1, color);
  }

  text(value: Label, x: number, y: number, style: TextStyle = {}): void {
    const c = this.context;
    const { color = palette.white, size = 14, align = 'center', mono, bold, width } = style;
    let content = this.say(value);
    const numeric = mono && /\d/.test(content);
    const family = numeric ? NUMBER_FONT : mono ? '"IBM Plex Mono", monospace' : '"IBM Plex Sans", sans-serif';
    c.font = `${bold ? 600 : 400} ${numeric ? size * NUMBER_SCALE : size}px ${family}`;
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    if (width) {
      const full = content;
      while (content.length > 1 && c.measureText(content).width > width) {
        content = `${full.slice(0, content.length - 2).trimEnd()}…`;
        if (content.length <= 2) break;
      }
    }
    c.fillText(content, x, y);
  }

  axes(area: Area, xlabel?: Label, ylabel?: Label): void {
    this.line(area.x, area.y + area.h, area.x + area.w, area.y + area.h, palette.line, 1.5);
    this.line(area.x, area.y, area.x, area.y + area.h, palette.line, 1.5);
    if (xlabel) {
      this.text(xlabel, area.x + area.w / 2, area.y + area.h + 20, { color: palette.silver, size: 12 });
    }
    if (ylabel) {
      const c = this.context;
      c.save();
      c.translate(area.x - 20, area.y + area.h / 2);
      c.rotate(-Math.PI / 2);
      this.text(ylabel, 0, 0, { color: palette.silver, size: 12 });
      c.restore();
    }
  }

  frame(left = 44, right = 20, top = 16, bottom = 34): Area {
    return { x: left, y: top, w: Math.max(10, this.w - left - right), h: Math.max(10, this.h - top - bottom) };
  }
}

export const list = <Item>(value: unknown): Item[] => (Array.isArray(value) ? (value as Item[]) : []);
export const num = (value: unknown, fallback = 0): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
export const short = (value: number): string => {
  if (!Number.isFinite(value)) return '?';
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(Math.abs(value) < 10 ? 2 : 1);
};
