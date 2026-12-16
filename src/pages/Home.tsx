import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { lessons } from '../lib/content';
import { displayCardDate } from '../lib/dates';
import { overviewContent } from '../lib/overview';
import { OverviewPage } from './OverviewPage';
import './journal.css';

const DayReader = lazy(() => import('./DayReader'));
const completedCount = lessons.filter(({ status }) => status === 'completed').length;
const milestonesByLesson = new Map(overviewContent.milestones.map((milestone) => [milestone.lessonId, milestone]));
const timelineRows = lessons.filter(({ status }) => status !== 'skipped').flatMap((lesson) => {
  const date = lesson.completedAt ?? [...lesson.activityDates].sort().at(-1) ?? lesson.startedAt;
  const milestone = overviewContent.linkedLessonTitles[lesson.id] === lesson.title
    ? milestonesByLesson.get(lesson.id)
    : undefined;
  return date ? [{ date, lesson, milestone }] : [];
}).sort((a, b) => a.date.localeCompare(b.date) || Number(a.lesson.id) - Number(b.lesson.id));
const latestRow = timelineRows.at(-1);
export function Home() {
  const [selectedRow, setSelectedRow] = useState(timelineRows[0]);
  const [overview, setOverview] = useState(false);
  const [latestJump, setLatestJump] = useState(0);
  const timelineRef = useRef<HTMLElement>(null);
  const [pane, setPane] = useState<'report' | 'conversation'>('report');

  useLayoutEffect(() => {
    const timeline = timelineRef.current;
    if (latestJump && timeline) timeline.scrollTop = timeline.scrollHeight;
  }, [latestJump]);

  function selectLatest() {
    if (!latestRow) return;
    setSelectedRow(latestRow);
    setPane('report');
    setOverview(false);
    setLatestJump((jump) => jump + 1);
  }

  return (
    <div className={`journal-layout${overview ? ' is-overview' : ''}`}>
      <aside className="journal-days" aria-labelledby="journal-days-heading">
        <h1 id="journal-days-heading" className="sr-only">Lessons</h1>
        <p className="journal-completed">{completedCount} {completedCount === 1 ? 'lesson' : 'lessons'} completed</p>
        <nav ref={timelineRef} aria-label="Lessons">
          {timelineRows.map((row) => {
            const { date, lesson: item, milestone } = row;
            return <button type="button" className="timeline-day" key={item.id} aria-current={row === selectedRow ? 'true' : undefined}
              onClick={() => { setSelectedRow(row); setPane('report'); setOverview(false); }}>
              <span className="timeline-day-meta"><span>Lesson {item.id}</span><time dateTime={date}>{displayCardDate(date)}</time></span>
              <strong>{milestone?.title ?? item.title}</strong>
              {milestone && <span className="timeline-day-description">{milestone.description}</span>}
            </button>;
          })}
        </nav>
        <div className="journal-sidebar-actions">
          <button type="button" className="overview-tab" disabled={!latestRow} onClick={selectLatest}>Latest</button>
          <button type="button" className="overview-tab" aria-pressed={overview} onClick={() => setOverview(true)}>Overview</button>
        </div>
      </aside>

      {overview ? <OverviewPage data={overviewContent} /> : selectedRow ? (
        <>
          <div className="journal-pane-switch" role="group" aria-label="Lesson view">
            <button type="button" aria-pressed={pane === 'report'} onClick={() => setPane('report')}>Report</button>
            <button type="button" aria-pressed={pane === 'conversation'} onClick={() => setPane('conversation')}>Conversation</button>
          </div>
          <Suspense fallback={<p role="status" className="journal-loading">Loading lesson…</p>}>
            <DayReader key={selectedRow.lesson.id} lesson={selectedRow.lesson} date={selectedRow.date} pane={pane} />
          </Suspense>
        </>
      ) : <p className="journal-loading">No dated lessons yet.</p>}
    </div>
  );
}
