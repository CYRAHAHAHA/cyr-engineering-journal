import { useState } from 'react';
import { lessons, timezone, type Lesson } from '../lib/content';
import { displayDate } from '../lib/dates';

const completions = new Map<string, Lesson[]>();
for (const lesson of lessons) {
  if (lesson.status !== 'completed' || !lesson.completedAt) continue;
  const date = lesson.completedAt;
  completions.set(date, [...(completions.get(date) ?? []), lesson]);
}
const dates = [...completions.keys()].sort();
function calendarMonths(firstCompletion: string) {
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: timezone });
  const end = new Date(today.slice(0, 7) + '-01T00:00Z');
  end.setUTCMonth(end.getUTCMonth() + 2);
  const months: string[] = [];
  const cursor = new Date(firstCompletion.slice(0, 7) + '-01T00:00Z');
  while (cursor <= end) {
    months.push(cursor.toISOString().slice(0, 7));
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return months;
}
let run = 0;
let longest = 0;
dates.forEach((date, i) => {
  run = Date.parse(date) - Date.parse(dates[i - 1]) === 86400000 ? run + 1 : 1;
  longest = Math.max(longest, run);
});

export function ActivityCalendar({ onOpen }: { onOpen: (id: string) => void }) {
  const [selected, select] = useState(dates.at(-1));
  if (!selected) return <p>No completed lessons yet.</p>;
  const months = calendarMonths(dates[0]);
  const selectedLessons = completions.get(selected) ?? [];
  return <div className="activity">
    <div className="months" tabIndex={0} role="region" aria-label="Lesson completions by month">
      {months.map(month => {
        const first = new Date(month + '-01T00:00Z');
        const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth()+1, 0)).getUTCDate();
        return <section key={month}>
          <h3>{first.toLocaleString('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</h3>
          <div className="days">
            {[...'MTWTFSS'].map((letter,i) => <small key={i}>{letter}</small>)}
            {Array.from({length: days}, (_, i) => {
              const date = month + '-' + String(i+1).padStart(2,'0');
              const entries = completions.get(date);
              const style = i === 0 ? {gridColumnStart: (first.getUTCDay()+6)%7+1} : undefined;
              return entries ? <button key={date} style={style} aria-label={displayDate(date)}
                title={entries.map(lesson => lesson.title).join(', ')}
                aria-pressed={selected === date} onClick={() => select(date)}>{i+1}</button>
                : <span key={date} style={style}>{i+1}</span>;
            })}
          </div>
        </section>;
      })}
    </div>
    <div className="day-info" key={selected} aria-live="polite">
      {selectedLessons.map(lesson => (
        <button key={lesson.id} onClick={() => onOpen(lesson.id)}>
          <time dateTime={selected}>
            <span>{new Date(selected).toLocaleString('en', { month: 'short', timeZone: 'UTC' })}</span>
            <b>{Number(selected.slice(-2))}</b>
          </time>
          <span className="day-lesson">
            <small>Lesson {lesson.id} · {selected.slice(0, 4)}</small>
            <strong>{lesson.title}</strong>
          </span>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      ))}
    </div>
    <div className="facts"><span><b>{dates.length}</b> Completion days</span><span><b>{longest}</b> Best streak (days)</span></div>
  </div>;
}
