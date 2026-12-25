import { useEffect, useMemo, useState } from 'react';
import type { Lesson } from '../content/types';
import { useText } from '../i18n/ui';
import { Formula } from './Formula';
import { SceneCanvas } from './SceneCanvas';

const STEP_SECONDS = 9;

interface Props {
  readonly lesson: Lesson;
  readonly onFinish: () => void;
}

export function Briefing({ lesson, onFinish }: Props) {
  const { ui, say } = useText();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const total = lesson.brief.length;
  const last = step === total - 1;
  const current = lesson.brief[step];
  const data = useMemo(
    () => Object.assign({}, lesson.data, ...lesson.brief.slice(0, step + 1).map((item) => item.data)),
    [lesson, step],
  );

  useEffect(() => {
    if (!playing || last) return undefined;
    const timer = window.setTimeout(() => setStep((value) => value + 1), STEP_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [playing, last, step]);

  return (
    <div className="stage-body">
      <SceneCanvas scene={lesson.scene} data={data} label={say(current.text)} paused={!playing} />
      <div className="stage-side">
        <p className="stage-count">{ui('stepOf', { step: step + 1, total })}</p>
        <div aria-live="polite">
          <p className="stage-text">{say(current.text)}</p>
          {current.tex && <Formula source={current.tex} />}
        </div>
        <div className="player">
          <progress value={step + 1} max={total} aria-label={ui('stepOf', { step: step + 1, total })} />
          <button type="button" onClick={() => setPlaying(!playing)}>
            {ui(playing ? 'pause' : 'play')}
          </button>
          <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>
            {ui('previous')}
          </button>
          <button
            type="button"
            className={last ? 'primary' : ''}
            onClick={() => (last ? onFinish() : setStep(step + 1))}
          >
            {ui(last ? 'startTask' : 'next')}
          </button>
        </div>
      </div>
    </div>
  );
}
