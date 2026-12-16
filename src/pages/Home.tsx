import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { activityByDate, lessons } from '../lib/content';
import { overviewContent } from '../lib/overview';
import { LearningLog, OverviewPage } from './OverviewPage';
import './journal.css';

const DayReader = lazy(() => import('./DayReader'));
const days = Array.from(activityByDate.keys()).sort();
const completedCount = lessons.filter(({ status }) => status === 'completed').length;
const timelineRows = Array.from(activityByDate.entries()).flatMap(([activityDate, entries]) =>
  Array.from(new Map(entries.map(({ lesson }) => [lesson.id, lesson])).values())
    .filter(({ status }) => status !== 'skipped')
    .map((lesson) => ({ activityDate, lesson })),
).sort((a, b) => a.activityDate.localeCompare(b.activityDate) || Number(a.lesson.id) - Number(b.lesson.id));
const latestRow = timelineRows.at(-1);
const timelineDateFormat = new Intl.DateTimeFormat('en-SG', {
  day: '2-digit', month: 'short', year: '2-digit', timeZone: 'UTC',
});

export function Home() {
  const [date, setDate] = useState(days[0]);
  const [overview, setOverview] = useState(false);
  const [latestJump, setLatestJump] = useState(0);
  const timelineRef = useRef<HTMLElement>(null);
  const [pane, setPane] = useState<'report' | 'conversation'>('report');
  const entries = date ? activityByDate.get(date) ?? [] : [];
  const dayLessons = Array.from(new Map(entries.map(({ lesson }) => [lesson.id, lesson])).values());
  const [lessonId, setLessonId] = useState<string>();
  const lesson = dayLessons.find(({ id }) => id === lessonId) ?? dayLessons[0];

  useLayoutEffect(() => {
    const timeline = timelineRef.current;
    if (latestJump && timeline) timeline.scrollTop = timeline.scrollHeight;
  }, [latestJump]);

  function selectLatest() {
    if (!latestRow) return;
    setDate(latestRow.activityDate);
    setLessonId(latestRow.lesson.id);
    setPane('report');
    setOverview(false);
    setLatestJump((jump) => jump + 1);
  }

  return (
    <div className={`journal-layout${overview ? ' is-overview' : ''}`}>
      <aside className={`journal-days${overview ? ' overview-log-panel' : ''}`} aria-labelledby="journal-days-heading">
        <h1 id="journal-days-heading" className="sr-only">{overview ? 'Cumulative learning log' : 'Lesson days'}</h1>
        <p className="journal-completed">{overview ? (overviewContent.completedLessonCount ?? completedCount) : completedCount} {((overview ? overviewContent.completedLessonCount ?? completedCount : completedCount) === 1) ? 'lesson' : 'lessons'} completed</p>
        {overview ? <LearningLog data={overviewContent} lessons={lessons} /> : <nav ref={timelineRef} aria-label="Lessons">
          {timelineRows.map(({ activityDate, lesson: item }) => {
            const selected = item.id === lesson?.id && activityDate === date;
            return <button type="button" className="timeline-day" key={`${item.id}/${activityDate}`} aria-current={selected ? 'true' : undefined}
              onClick={() => { setDate(activityDate); setLessonId(item.id); setPane('report'); }}>
              <span className="timeline-day-meta"><span>Lesson {item.id}</span><time dateTime={activityDate}>{timelineDateFormat.format(new Date(`${activityDate}T00:00:00Z`)).replace(',', '').replaceAll(' ', '-')}</time></span>
              <strong>{item.title}</strong>
            </button>;
          })}
        </nav>}
        <div className="journal-sidebar-actions">
          <button type="button" className="overview-tab" disabled={!latestRow} onClick={selectLatest}>Latest</button>
          <button type="button" className="overview-tab" aria-pressed={overview} onClick={() => setOverview(!overview)}>{overview ? 'Lessons' : 'Overview'}</button>
        </div>
      </aside>

      {overview ? <OverviewPage data={overviewContent} lessons={lessons} /> : lesson && date ? (
        <>
          <div className="journal-pane-switch" role="group" aria-label="Lesson view">
            <button type="button" aria-pressed={pane === 'report'} onClick={() => setPane('report')}>Report</button>
            <button type="button" aria-pressed={pane === 'conversation'} onClick={() => setPane('conversation')}>Conversation</button>
          </div>
          <Suspense fallback={<p role="status" className="journal-loading">Loading lesson…</p>}>
            <DayReader key={date + '/' + lesson.id} lesson={lesson} date={date} pane={pane} />
          </Suspense>
        </>
      ) : <p className="journal-loading">No dated lessons yet.</p>}
    </div>
  );
}
