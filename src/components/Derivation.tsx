import { useId, useMemo, useState } from 'react';
import type { Lesson } from '../content/types';
import { useText } from '../i18n/ui';
import { Formula } from './Formula';
import { SceneCanvas } from './SceneCanvas';

export function Derivation({ lesson }: { readonly lesson: Lesson }) {
  const { ui, say } = useText();
  const prefix = useId();
  const [visible, setVisible] = useState(1);
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries((lesson.sliders ?? []).map((item) => [item.key, item.value])),
  );
  const data = useMemo(
    () => ({ ...lesson.data, ...(lesson.fromSliders ? lesson.fromSliders(values) : values) }),
    [lesson, values],
  );
  const total = lesson.formula.length;

  return (
    <div className="stage-body">
      <div className="stage-visual">
        <SceneCanvas scene={lesson.scene} data={data} label={say(lesson.goal)} />
        {lesson.sliders && (
          <fieldset className="sliders">
            <legend>{ui('tryNumbers')}</legend>
            {lesson.sliders.map((item) => (
              <label key={item.key} htmlFor={prefix + item.key}>
                <span>
                  {say(item.label)} <output>{values[item.key]}</output>
                </span>
                <input
                  id={prefix + item.key}
                  type="range"
                  min={item.min}
                  max={item.max}
                  step={item.step}
                  value={values[item.key]}
                  onChange={(event) =>
                    setValues({ ...values, [item.key]: Number(event.target.value) })
                  }
                />
              </label>
            ))}
          </fieldset>
        )}
      </div>
      <div className="stage-side">
        <ol className="derivation" aria-live="polite">
          {lesson.formula.slice(0, visible).map((step, index) => (
            <li key={index}>
              <Formula source={typeof step.tex === 'function' ? step.tex(values) : step.tex} />
              <p>{say(step.note)}</p>
            </li>
          ))}
        </ol>
        {visible < total && (
          <button type="button" className="primary" onClick={() => setVisible(visible + 1)}>
            {ui('nextStep')}
          </button>
        )}
      </div>
    </div>
  );
}
