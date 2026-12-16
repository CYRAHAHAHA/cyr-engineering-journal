import { Markdown } from '../components/Markdown';
import { TranscriptMessages } from '../components/TranscriptMessages';
import {
  completenessLabels, lessonHref, lessons, outcomeLabels, preview, statusLabels,
  type Lesson,
} from '../lib/content';
import { displayDate } from '../lib/dates';

const sections = [
  ['report', 'Teacher’s report'],
  ['summary', 'Technical summary'],
  ['conversation', 'Conversation'],
  ['outcomes', 'Learning outcomes'],
  ['related', 'Related lessons'],
] as const;

export default function LessonPage({ lesson }: { lesson: Lesson }) {
  const related = lesson.relatedLessonIds.flatMap((id) => {
    const match = lessons.find((item) => item.id === id);
    return match ? [match] : [];
  });
  const activityDates = lesson.activityDates.slice().sort();

  return (
    <article className="lesson">
      <div className="lesson-header">
        <a href="#" className="back-link"><span aria-hidden="true">←</span> Journal</a>
        <div className="lesson-index">
          <span>Lesson {lesson.id}</span>
          {preview && <span className="sample-label">Sample data</span>}
          <span className="status-label"><span className={'status-dot ' + lesson.status} aria-hidden="true" />
            {statusLabels[lesson.status]}</span>
        </div>
        <h1>{lesson.title}</h1>
        <dl className="lesson-facts">
          <div><dt>Started</dt><dd>{lesson.startedAt ? <time dateTime={lesson.startedAt}>{displayDate(lesson.startedAt)}</time> : 'Date unavailable'}</dd></div>
          <div><dt>Completed</dt><dd>{lesson.completedAt ? <time dateTime={lesson.completedAt}>{displayDate(lesson.completedAt)}</time> : lesson.status === 'completed' ? 'Date unavailable' : '—'}</dd></div>
          <div>
            <dt>Activity dates</dt>
            <dd>{activityDates.length > 0 ? activityDates.map((date) =>
              <time key={date} dateTime={date}>{displayDate(date)}</time>,
            ) : 'Dates unavailable'}</dd>
          </div>
          <div><dt>Topics</dt><dd>{lesson.topics.join(', ')}</dd></div>
          <div><dt>Transcript</dt><dd>{completenessLabels[lesson.transcriptCompleteness]}</dd></div>
        </dl>
      </div>

      <div className="reading-layout">
        <details className="lesson-contents">
          <summary>Contents</summary>
          <nav aria-label="In this lesson">
            <ul>
              {sections.map(([id, label]) => <li key={id}><a href={lessonHref(lesson.id, id)}>{label}</a></li>)}
            </ul>
          </nav>
        </details>
        <div className="reading-column">
          <section className="report" id="report" tabIndex={-1}>
            <h2>Teacher’s report</h2>
            {lesson.performanceReport ? <Markdown>{lesson.performanceReport}</Markdown> :
              <p className="empty-text">No report yet.</p>}
          </section>

          <section className="reading-section" id="summary" tabIndex={-1}>
            <h2>Technical summary</h2>
            <Markdown>{lesson.summary}</Markdown>
          </section>

          <section className="reading-section" id="conversation" tabIndex={-1}>
            <h2>{lesson.transcriptCompleteness === 'complete' ? 'Full conversation' : 'Conversation record'}</h2>
            {(lesson.transcriptNotes || lesson.transcriptCompleteness !== 'complete') && (
              <div className="transcript-note">
                <strong>{completenessLabels[lesson.transcriptCompleteness]}</strong>
                {lesson.transcriptNotes && <p>{lesson.transcriptNotes}</p>}
              </div>
            )}
            {lesson.messages.length > 0 ? (
              <TranscriptMessages messages={lesson.messages} />
            ) : <p className="empty-text">No messages available.</p>}
          </section>

          <section className="reading-section" id="outcomes" tabIndex={-1}>
            <h2>Learning outcomes</h2>
            <dl className="outcome-list">
              {(Object.keys(outcomeLabels) as (keyof typeof outcomeLabels)[]).map((category) => (
                <div key={category}>
                  <dt>{outcomeLabels[category]}</dt>
                  <dd>{lesson.learningOutcomes[category].length > 0
                    ? <ul>{lesson.learningOutcomes[category].map((outcome, index) => <li key={index}>{outcome}</li>)}</ul>
                    : <span className="empty-text">None recorded.</span>}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="reading-section" id="related" tabIndex={-1}>
            <h2>Related lessons</h2>
            {related.length > 0 ? (
              <ul className="related-list">
                {related.map(({ id, title }) =>
                  <li key={id}><span>Lesson {id}</span><a href={lessonHref(id)}>{title}</a></li>,
                )}
              </ul>
            ) : <p className="empty-text">No related lessons.</p>}
          </section>
        </div>
      </div>
    </article>
  );
}
