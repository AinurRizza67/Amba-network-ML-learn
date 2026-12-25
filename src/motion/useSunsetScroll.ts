import { useEffect, type RefObject } from 'react';
import { currentTheme, keepTheme, showTheme } from '../theme/theme';
import { stage } from './stage';

const HOLD = 0.22;

function settle(position: number): number {
  const floor = Math.floor(position);
  const moved = Math.max(0, Math.min(1, (position - floor - HOLD) / (1 - HOLD * 2)));
  return floor + moved * moved * (3 - 2 * moved);
}

export function useSunsetScroll(container: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const element = container.current;
    if (!element) return undefined;
    const first = currentTheme();
    let frame = 0;
    const update = () => {
      frame = 0;
      if (stage.moving) return;
      const half = window.innerHeight / 2;
      const middle = window.scrollY + half;
      const stops = [...element.children]
        .filter((child): child is HTMLElement => child instanceof HTMLElement && child.dataset.chapter !== undefined)
        .map((child) => {
          const box = child.getBoundingClientRect();
          return Math.max(half, box.top + window.scrollY + box.height / 2);
        });
      let position = 0;
      for (let index = 1; index < stops.length; index += 1) {
        const share = (middle - stops[index - 1]) / Math.max(1, stops[index] - stops[index - 1]);
        position += Math.max(0, Math.min(1, share));
      }
      stage.scroll = settle(position);
      element.style.setProperty('--scroll', stage.scroll.toFixed(4));
      showTheme(first + stage.scroll);
    };
    const request = () => {
      frame ||= requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(request);
    observer.observe(element);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('pagehide', keepTheme);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('pagehide', keepTheme);
      stage.scroll = 0;
      keepTheme();
    };
  }, [container]);
}
