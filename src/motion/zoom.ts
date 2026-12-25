import { settleTheme } from '../theme/theme';
import { journeyTo } from './journeys';
import { stage } from './stage';

const DEPTH = 36;
const DURATION = 1500;
const MAX_FRAME = 40;
const GIVE_UP = 6000;
const SETTLE_FRAMES = 2;
const UNSEEN = '0.004';

const clamp = (value: number): number => Math.max(0, Math.min(1, value));
const smooth = (value: number): number => value * value * (3 - 2 * value);
const ramp = (value: number, from: number, to: number): number => smooth(clamp((value - from) / (to - from)));

interface Trip {
  readonly from: HTMLElement;
  readonly to: HTMLElement;
  readonly fromRoute: string;
  readonly toRoute: string;
  readonly onEnd: () => void;
}

export function startZoom({ from, to, fromRoute, toRoute, onEnd }: Trip): () => void {
  const leaving = toRoute === '';
  const [outer, inner] = leaving ? [to, from] : [from, to];
  const home = fromRoute === '' || leaving;
  const journey = journeyTo(leaving ? fromRoute : toRoute);
  const turn = home ? 0 : journey.turn;
  const settle = settleTheme();
  const veil = inner.querySelector<HTMLElement>(':scope > .veil');
  let painted = '';
  let time = 0;
  let waiting = leaving ? SETTLE_FRAMES : 0;
  let previous = performance.now();
  let frame = 0;

  const place = (progress: number) => {
    const depth = leaving ? 1 - smooth(progress) : smooth(progress);
    const { innerWidth: width, innerHeight: height } = window;
    const [x, y] = home ? [stage.homeX, stage.homeY] : [journey.x, journey.y];
    const zoom = DEPTH ** depth;
    const size = zoom / DEPTH;
    const origin = `${x * width}px ${y * height}px`;
    const reach = Math.hypot(Math.max(x, 1 - x) * width, Math.max(y, 1 - y) * height);
    const room = Math.min(x, 1 - x, ((1 - y) * height) / width, (y * height) / width) * width;
    const radius = room + (reach - room) * ramp(size, 0.1, 0.5);
    const shade = 1 - ramp(size, 0.12, 0.6);

    outer.style.transformOrigin = origin;
    outer.style.transform = `rotate(${turn * depth}rad) scale(${zoom})`;
    outer.style.opacity = String(home ? 1 - ramp(zoom, 5, 18) : 1 - ramp(zoom, 1.6, 7));
    outer.style.setProperty('--unzoom', String(1 / zoom));
    if (waiting > 0) {
      outer.style.transform = 'none';
      outer.style.opacity = UNSEEN;
      outer.style.setProperty('--unzoom', '1');
    }
    outer.style.setProperty('--origin', origin);

    inner.style.transformOrigin = origin;
    inner.style.transform = `rotate(${turn * (depth - 1)}rad) scale(${size})`;
    inner.style.opacity = String(ramp(depth, 0.02, 0.2));
    inner.style.clipPath = radius < reach ? `circle(${radius}px at ${origin})` : 'none';
    if (veil) {
      const pattern = `radial-gradient(circle at ${origin}, rgb(0 0 0 / 0.88) ${room * 0.8}px, transparent ${room}px)`;
      if (pattern !== painted) veil.style.backgroundImage = pattern;
      painted = pattern;
      veil.style.opacity = String(shade);
    }

    Object.assign(stage, {
      homeZoom: home ? zoom : 1,
      zoom: Math.log(DEPTH) * depth,
      turn: turn * depth,
      x,
      y,
      halo: room * size,
      glow: ramp(depth, 0.02, 0.2) * (1 - ramp(size, 0.1, 0.4)),
    });
    settle(progress);
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    for (const layer of [outer, inner]) layer.removeAttribute('style');
    settle(1);
    Object.assign(stage, { homeZoom: 1, moving: false, zoom: 0, turn: 0, glow: 0 });
    delete document.documentElement.dataset.moving;
  };

  const step = (now: number) => {
    if (waiting > 0) waiting -= 1;
    else time += Math.max(0, Math.min(MAX_FRAME, now - previous));
    previous = now;
    const progress = Math.min(1, time / DURATION);
    place(progress);
    if (progress >= 1) onEnd();
    else frame = requestAnimationFrame(step);
  };

  const timer = window.setTimeout(onEnd, GIVE_UP);
  stage.moving = true;
  document.documentElement.dataset.moving = '';
  outer.style.zIndex = '0';
  inner.style.zIndex = '1';
  place(0);
  frame = requestAnimationFrame(step);
  return stop;
}
