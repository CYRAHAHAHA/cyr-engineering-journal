import { displayDate } from '../lib/dates';
import { Markdown } from '../components/Markdown';
import { TranscriptMessages } from '../components/TranscriptMessages';
import { completenessLabels, outcomeLabels, preview, type Lesson } from '../lib/content';

export default function DayReader({ lesson, date, pane }: {
  lesson: Lesson;
  date: string;
  pane: 'report' | 'conversation';
}) {
  const report = lesson.performanceReport.replace(/^\*\*Teacher['’]s report\s*—\s*Lesson \d+\*\*\s*\n/i, '');
  const daily = lesson.dailyAssessments?.[date];
  const outcomes = (Object.keys(outcomeLabels) as (keyof typeof outcomeLabels)[])
    .filter((kind) => lesson.learningOutcomes[kind]?.length);
  return (
    <>
      <section className="journal-reading journal-report" data-active={pane === 'report'} aria-labelledby="journal-report-heading">
        {preview && <div className="journal-reading-top"><span className="sample-label">Sample data</span></div>}
        <div className="report-meta">
          <span>Lesson {lesson.id}</span>
          {lesson.completedAt && <time dateTime={lesson.completedAt}>{displayDate(lesson.completedAt)}</time>}
        </div>
        <h2 id="journal-report-heading">{lesson.title}</h2>
        <div className="journal-reading-section">
          <h3>{daily ? 'What we covered that day' : 'Lesson summary'}</h3>
          <Markdown>{daily?.learned ?? lesson.summary}</Markdown>
        </div>
        <div className="journal-reading-section teacher-notes">
          <h3>Teacher’s report</h3>
          {lesson.performanceReport ? <Markdown>{report || lesson.performanceReport}</Markdown> : <p>No teacher’s report yet.</p>}
        </div>
        {daily && <dl className="journal-recap">
          <div><dt>Did well</dt><dd><Markdown>{daily.strengths}</Markdown></dd></div>
          <div><dt>Needs practice</dt><dd><Markdown>{daily.practice}</Markdown></dd></div>
        </dl>}
        {outcomes.length > 0 && <details className="journal-reading-section journal-outcomes">
          <summary>Learning outcomes <span>({outcomes.length})</span></summary>
          {outcomes.map((kind) => <section key={kind}>
            <h3>{outcomeLabels[kind]}</h3>
            <ul>{lesson.learningOutcomes[kind].map((outcome, index) => <li key={index}><Markdown>{outcome}</Markdown></li>)}</ul>
          </section>)}
        </details>}
      </section>

      <section className="journal-reading journal-conversation" data-active={pane === 'conversation'} aria-labelledby="journal-conversation-heading">
        <header className="dialogue-heading">
          <svg aria-hidden="true" width="32" height="30" viewBox="0 0 32 30" fill="none" strokeWidth="1.6" strokeLinejoin="round">
            <path d="M13 11h13a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4v3l-5-3h-8a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4Z" fill="#91dfc7" stroke="#237569"/>
            <path d="M6 2h13a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-8l-5 4v-4a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4Z" fill="white" stroke="#226080"/>
            <path d="M8 10h9" stroke="#226080" strokeWidth="2.5" strokeLinecap="round" strokeDasharray=".1 4.3"/>
          </svg>
          <h2 id="journal-conversation-heading">Dialogue</h2>
          <span>{lesson.messages.length} {lesson.messages.length === 1 ? 'turn' : 'turns'}</span>
        </header>
        <p className="journal-transcript-state">{completenessLabels[lesson.transcriptCompleteness]}{lesson.activityDates.length > 1 && ' · All lesson dates'}</p>
        {lesson.transcriptNotes && <details className="journal-transcript-state"><summary>Transcript notes</summary><Markdown>{lesson.transcriptNotes}</Markdown></details>}
        {lesson.messages.length > 0 ? <TranscriptMessages messages={lesson.messages} /> : <p>No conversation available.</p>}
      </section>
    </>
  );
}
