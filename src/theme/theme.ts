import { mixColor, themes, type Palette } from './palettes';

const STORAGE_KEY = 'neutronlab.theme.v1';
const COUNT = themes.length;

export const palette: Palette = { ...themes[0].colors };

export const themeState = { from: 0, to: 0, blend: 0, version: 0 };

const wrap = (index: number): number => ((index % COUNT) + COUNT) % COUNT;

export const currentTheme = (): number => (themeState.blend < 0.5 ? themeState.from : themeState.to);

export function showTheme(position: number): void {
  const floor = Math.floor(position);
  const [from, to] = [wrap(floor), wrap(floor + 1)];
  const blend = position - floor;
  if (themeState.version > 0 && themeState.from === from && themeState.to === to && themeState.blend === blend) return;
  const turned = themeState.version === 0 || themeState.from !== from || themeState.to !== to;
  Object.assign(themeState, { from, to, blend, version: themeState.version + 1 });
  const { style, dataset } = document.documentElement;
  const [start, end] = [themes[from], themes[to]];
  for (const key of Object.keys(palette) as (keyof Palette)[]) {
    palette[key] = mixColor(start.colors[key], end.colors[key], blend);
    style.setProperty(`--${key}`, palette[key]);
  }
  if (turned) {
    start.sky.forEach((color, index) => style.setProperty(`--from-${index}`, color));
    end.sky.forEach((color, index) => style.setProperty(`--to-${index}`, color));
  }
  style.setProperty('--sun', blend < 0.5 ? start.sun : end.sun);
  style.setProperty('--rise', String(blend));
  dataset.theme = themes[currentTheme()].name;
}

export function settleTheme(): (amount: number) => void {
  const { from, blend } = themeState;
  const goal = Math.round(blend);
  return (amount) => showTheme(from + blend + (goal - blend) * amount);
}

export function keepTheme(): void {
  const index = currentTheme();
  showTheme(index);
  try {
    localStorage.setItem(STORAGE_KEY, themes[index].name);
  } catch {
    return;
  }
}

export function restoreTheme(): void {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    saved = null;
  }
  showTheme(Math.max(0, themes.findIndex((theme) => theme.name === saved)));
}
