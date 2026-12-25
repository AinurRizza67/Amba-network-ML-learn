import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { Briefing } from '../components/Briefing';
import { CodeEditor, type Marker } from '../components/CodeEditor';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Derivation } from '../components/Derivation';
import { SceneCanvas } from '../components/SceneCanvas';
import { StatusPanel, useProblemText } from '../components/StatusPanel';
import { TrackIcon } from '../components/TrackIcon';
import { findTrack, isChallenge } from '../content';
import type { Analysis, Lesson, SceneData } from '../content/types';
import { engine, type RunOutcome } from '../engine/engine';
import { useText, type MessageKey } from '../i18n/ui';
import { getProgress, isPersistent, MAX_CODE_LENGTH, saveLesson, useProgress } from '../state/progress';

type Tab = 'briefing' | 'formula' | 'live';

const tabs: readonly { readonly id: Tab; readonly key: MessageKey }[] = [
  { id: 'briefing', key: 'briefing' },
  { id: 'formula', key: 'formula' },
  { id: 'live', key: 'live' },
];
const SAVE_DELAY = 400;
const ANALYZE_DELAY = 250;
const MAX_TERMINAL = 24_000;

interface LastRun {
  readonly code: string;
  readonly viz: SceneData | null;
  readonly figure?: string;
}

