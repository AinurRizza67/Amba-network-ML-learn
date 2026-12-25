import { lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { findLesson, findQuiz } from './content';
import { useText } from './i18n/ui';
import { NeuralField } from './motion/NeuralField';
import { PageStage } from './motion/PageStage';
import { ChallengePage } from './pages/ChallengePage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { TracksPage } from './pages/TracksPage';

const LessonPage = lazy(() =>
  import('./pages/LessonPage').then((module) => ({ default: module.LessonPage })),
);
const QuizPage = lazy(() =>
  import('./pages/QuizPage').then((module) => ({ default: module.QuizPage })),
);
const DonatePage = lazy(() =>
  import('./pages/DonatePage').then((module) => ({ default: module.DonatePage })),
);

function subscribe(listener: () => void): () => void {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

const readRoute = (): string => window.location.hash.replace(/^#\/?/, '');

function Page({ route }: { readonly route: string }) {
  const { ui } = useText();
  if (route === '') return <HomePage />;
  if (route === 'tracks') return <TracksPage />;
  if (route === 'history') return <HistoryPage />;
  if (route === 'challenge') return <ChallengePage />;
  if (route === 'donate') return <DonatePage />;
  const lesson = route.startsWith('learn/') ? findLesson(route.slice(6)) : undefined;
  if (lesson) return <LessonPage key={lesson.id} lesson={lesson} />;
  const tested = route.startsWith('quiz/') ? findLesson(route.slice(5)) : undefined;
  const questions = tested && findQuiz(tested.id);
  if (questions) return <QuizPage key={tested.id} lesson={tested} questions={questions} />;
  return (
    <main className="page" id="content" tabIndex={-1}>
      <h1>{ui('notFoundTitle')}</h1>
      <p>{ui('notFoundText')}</p>
      <a className="button primary" href="#/tracks">{ui('tracks')}</a>
    </main>
  );
}

function useTitle(route: string): string {
  const { ui, say } = useText();
  const lesson = route.startsWith('learn/') ? findLesson(route.slice(6)) : undefined;
  if (lesson) return say(lesson.title);
  const tested = route.startsWith('quiz/') ? findLesson(route.slice(5)) : undefined;
  if (tested) return `${ui('quiz')}: ${say(tested.title)}`;
  if (route === 'tracks') return ui('tracks');
  if (route === 'history') return ui('history');
  if (route === 'challenge') return ui('challenge');
  if (route === 'donate') return ui('donate');
  return '';
}

const focusContent = (): void => document.getElementById('content')?.focus({ preventScroll: true });

export function App() {
  const target = useSyncExternalStore(subscribe, readRoute);
  const [route, setRoute] = useState(target);
  const { language, ui } = useText();
  const title = useTitle(route);
  const first = useRef(true);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = title ? `${title} | Amba Network` : 'Amba Network';
  }, [language, title]);

  const arrive = useCallback((name: string) => {
    setRoute(name);
    document.documentElement.dataset.page = name;
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    focusContent();
  }, []);

  return (
    <>
      <NeuralField shown={route !== '' && !route.startsWith('learn/')} />
      <button type="button" className="skip" onClick={focusContent}>{ui('skip')}</button>
      <Header route={target} />
      <PageStage
        route={target}
        onArrive={arrive}
        render={(name) => (
          <ErrorBoundary>
            <Suspense fallback={<main className="page" id="content"><p role="status">{ui('loading')}</p></main>}>
              <Page route={name} />
            </Suspense>
          </ErrorBoundary>
        )}
      />
    </>
  );
}
