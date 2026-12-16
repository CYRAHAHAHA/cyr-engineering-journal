import { Markdown } from '../components/Markdown';
import { TranscriptMessages } from '../components/TranscriptMessages';
import { completenessLabels, preview, type Lesson } from '../lib/content';

export default function DayReader({ lesson, date, pane }: {
  lesson: Lesson;
  date: string;
  pane: 'report' | 'conversation';
}) {
  const daily = lesson.dailyAssessments?.[date];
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
          <div><dt>Did well</dt><dd>{daily.strengths}</dd></div>
          <div><dt>Needs practice</dt><dd>{daily.practice}</dd></div>
        </dl>}
      </section>

      <section className="journal-reading journal-conversation" data-active={pane === 'conversation'} aria-labelledby="journal-conversation-heading">
        <h2 id="journal-conversation-heading">Conversation</h2>
        <p className="journal-transcript-state">{completenessLabels[lesson.transcriptCompleteness]}{lesson.activityDates.length > 1 && ' · All lesson dates'}</p>
        {lesson.transcriptNotes && <p className="journal-transcript-state">{lesson.transcriptNotes}</p>}
        {lesson.messages.length > 0 ? <TranscriptMessages messages={lesson.messages} /> : <p>No conversation available.</p>}
      </section>
    </>
  );
}