export function LessonPage({ lesson }: { readonly lesson: Lesson }) {
  const { ui, say } = useText();
  const describe = useProblemText();
  const saved = useRef(getProgress().records[lesson.id]).current;
  const [code, setCode] = useState(saved?.code ?? lesson.starter);
  const [tab, setTab] = useState<Tab>(saved ? 'live' : 'briefing');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [output, setOutput] = useState('');
  const [outcome, setOutcome] = useState<RunOutcome | null>(null);
  const [lastRun, setLastRun] = useState<LastRun | null>(null);
  const [confirming, setConfirming] = useState(false);
  const engineStatus = useSyncExternalStore(engine.subscribe, engine.getStatus);
  const solved = useProgress().records[lesson.id]?.done ?? false;
  const cursor = useRef(saved?.cursor ?? 0);
  const latestCode = useRef(code);
  const timer = useRef(0);
  const mounted = useRef(true);
  const terminal = useRef<HTMLPreElement>(null);
  const busy = engineStatus === 'loading' || engineStatus === 'running';
  const booted = engineStatus !== 'booting' && engineStatus !== 'failed';

  const save = useCallback(
    (patch: { done?: boolean; runs?: number } = {}) => {
      window.clearTimeout(timer.current);
      saveLesson(lesson.id, { code: latestCode.current, cursor: cursor.current, ...patch });
    },
    [lesson.id],
  );

  useEffect(() => {
    mounted.current = true;
    engine.start();
    save();
    const flush = () => save();
    window.addEventListener('pagehide', flush);
    return () => {
      mounted.current = false;
      window.removeEventListener('pagehide', flush);
      save();
    };
  }, [save]);

  useEffect(() => {
    if (!booted) return undefined;
    let current = true;
    const wait = window.setTimeout(() => {
      void engine.analyze(code).then((next) => current && setAnalysis(next));
    }, ANALYZE_DELAY);
    return () => {
      current = false;
      window.clearTimeout(wait);
    };
  }, [code, booted]);

  useEffect(() => {
    if (terminal.current) terminal.current.scrollTop = terminal.current.scrollHeight;
  }, [output]);

  const change = (next: string, position: number) => {
    cursor.current = position;
    latestCode.current = next;
    setCode(next);
    if (next !== code) setTab('live');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => save(), SAVE_DELAY);
  };

  const run = async () => {
    if (busy || engineStatus === 'failed') return;
    const source = latestCode.current;
    setOutput('');
    setOutcome(null);
    setTab('live');
    const next = await engine.run(lesson, source, (text) =>
      setOutput((previous) => (previous + text).slice(-MAX_TERMINAL)),
    );
    const record = getProgress().records[lesson.id];
    const result = next.kind === 'result' ? next.result : null;
    const passed = Boolean(result?.ok && result.checks?.every(Boolean));
    save({ runs: (record?.runs ?? 0) + 1, done: passed || (record?.done ?? false) });
    if (!mounted.current) return;
    setOutcome(next);
    if (result?.error) setOutput((previous) => `${previous}${result.error?.text}\n`);
    if (result?.ok) setLastRun({ code: source, viz: result.viz ?? null, figure: result.figure });
  };

  const reset = () => {
    cursor.current = 0;
    latestCode.current = lesson.starter;
    setCode(lesson.starter);
    setOutcome(null);
    setOutput('');
    setLastRun(null);
    save();
  };

  const typed = useMemo(
    () => (analysis?.valid && lesson.live ? lesson.live(analysis) : {}),
    [analysis, lesson],
  );
  const fresh = lastRun?.code === code;
  const data = useMemo(
    () =>
      fresh
        ? { ...lesson.data, ...typed, ...lastRun?.viz }
        : { ...lesson.data, ...lastRun?.viz, ...typed },
    [fresh, lastRun, lesson, typed],
  );
  const caption: MessageKey = fresh ? 'liveResult' : Object.keys(typed).length > 0 ? 'liveTyping' : 'liveIdle';

  const markers = useMemo<Marker[]>(() => {
    const found: Marker[] = (analysis?.problems ?? []).map((problem) => ({
      line: problem.line,
      message: describe(problem),
      severity: problem.code === 'blank' ? 'warning' : 'error',
    }));
    const error = outcome?.kind === 'result' ? outcome.result.error : undefined;
    if (error?.line && found.length === 0) {
      found.push({ line: error.line, message: error.type, severity: 'error' });
    }
    return found;
  }, [analysis, outcome, ui]);

  const challenge = isChallenge(lesson.id);
  const back = challenge ? '#/challenge' : '#/tracks';
  const next = challenge
    ? { href: '#/challenge', label: ui('backToChallenges') }
    : { href: `#/quiz/${lesson.id}`, label: ui('startQuiz') };
  const track = findTrack(lesson.id);

  const moveTab = (event: KeyboardEvent) => {
    const direction = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!direction) return;
    const index = tabs.findIndex((item) => item.id === tab);
    const target = tabs[(index + direction + tabs.length) % tabs.length].id;
    setTab(target);
    document.getElementById(`tab-${target}`)?.focus();
  };

  return (
    <main className="workspace" id="content" tabIndex={-1}>
      <section className="stage" aria-label={ui('stageTabs')}>
        <div className="stage-head">
          <a href={back}>{ui(challenge ? 'backToChallenges' : 'backToTracks')}</a>
          {track && <TrackIcon id={track.id} />}
          <h1>{say(lesson.title)}</h1>
          <div role="tablist" aria-label={ui('stageTabs')} onKeyDown={moveTab}>
            {tabs.map((item) => (
              <button
                key={item.id}
                id={`tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                aria-controls="stage-panel"
                tabIndex={tab === item.id ? 0 : -1}
                onClick={() => setTab(item.id)}
              >
                {ui(item.key)}
              </button>
            ))}
          </div>
        </div>
        <div className="stage-panel" id="stage-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === 'briefing' && <Briefing lesson={lesson} onFinish={() => setTab('live')} />}
          {tab === 'formula' && <Derivation lesson={lesson} />}
          {tab === 'live' && (
            <div className="stage-live">
              {fresh && lastRun?.figure ? (
                <img src={`data:image/png;base64,${lastRun.figure}`} alt={ui('figureAlt')} />
              ) : (
                <SceneCanvas scene={lesson.scene} data={data} label={`${say(lesson.title)}. ${ui(caption)}`} />
              )}
              <p>{ui(caption)}</p>
            </div>
          )}
        </div>
      </section>

      <section className="panel code" aria-labelledby="editor-title">
        <div className="panel-head">
          <h2 id="editor-title">{ui('editor')}</h2>
          <button type="button" onClick={() => setConfirming(true)}>{ui('reset')}</button>
          {busy ? (
            <button type="button" className="primary" onClick={engine.restart}>{ui('stop')}</button>
          ) : (
            <button type="button" className="primary" disabled={engineStatus === 'failed'} onClick={() => void run()}>
              {ui('run')}
            </button>
          )}
        </div>
        <CodeEditor
          value={code}
          cursor={cursor.current}
          label={ui('editor')}
          describedBy="editor-help"
          markers={markers}
          onChange={change}
          onRun={() => void run()}
        />
      </section>

      <section className="panel task" aria-labelledby="task-title">
        <div className="panel-head">
          <h2 id="task-title">{ui('task')}</h2>
        </div>
        <div className="panel-body" tabIndex={0} role="region" aria-labelledby="task-title">
          <p>{say(lesson.goal)}</p>
          <ol>
            {lesson.task.map((item, index) => (
              <li key={index}>{say(item)}</li>
            ))}
          </ol>
          <p id="editor-help" className="unseen">{ui('editorHelp')}</p>
          {!isPersistent() && <p className="notice">{ui('notPersistent')}</p>}
          {code.length >= MAX_CODE_LENGTH && <p className="notice">{ui('codeTooLong')}</p>}
        </div>
      </section>

      <section className="panel terminal" aria-labelledby="terminal-title">
        <div className="panel-head">
          <h2 id="terminal-title">{ui('terminal')}</h2>
        </div>
        <pre ref={terminal} tabIndex={0} role="log" aria-labelledby="terminal-title">
          {output || <span className="quiet">{ui('terminalEmpty')}</span>}
        </pre>
      </section>

      <StatusPanel
        lesson={lesson}
        engineStatus={engineStatus}
        analysis={analysis}
        outcome={outcome}
        solved={solved}
        next={next}
        onRetry={() => engine.start()}
      />

      {confirming && (
        <ConfirmDialog
          message={ui('resetConfirm')}
          action={ui('replace')}
          onConfirm={reset}
          onClose={() => setConfirming(false)}
        />
      )}
    </main>
  );
}
