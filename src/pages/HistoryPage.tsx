import { useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TrackIcon } from '../components/TrackIcon';
import { findLesson, findQuiz, findTrack } from '../content';
import { useText } from '../i18n/ui';
import { clearProgress, isPersistent, removeLesson, useProgress } from '../state/progress';

const EVERYTHING = '*';

function lineOf(code: string, cursor: number): number {
  return code.slice(0, cursor).split('\n').length;
}

function quizScore(id: string, score: number): string {
  const total = findQuiz(id)?.length;
  return total && score > 0 ? `${score}/${total}` : '';
}

export function HistoryPage() {
  const { ui, say, language } = useText();
  const { records, last } = useProgress();
  const [confirming, setConfirming] = useState<string | null>(null);
  const formatter = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });
  const rows = Object.entries(records)
    .sort(([, a], [, b]) => b.updated - a.updated)
    .flatMap(([id, record]) => {
      const lesson = findLesson(id);
      const track = findTrack(id);
      return lesson && track ? [{ id, record, lesson, track }] : [];
    });
  const latest = rows.find((row) => row.id === last) ?? rows[0];

  const chosen = rows.find((row) => row.id === confirming);

  return (
    <main className="page" id="content" tabIndex={-1}>
      <div className="page-head">
        <h1>{ui('historyTitle')}</h1>
        {latest && <button type="button" onClick={() => setConfirming(EVERYTHING)}>{ui('clearHistory')}</button>}
      </div>
      {!isPersistent() && <p role="alert" className="notice">{ui('notPersistent')}</p>}
      {!latest && (
        <>
          <p>{ui('historyEmpty')}</p>
          <a className="button primary" href="#/tracks">{ui('start')}</a>
        </>
      )}
      {latest && (
        <>
          <section className="last-position" aria-labelledby="last-position">
            <h2 id="last-position">{ui('lastPosition')}</h2>
            <TrackIcon id={latest.track.id} />
            <p>
              <strong>{say(latest.lesson.title)}</strong>
              <span>{ui('line', { line: lineOf(latest.record.code, latest.record.cursor) })}</span>
            </p>
            <pre>{latest.record.code}</pre>
            <a className="button primary" href={`#/learn/${latest.id}`}>{ui('resume')}</a>
          </section>
          <div className="table-scroll" tabIndex={0} role="region" aria-label={ui('history')}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{ui('lesson')}</th>
                  <th scope="col">{ui('track')}</th>
                  <th scope="col">{ui('result')}</th>
                  <th scope="col">{ui('quiz')}</th>
                  <th scope="col">{ui('runs')}</th>
                  <th scope="col">{ui('lastOpened')}</th>
                  <td />
                </tr>
              </thead>
              <tbody>
                {rows.map(({ id, record, lesson, track }) => (
                  <tr key={id}>
                    <th scope="row"><a href={`#/learn/${id}`}>{say(lesson.title)}</a></th>
                    <td>{say(track.title)}</td>
                    <td>{ui(record.done ? 'done' : 'started')}</td>
                    <td className="number">{quizScore(id, record.quiz)}</td>
                    <td className="number">{record.runs}</td>
                    <td className="number">{formatter.format(record.updated)}</td>
                    <td>
                      <button
                        type="button"
                        aria-label={ui('removeLesson', { lesson: say(lesson.title) })}
                        onClick={() => setConfirming(id)}
                      >
                        {ui('delete')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {(chosen || confirming === EVERYTHING) && (
        <ConfirmDialog
          message={chosen ? ui('removeConfirm', { lesson: say(chosen.lesson.title) }) : ui('clearConfirm')}
          action={ui('delete')}
          onConfirm={() => (chosen ? removeLesson(chosen.id) : clearProgress())}
          onClose={() => setConfirming(null)}
        />
      )}
    </main>
  );
}
