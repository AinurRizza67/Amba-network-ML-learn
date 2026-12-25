import { useEffect, useRef } from 'react';
import type { SceneData, SceneName } from '../content/types';
import { useText } from '../i18n/ui';
import { scenes } from '../scenes';
import { Painter } from '../scenes/painter';
import { tween } from '../scenes/tween';

interface Props {
  readonly scene: SceneName;
  readonly data: SceneData;
  readonly label: string;
  readonly paused?: boolean;
}

export function SceneCanvas({ scene, data, label, paused = false }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(data);
  const stopped = useRef(paused);
  const { language } = useText();

  useEffect(() => {
    target.current = data;
  }, [data]);

  useEffect(() => {
    stopped.current = paused;
  }, [paused]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let current = target.current;
    let clock = 0;
    let previous = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const elapsed = Math.max(0, Math.min(0.1, (now - previous) / 1000));
      previous = now;
      if (!stopped.current && !reduced.matches) clock += elapsed;
      current = tween(current, target.current, reduced.matches ? 1 : 1 - Math.exp(-elapsed * 7));
      const { clientWidth: width, clientHeight: height } = element;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      if (element.width !== Math.round(width * ratio) || element.height !== Math.round(height * ratio)) {
        element.width = Math.round(width * ratio);
        element.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.globalAlpha = 1;
      if (width > 40 && height > 40) {
        scenes[scene](new Painter(context, width, height, language), current, clock);
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [scene, language]);

  return <canvas ref={canvas} className="scene" role="img" aria-label={label} />;
}
