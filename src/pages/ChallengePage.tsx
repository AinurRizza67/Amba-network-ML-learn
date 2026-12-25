import { TrackIcon } from '../components/TrackIcon';
import { tracks } from '../content';
import { useText } from '../i18n/ui';
import { LessonLink } from './TracksPage';

export function ChallengePage() {
  const { ui } = useText();
  return (
    <main className="page" id="content" tabIndex={-1}>
      <h1>{ui('challengeTitle')}</h1>
      <ul className="challenge-list">
        {tracks.map((track, index) => (
          <li key={track.id}>
            <TrackIcon id={track.id} />
            <LessonLink lesson={track.challenge} number={String(index + 1)} />
          </li>
        ))}
      </ul>
    </main>
  );
}
