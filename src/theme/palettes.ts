const shared = { night: '#000000', white: '#ffffff' };

const ocean = {
  ...shared,
  deep: '#0a1024',
  raised: '#16213f',
  line: '#2b3a63',
  main: '#2f5bff',
  neon: '#5cbcff',
  sky: '#a9d8ff',
  silver: '#b9c4d6',
  signal: '#ffd23f',
  second: '#7d9bff',
  fill: '#1b3790',
  dim: '#142a66',
  grid: '#1c2947',
  mark: '#8a6a00',
  regionA: '#0b3f66',
  regionB: '#5c4a10',
  regionC: '#4c5a72',
  regionD: '#26346e',
};

export type Palette = Record<keyof typeof ocean, string>;

const sunset: Palette = {
  ...shared,
  deep: '#1c0c05',
  raised: '#37190a',
  line: '#6e3c1c',
  main: '#c8420a',
  neon: '#ff9a2e',
  sky: '#ffd99a',
  silver: '#dac7b6',
  signal: '#ff86b4',
  second: '#ffc65c',
  fill: '#7c2f08',
  dim: '#5a2206',
  grid: '#3a2012',
  mark: '#8a1f4c',
  regionA: '#6b3408',
  regionB: '#6b1f42',
  regionC: '#72594c',
  regionD: '#5e4a12',
};

const toxin: Palette = {
  ...shared,
  deep: '#05150a',
  raised: '#0c2c15',
  line: '#245c33',
  main: '#12803a',
  neon: '#5dff5a',
  sky: '#c8ffb2',
  silver: '#b9d1be',
  signal: '#dba9ff',
  second: '#b4ee3a',
  fill: '#0f5a28',
  dim: '#0b4420',
  grid: '#12331c',
  mark: '#5b2f86',
  regionA: '#0d5a2a',
  regionB: '#4a2a6b',
  regionC: '#4c7256',
  regionD: '#4d5f10',
};

export const themes = [
  { name: 'ocean', colors: ocean, sky: ['#020a2e', '#08217e', '#0f34b8'], sun: '#3f7dff' },
  { name: 'sunset', colors: sunset, sky: ['#260a03', '#84280a', '#b64a0a'], sun: '#ffa52e' },
  { name: 'toxin', colors: toxin, sky: ['#021a08', '#07491b', '#0e7031'], sun: '#4dff4a' },
] as const;

export function mixColor(from: string, to: string, amount: number): string {
  if (amount <= 0) return from;
  if (amount >= 1) return to;
  const channel = (color: string, start: number) => (Number.parseInt(color.slice(start, start + 2), 16) / 255) ** 2.2;
  const parts = [1, 3, 5].map((start) => {
    const value = channel(from, start) * (1 - amount) + channel(to, start) * amount;
    return Math.round(value ** (1 / 2.2) * 255).toString(16).padStart(2, '0');
  });
  return `#${parts.join('')}`;
}
