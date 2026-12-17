import { Markdown } from '../components/Markdown';
import { TranscriptMessages } from '../components/TranscriptMessages';
import { completenessLabels, outcomeLabels, preview, type Lesson } from '../lib/content';

export default function DayReader({ lesson, date, pane }: {
  lesson: Lesson;
  date: string;
  pane: 'report' | 'conversation';
}) {
  const daily = lesson.dailyAssessments?.[date];
  const outcomes = (Object.keys(outcomeLabels) as (keyof typeof outcomeLabels)[])
    .filter((kind) => lesson.learningOutcomes[kind]?.length);
  return (
    <>
      <section className="journal-reading journal-report" data-active={pane === 'report'} aria-labelledby="journal-report-heading">
        {preview && <div className="journal-reading-top"><span className="sample-label">Sample data</span></div>}
        <h2 id="journal-report-heading">{lesson.title}</h2>
        <div className="journal-reading-section">
          <h3>{daily ? 'What we covered that day' : 'Lesson summary'}</h3>
          <Markdown>{daily?.learned ?? lesson.summary}</Markdown>
        </div>
        <div className="journal-reading-section">
          <h3>Teacher’s report</h3>
          {lesson.performanceReport ? <Markdown>{lesson.performanceReport}</Markdown> : <p>No teacher’s report yet.</p>}
        </div>
        {daily && <dl className="journal-recap">
          <div><dt>Did well</dt><dd><Markdown>{daily.strengths}</Markdown></dd></div>
          <div><dt>Needs practice</dt><dd><Markdown>{daily.practice}</Markdown></dd></div>
        </dl>}
        {outcomes.length > 0 && <details className="journal-reading-section journal-outcomes">
          <summary>Learning outcomes</summary>
          {outcomes.map((kind) => <section key={kind}>
            <h3>{outcomeLabels[kind]}</h3>
            <ul>{lesson.learningOutcomes[kind].map((outcome, index) => <li key={index}><Markdown>{outcome}</Markdown></li>)}</ul>
          </section>)}
        </details>}
      </section>

      <section className="journal-reading journal-conversation" data-active={pane === 'conversation'} aria-labelledby="journal-conversation-heading">
        <h2 id="journal-conversation-heading">Conversation</h2>
        <p className="journal-transcript-state">{completenessLabels[lesson.transcriptCompleteness]}{lesson.activityDates.length > 1 && ' · All lesson dates'}</p>
        {lesson.transcriptNotes && <div className="journal-transcript-state"><Markdown>{lesson.transcriptNotes}</Markdown></div>}
        {lesson.messages.length > 0 ? <TranscriptMessages messages={lesson.messages} /> : <p>No conversation available.</p>}
      </section>
    </>
  );
}
