import { useEffect, useRef } from 'react';
import { palette } from '../theme/theme';
import { stage } from './stage';

const COUNT = 260;
const NEAR = 0.16;
const FAR = 3;
const SPAN = FAR - NEAR;
const REST = 0.62;

interface Neuron {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly links: readonly number[];
}

function createNeurons(): Neuron[] {
  let state = 8191;
  const random = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
  const spots = Array.from({ length: COUNT }, () => ({ x: (random() - 0.5) * 3.6, y: (random() - 0.5) * 2.8, z: random() * SPAN }));
  return spots.map((spot, index) => {
    const links = spots
      .map((other, at) => {
        const gap = Math.abs(other.z - spot.z);
        return { at, length: Math.hypot(other.x - spot.x, other.y - spot.y, Math.min(gap, SPAN - gap)) };
      })
      .filter(({ at, length }) => at > index && length < 0.62)
      .sort((a, b) => a.length - b.length)
      .slice(0, 3)
      .map(({ at }) => at);
    return { ...spot, links };
  });
}

function mountField(canvas: HTMLCanvasElement, isShown: () => boolean): () => void {
  const context = canvas.getContext('2d');
  if (!context) return () => undefined;
  const neurons = createNeurons();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let shown = isShown() ? REST : 0;
  let drift = 0;
  let zoom = 0;
  let [x, y] = [0.5, 0.5];
  let previous = performance.now();
  let frame = 0;
  let [w, h] = [canvas.clientWidth, canvas.clientHeight];
  const observer = new ResizeObserver(() => { [w, h] = [canvas.clientWidth, canvas.clientHeight]; });
  observer.observe(canvas);

  let rehearsals = 2;

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const elapsed = Math.max(0, Math.min(0.05, (now - previous) / 1000));
    previous = now;
    const near = 1 - Math.exp(-elapsed * 4);
    shown += ((stage.moving ? 1 : isShown() ? REST : 0) - shown) * near;
    canvas.style.opacity = shown.toFixed(3);
    const rehearsing = shown < 0.01;
    if (rehearsing && (rehearsals === 0 || w === 0)) return;
    const turn = rehearsing ? rehearsals - 1 : stage.turn;
    if (rehearsals > 0) rehearsals -= 1;
    if (stage.moving) {
      drift += (stage.zoom - zoom) * 0.75;
      x += (stage.x - x) * near;
      y += (stage.y - y) * near;
    } else if (!reduced.matches) {
      drift += elapsed * 0.02;
    }
    zoom = stage.zoom;

    const ratio = Math.min(1.5, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    const [cx, cy] = [x * w, y * h];
    const reach = Math.max(w, h) * 0.62;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, w, h);

    if (stage.glow > 0 || rehearsing) {
      const halo = rehearsing ? 40 : stage.halo;
      const size = halo * 1.6;
      const [hx, hy] = [stage.x * w, stage.y * h];
      const glow = context.createRadialGradient(hx, hy, halo * 0.86, hx, hy, size);
      glow.addColorStop(0, 'transparent');
      glow.addColorStop(0.16, palette.neon);
      glow.addColorStop(0.24, palette.main);
      glow.addColorStop(1, 'transparent');
      context.globalAlpha = rehearsing ? 0.5 : stage.glow;
      context.fillStyle = glow;
      context.fillRect(hx - size, hy - size, size * 2, size * 2);
    }

    context.translate(cx, cy);
    context.rotate(turn);
    const spots = neurons.map((neuron) => {
      const depth = ((((neuron.z - drift) % SPAN) + SPAN) % SPAN) + NEAR;
      const scale = reach / depth;
      const fade = Math.min(1, (FAR - depth) * 1.4) * Math.min(1, (depth - NEAR) * 5);
      return { x: neuron.x * scale, y: neuron.y * scale, depth, fade };
    });
    context.strokeStyle = palette.neon;
    context.lineWidth = 1;
    neurons.forEach(({ links }, index) => {
      const spot = spots[index];
      for (const at of links) {
        const other = spots[at];
        if (Math.abs(other.depth - spot.depth) > 0.8) continue;
        context.globalAlpha = (stage.moving ? 0.6 : 0.4) * Math.min(spot.fade, other.fade);
        context.beginPath();
        context.moveTo(spot.x, spot.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      }
    });
    spots.forEach((spot, index) => {
      const radius = Math.min(16, 2.1 / spot.depth);
      const pulse = 0.6 + 0.4 * Math.sin(now * 0.0011 + index * 2.4);
      context.fillStyle = index % 9 === 0 ? palette.signal : palette.neon;
      context.globalAlpha = spot.fade * 0.2 * pulse;
      context.beginPath();
      context.arc(spot.x, spot.y, radius * 3.2, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = index % 9 === 0 ? palette.signal : palette.sky;
      context.globalAlpha = spot.fade * 0.85;
      context.beginPath();
      context.arc(spot.x, spot.y, radius, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
  };
  const opening = window.setTimeout(() => { frame = requestAnimationFrame(draw); }, isShown() ? 0 : 120);
  return () => {
    clearTimeout(opening);
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}

export function NeuralField({ shown }: { readonly shown: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef(shown);

  useEffect(() => {
    active.current = shown;
  }, [shown]);

  useEffect(() => (canvas.current ? mountField(canvas.current, () => active.current) : undefined), []);

  return <canvas ref={canvas} className="neural-field" aria-hidden="true" />;
}
