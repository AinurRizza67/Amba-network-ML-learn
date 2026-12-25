import { lazy, Suspense, useRef } from 'react';
import { ContactIcon } from '../components/ContactIcon';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { email, github } from '../config/site';
import { findLesson, lessons, tracks } from '../content';
import { useText, type MessageKey } from '../i18n/ui';
import { useSunsetScroll } from '../motion/useSunsetScroll';
import { useProgress } from '../state/progress';

const Brain = lazy(() => import('../components/Brain'));

const steps: readonly [MessageKey, MessageKey][] = [
  ['stepWatch', 'stepWatchText'],
  ['stepWrite', 'stepWriteText'],
  ['stepRun', 'stepRunText'],
  ['stepQuiz', 'stepQuizText'],
];

export function HomePage() {
  const { ui, say } = useText();
  const { last } = useProgress();
  const container = useRef<HTMLElement>(null);
  const lesson = last ? findLesson(last) : undefined;
  useSunsetScroll(container);
  return (
    <main className="home" id="content" tabIndex={-1} ref={container}>
      <div className="sun" aria-hidden="true" />
      <ErrorBoundary quiet>
        <Suspense fallback={null}>
          <Brain label={ui('brainLabel')} />
        </Suspense>
      </ErrorBoundary>
      <section className="hero" data-chapter>
        <h1>{ui('heroTitle')}</h1>
        <div className="actions">
          <a className="button primary large" href="#/tracks">
            {ui('start')}
          </a>
          {lesson && (
            <a className="button large" href={`#/learn/${lesson.id}`}>
              {ui('resume')}: {say(lesson.title)}
            </a>
          )}
        </div>
      </section>
      <section className="chapter" data-chapter>
        <div>
          <h2>{ui('aboutTitle')}</h2>
          <p className="lead">{ui('aboutLead')}</p>
          <p>{ui('aboutPath', { tracks: tracks.length, lessons: lessons.length })}</p>
          <p>{ui('aboutPrivate')}</p>
        </div>
      </section>
      <section className="chapter far" data-chapter>
        <div>
          <h2>{ui('howTitle')}</h2>
          <ol className="steps">
            {steps.map(([title, text]) => (
              <li key={title}>
                <h3>{ui(title)}</h3>
                <p>{ui(text)}</p>
              </li>
            ))}
          </ol>
          <p>{ui('howTheme')}</p>
          <a className="button primary large" href="#/tracks">
            {ui('openPath')}
          </a>
        </div>
      </section>
      <footer className="footer">
        <span>Amba Network</span>
        <div className="contacts">
          <p>{ui('contactText')}</p>
          <a href={github.url} target="_blank" rel="noopener noreferrer" aria-label={`GitHub: ${github.name}`}>
            <ContactIcon name="github" />
            {github.name}
          </a>
          <a href={`mailto:${email}`} aria-label={`Email: ${email}`}>
            <ContactIcon name="email" />
            {email}
          </a>
        </div>
      </footer>
    </main>
  );
}
