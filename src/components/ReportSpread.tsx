import { Markdown } from './Markdown';
import { lazy, Suspense, useRef, useState } from 'react';
import {
  activityByDate, completenessLabels, lessonHref, lessons, preview, statusLabels, type Lesson,
} from '../lib/content';
import { displayDate } from '../lib/dates';
const TranscriptMessages = lazy(() => import('./TranscriptMessages').then(({ TranscriptMessages }) => ({ default: TranscriptMessages })));

const progression = [...lessons].sort((a, b) => Number(a.id) - Number(b.id));

export default function ReportSpread({ date, onDateChange, onClose }: {
  date?: string;
  onDateChange: (date: string | undefined) => void;
  onClose: () => void;
}) {
  const [lessonId, setLessonId] = useState('');
  const [showConversation, setShowConversation] = useState(false);
  const [turningBack, setTurningBack] = useState(false);
  const transcriptButton = useRef<HTMLButtonElement>(null);
  const conversationPane = useRef<HTMLElement>(null);


  const entries = date ? (activityByDate.get(date) ?? []) : [];
  const datedLessons = Array.from(new Map(entries.map(({ lesson }) => [lesson.id, lesson])).values());
  const candidates = date ? datedLessons : progression;
  const lesson = candidates.find(({ id }) => id === lessonId)
    ?? candidates.find(({ traitAssessments }) => traitAssessments) ?? candidates.at(date ? 0 : -1);
  const closeReport = <button type="button" aria-label="Close report card" className="icon-button dismiss-conversation" onClick={onClose}>×</button>;

  if (!lesson) {
    return <div className="report-paper report-empty">
      <header className="report-paper-header"><h2>Report card</h2>{closeReport}</header>
      <p>No reports yet.</p>
    </div>;
  }

  const lessonIndex = progression.indexOf(lesson);
  const daily = date ? lesson.dailyAssessments?.[date] : undefined;
  const teacherReport = lesson.performanceReport || daily?.teacherNote;

  function turnToLesson(index: number) {
    const next = progression[index];
    if (!next) return;
    setTurningBack(index < lessonIndex);
    setLessonId(next.id);
    onDateChange(date && next.activityDates.includes(date) ? date : [...next.activityDates].sort().at(-1));
  }

  function toggleConversation() {
    setShowConversation(!showConversation);
    if (!showConversation) {
      requestAnimationFrame(() => {
        const pane = conversationPane.current;
        pane?.focus({ preventScroll: true });
        if (window.matchMedia('(max-width: 48rem)').matches) pane?.scrollIntoView({ block: 'start' });
      });
    }
  }

  return (
    <div className={'report-desk' + (showConversation ? ' with-conversation' : '')}>
      <div className="report-paper">
        <button type="button" className="page-turn page-turn-left" aria-label="Previous lesson"
          disabled={lessonIndex === 0} onClick={() => turnToLesson(lessonIndex - 1)} />
        <button type="button" className="page-turn page-turn-right" aria-label="Next lesson"
          disabled={lessonIndex >= progression.length - 1} onClick={() => turnToLesson(lessonIndex + 1)} />
        <header className="report-paper-header">
          <div className="lesson-tab" aria-live="polite">
            <h2>Lesson {lesson.id}</h2>
            {date && <time dateTime={date}>{displayDate(date)}</time>}
          </div>
          <div className="report-controls">
            {preview && <span className="sample-label">Sample data</span>}
            {closeReport}
          </div>
        </header>
        <div className={'report-page' + (turningBack ? ' turn-back' : '')} key={lesson.id + '/' + (date ?? '')}>
          <div className="date-lesson-header">
            <span className="status-label"><span className={'status-dot ' + lesson.status} aria-hidden="true" />
              {statusLabels[lesson.status]}</span>
            <h3>{lesson.title}</h3>
          </div>
          <div className="assessment-preview">
            <div>
              <h4>Teacher’s report</h4>
              {teacherReport ? <Markdown>{teacherReport}</Markdown> : <p>No report yet.</p>}
            </div>
            <div className="assessment-right">
              {daily && <dl className="assessment-notes">
                <div><dt>Learned</dt><dd>{daily.learned}</dd></div>
                <div><dt>Did well</dt><dd>{daily.strengths}</dd></div>
                <div><dt>Needs practice</dt><dd>{daily.practice}</dd></div>
              </dl>}
              {!daily && <p className="assessment-unavailable">No assessment for this date.</p>}
            </div>
          </div>
          <div className="report-actions">
            <button ref={transcriptButton} type="button" className="conversation-toggle" aria-expanded={showConversation}
              aria-controls={showConversation ? 'dated-conversation' : undefined} onClick={toggleConversation}>
              {showConversation ? 'Hide conversation' : 'Read conversation'}
              <span aria-hidden="true">{showConversation ? '−' : '→'}</span>
            </button>
            <a href={lessonHref(lesson.id)}>Full lesson</a>
          </div>

        </div>
      </div>
      {showConversation && (
        <DayConversation date={date} lesson={lesson} paneRef={conversationPane} onClose={() => {
          setShowConversation(false);
          requestAnimationFrame(() => transcriptButton.current?.focus());
        }} />
      )}
    </div>
  );
}

function DayConversation({
  date, lesson, paneRef, onClose,
}: {
  date?: string;
  lesson: Lesson;
  paneRef: React.Ref<HTMLElement>;
  onClose: () => void;
}) {
  const messages = date ? lesson.messages.filter((message) => message.date === date) : [];
  return (
    <aside className="conversation-paper" id="dated-conversation" ref={paneRef} tabIndex={-1} aria-labelledby="dated-conversation-heading">
      <header className="conversation-paper-header">
        <div>
          {date && <time dateTime={date}>{displayDate(date, true)}</time>}
          <h2 id="dated-conversation-heading">Conversation</h2>
        </div>
        <button type="button" className="icon-button dismiss-conversation" aria-label="Close conversation" onClick={onClose}>×</button>
      </header>
      <p className="conversation-title">{lesson.title}</p>
      <p className="conversation-completeness">{completenessLabels[lesson.transcriptCompleteness]}</p>
      {messages.length ? <Suspense fallback={<p role="status">Loading conversation…</p>}><TranscriptMessages messages={messages} /></Suspense> : (
        <p className="empty-text">No messages for this date.</p>
      )}
      <a className="full-conversation-link" href={lessonHref(lesson.id, 'conversation')}>Full conversation <span aria-hidden="true">↗</span></a>
    </aside>
  );
}
