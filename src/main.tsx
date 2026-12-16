import './styles/main.css';

import { lazy, StrictMode, Suspense, useEffect, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { lessons } from './lib/content';
import { Home } from './pages/Home';

const LessonPage = lazy(() => import('./pages/LessonPage'));
const journalTitle = 'Engineering from First Principles';

function subscribeToHash(callback: () => void) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

function getHash() {
  return window.location.hash;
}

function LessonPosition({ title, target }: { title?: string; target?: string }) {
  useEffect(() => {
    document.title = title ? title + ' | ' + journalTitle : journalTitle;
    const element = target && document.getElementById(target);
    if (element) {
      element.scrollIntoView();
      element.focus({ preventScroll: true });
    } else {
      const scrollArea = document.querySelector<HTMLElement>('.lesson-reader');
      scrollArea?.scrollTo(0, 0);
      scrollArea?.focus({ preventScroll: true });
    }
  }, [title, target]);
  return null;
}

function App() {
  const hash = useSyncExternalStore(subscribeToHash, getHash);
  const route = hash.match(/^#\/lessons\/([0-9]+)(?:\/([a-z-]+))?\/?$/);
  const lesson = route && lessons.find(({ id }) => id === route[1]);
  const isHome = !hash.startsWith('#/');

  useEffect(() => {
    if (isHome) document.title = journalTitle;
  }, [isHome]);

  return (
    <main id="main">
      {isHome ? <Home /> : (
        <Suspense fallback={<p className="frame loading-lesson" role="status">Loading lesson…</p>}>
          <div className="lesson-reader" tabIndex={-1}>
            <LessonPosition title={lesson?.title} target={route?.[2]} />
            {lesson ? <div className="frame"><LessonPage key={lesson.id} lesson={lesson} /></div> : (
              <div className="frame missing">
                <h1>Lesson unavailable</h1>
                <p><a href="#">Back to journal</a></p>
              </div>
            )}
          </div>
        </Suspense>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
