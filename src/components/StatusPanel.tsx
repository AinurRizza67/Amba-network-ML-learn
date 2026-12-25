import { useState } from 'react';
import type { Analysis, Lesson, Problem } from '../content/types';
import type { EngineStatus, RunOutcome } from '../engine/engine';
import { useText, type MessageKey } from '../i18n/ui';

const NATIVE_LIBRARIES = ['h2o', 'tensorflow', 'torchvision', 'keras', 'catboost', 'gradio', 'pyspark'];

const problemKeys: Readonly<Record<Problem['code'], MessageKey>> = {
  blank: 'blankProblem',
  undefined: 'undefinedProblem',
  syntax: 'syntaxProblem',
  indent: 'indentProblem',
  module: 'moduleProblem',
};

const engineKeys: Readonly<Record<EngineStatus, MessageKey>> = {
  booting: 'engineBooting',
  loading: 'engineLoading',
  running: 'engineRunning',
  ready: 'engineReady',
  failed: 'engineFailed',
};

export function useProblemText() {
  const { ui } = useText();
  return (problem: Problem): string => {
    const native = problem.code === 'module' && NATIVE_LIBRARIES.includes(problem.detail);
    return ui(native ? 'moduleJava' : problemKeys[problem.code], { name: problem.detail });
  };
}

interface Props {
  readonly lesson: Lesson;
  readonly engineStatus: EngineStatus;
  readonly analysis: Analysis | null;
  readonly outcome: RunOutcome | null;
  readonly solved: boolean;
  readonly next: { readonly href: string; readonly label: string };
  readonly onRetry: () => void;
}

export function StatusPanel(props: Props) {
  const { lesson, engineStatus, analysis, outcome, solved, next, onRetry } = props;
  const { ui } = useText();
  const describe = useProblemText();
  const problems = analysis?.problems ?? [];
  const result = outcome?.kind === 'result' ? outcome.result : null;

  return (
    <section className="panel status" aria-labelledby="status-title">
      <div className="panel-head">
        <h2 id="status-title">{ui('status')}</h2>
        <span className="engine" data-state={engineStatus} role="status">
          {ui(engineKeys[engineStatus])}
        </span>
      </div>
      <div className="panel-body" tabIndex={0} role="region" aria-labelledby="status-title">
        {engineStatus === 'failed' && (
          <button type="button" className="primary" onClick={onRetry}>{ui('engineRetry')}</button>
        )}
        <div aria-live="polite">
          {analysis && problems.length === 0 && !result?.error && <p className="good">{ui('noProblems')}</p>}
          <ul className="problems">
            {problems.slice(0, 6).map((problem, index) => (
              <li key={index}>
                <strong>{ui('line', { line: problem.line })}</strong> {describe(problem)}
              </li>
            ))}
            {result?.error && problems.length === 0 && (
              <li>
                {result.error.line && <strong>{ui('line', { line: result.error.line })} </strong>}
                <code>{result.error.type}</code>
              </li>
            )}
          </ul>
          {outcome && outcome.kind !== 'result' && <p className="notice">{ui(outcome.kind)}</p>}
          {result?.checks && <Checks lesson={lesson} results={result.checks} />}
        </div>
        {solved && <a className="button primary" href={next.href}>{next.label}</a>}
        <Hints lesson={lesson} />
      </div>
    </section>
  );
}

function Checks({ lesson, results }: { readonly lesson: Lesson; readonly results: readonly boolean[] }) {
  const { ui, say } = useText();
  const passed = results.every(Boolean);
  return (
    <>
      <p className={passed ? 'good' : ''}>{ui(passed ? 'allPassed' : 'somePassed')}</p>
      <ul className="checks" aria-label={ui('checks')}>
        {lesson.checks.map((check, index) => (
          <li key={index} data-passed={results[index]}>
            {say(check.text)}: <strong>{ui(results[index] ? 'passed' : 'notYet')}</strong>
          </li>
        ))}
      </ul>
    </>
  );
}

function Hints({ lesson }: { readonly lesson: Lesson }) {
  const { ui, say } = useText();
  const [visible, setVisible] = useState(0);
  const [solution, setSolution] = useState(false);
  const total = lesson.hints.length;
  return (
    <div className="hints">
      <h3>{ui('hints')}</h3>
      {visible > 0 && (
        <ol>
          {lesson.hints.slice(0, visible).map((hint, index) => (
            <li key={index}>{say(hint)}</li>
          ))}
        </ol>
      )}
      {visible < total && (
        <button type="button" onClick={() => setVisible(visible + 1)}>
          {ui(visible === 0 ? 'showHint' : 'moreHint')}
        </button>
      )}
      {visible === total && !solution && (
        <button type="button" onClick={() => setSolution(true)}>{ui('showSolution')}</button>
      )}
      {solution && (
        <>
          <h3>{ui('solution')}</h3>
          <pre>{lesson.solution}</pre>
        </>
      )}
    </div>
  );
}
