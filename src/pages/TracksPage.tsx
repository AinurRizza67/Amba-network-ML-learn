import { ProgressBar } from '../components/ProgressBar';
import { TrackIcon } from '../components/TrackIcon';
import { lessons, tracks } from '../content';
import type { Lesson } from '../content/types';
import { useText } from '../i18n/ui';
import { useProgress } from '../state/progress';

export function LessonLink({ lesson, number }: { readonly lesson: Lesson; readonly number: string }) {
  const { ui, say } = useText();
  const record = useProgress().records[lesson.id];
  const state = record ? ui(record.done ? 'done' : 'started') : '';
  return (
    <a className="lesson-link" href={`#/learn/${lesson.id}`} data-done={record?.done || undefined}>
      <b>{number}</b>
      <span>{say(lesson.title)}</span>
      <em>{state}</em>
    </a>
  );
}

export function TracksPage() {
  const { ui, say } = useText();
  const { records } = useProgress();
  const finished = (list: readonly Lesson[]) => list.filter((lesson) => records[lesson.id]?.done).length;
  return (
    <main className="page" id="content" tabIndex={-1}>
      <h1>{ui('tracks')}</h1>
      <ProgressBar done={finished(lessons)} total={lessons.length} label={ui('allProgress')} />
      <ol className="tracks">
        {tracks.map((track, index) => (
          <li key={track.id}>
            <TrackIcon id={track.id} />
            <div className="track-body">
              <h2><b>{index + 1}</b>{say(track.title)}</h2>
              <ProgressBar done={finished(track.lessons)} total={track.lessons.length} label={say(track.title)} />
              <ul className="lesson-list">
                {track.lessons.map((lesson, place) => (
                  <li key={lesson.id}>
                    <LessonLink lesson={lesson} number={`${index + 1}.${place + 1}`} />
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
