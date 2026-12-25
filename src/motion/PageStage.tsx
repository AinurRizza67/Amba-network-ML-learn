import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { canZoom } from './journeys';
import { startZoom } from './zoom';

interface Props {
  readonly route: string;
  readonly render: (route: string) => ReactNode;
  readonly onArrive: (route: string) => void;
}

interface View {
  readonly current: string;
  readonly next: string | null;
  readonly offset: number;
}

const calm = (): boolean =>
  document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function PageStage({ route, render, onArrive }: Props) {
  const [view, setView] = useState<View>({ current: route, next: null, offset: 0 });
  const layers = useRef(new Map<string, HTMLDivElement>());
  const { current, next, offset } = view;
  const target = next ?? current;

  useEffect(() => {
    if (route === target) return;
    const smooth = next === null && canZoom(current, route) && !calm();
    setView(smooth ? { current, next: route, offset: window.scrollY } : { current: route, next: null, offset: 0 });
  }, [route, target, current, next]);

  useLayoutEffect(() => {
    const from = layers.current.get(current);
    const to = next === null ? undefined : layers.current.get(next);
    if (next === null || !from || !to) return undefined;
    return startZoom({
      from,
      to,
      fromRoute: current,
      toRoute: next,
      onEnd: () => flushSync(() => setView({ current: next, next: null, offset: 0 })),
    });
  }, [current, next]);

  useLayoutEffect(() => {
    if (next === null) onArrive(current);
  }, [current, next, onArrive]);

  return (next === null ? [current] : [current, next]).map((name) => (
    <div
      key={name}
      className="layer"
      data-moving={next === null ? undefined : ''}
      inert={next !== null && name === current}
      ref={(element) => {
        if (element) layers.current.set(name, element);
        else layers.current.delete(name);
      }}
    >
      {next !== null && <div className="veil" aria-hidden="true" />}
      <div className="layer-page" style={next !== null && name === current ? { top: -offset } : undefined}>
        {render(name)}
      </div>
    </div>
  ));
}
