import { lazy, Suspense, useState } from 'react';
import { lessons } from '../lib/content';
import { displayDate } from '../lib/dates';
import { overviewContent } from '../lib/overview';
import { OverviewPage } from './OverviewPage';
import mascot from '../mascot.jpg';
import './journal.css';
import { Sky } from './Sky';
import { ActivityCalendar } from './ActivityCalendar';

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

export function Home() {
  const [selectedRow, setSelectedRow] = useState(timelineRows[0]);
  const [showIndex, setShowIndex] = useState(false);
  const [section, setSection] = useState('Calendar');
  const [overview, setOverview] = useState(false);
  const [pane, setPane] = useState<'report' | 'conversation'>('report');

  return (
    <div data-view={overview ? section : showIndex ? "Index" : "Reader"} className={`journal-layout${overview ? ' is-overview' : ''}`}>
      <Sky />
      <aside className="journal-days" aria-labelledby="journal-days-heading">
        <h1 id="journal-days-heading" className="sr-only">{overview ? 'Activity' : 'Lessons'}</h1>
        <div className="journal-progress">
          <img src={mascot} width="706" height="732" alt="Green journal mascot waving and holding a book" />
          <p><strong>Hello, Yirong!</strong>{completedCount} {completedCount === 1 ? 'lesson' : 'lessons'} completed</p>
        </div>
        {overview ? <ActivityCalendar onOpen={(id) => {
          const match = timelineRows.find(row => row.lesson.id === id);
          if (!match) return;
          setShowIndex(false);
          setSelectedRow(match);
          setPane('report');
          setOverview(false);
        }} /> : <nav aria-label="Lessons">
          {timelineRows.map((row) => {
            const { date, lesson: item, milestone } = row;
            return <button type="button" className="timeline-day" title={milestone?.description} key={item.id} ref={element => { if (element && row === selectedRow) element.scrollIntoView({ block: "nearest" }); }} aria-current={row === selectedRow ? 'true' : undefined}
              onClick={() => { setSelectedRow(row); setPane('report'); setShowIndex(false); setOverview(false); }}>
              <span className="timeline-day-meta"><span>Lesson {item.id}</span><time dateTime={date}>{displayDate(date)}</time></span>
              <strong>{milestone?.title ?? item.title}</strong>
              {milestone && <span className="timeline-day-description">{milestone.description}</span>}
            </button>;
          })}
        </nav>}
        <div className="journal-sidebar-actions">
          <button type="button" className="overview-tab" aria-pressed={!overview} onClick={() => setOverview(false)}>Lessons</button>
          <button type="button" className="overview-tab" aria-pressed={overview} onClick={() => setOverview(true)}>Overview</button>
        </div>
      </aside>

      <div className="compact-tabs" role="group" aria-label={overview ? 'Overview sections' : 'Lesson sections'}>
        {overview ? ['Calendar', 'Assessment', 'Knowledge'].map(name =>
          <button key={name} aria-pressed={section === name} onClick={() => setSection(name)}>{name}</button>
        ) : <>
          <button aria-pressed={showIndex} onClick={() => setShowIndex(true)}>Index</button>
          <button aria-pressed={!showIndex && pane === 'report'} onClick={() => { setShowIndex(false); setPane('report'); }}>Report</button>
          <button aria-pressed={!showIndex && pane === 'conversation'} onClick={() => { setShowIndex(false); setPane('conversation'); }}>Dialogue</button>
        </>}
      </div>
      {overview ? <OverviewPage data={overviewContent} /> : selectedRow ? (
        <>
          <div className="journal-pane-switch" role="group" aria-label="Lesson view">
            <button type="button" aria-pressed={pane === 'report'} onClick={() => setPane('report')}>Report</button>
            <button type="button" aria-pressed={pane === 'conversation'} onClick={() => setPane('conversation')}>Dialogue</button>
          </div>
          <Suspense fallback={<p role="status" className="journal-loading">Loading lesson…</p>}>
            <DayReader key={selectedRow.lesson.id} lesson={selectedRow.lesson} date={selectedRow.date} pane={pane} />
          </Suspense>
        </>
      ) : <p className="journal-loading">No dated lessons yet.</p>}
    </div>
  );
}
