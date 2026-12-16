import { useLayoutEffect, useRef, useState } from 'react';
import { activityByDate, latestFixtureActivity, lessons, statusLabels } from '../lib/content';
import { displayDate, isoDate, monthNames, todayInSingapore } from '../lib/dates';

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function monthView(date: string) {
  const [year, month] = date.split('-').map(Number);
  return { year, month: month - 1 };
}

export function ActivityCalendar({ onOpenReport }: { onOpenReport: (date: string) => void }) {
  const today = todayInSingapore();
  const initialDate = latestFixtureActivity ?? today;
  const [{ year, month }, setView] = useState(() => monthView(initialDate));
  const [selected, setSelected] = useState<string | null>(initialDate);
  const panel = useRef<HTMLDivElement>(null);
  const monthNodes = useRef(new Map<number, HTMLElement>());
  const initialMonth = useRef(year * 12 + month);
  const [jump, setJump] = useState(initialMonth.current);
  const activityMonths = Array.from(activityByDate.keys(), (date) => {
    const view = monthView(date);
    return view.year * 12 + view.month;
  });
  const first = Math.min(initialMonth.current - 12, jump - 12, ...activityMonths);
  const last = Math.max(initialMonth.current + 12, jump + 12, ...activityMonths);
  const completed = lessons.filter((lesson) => lesson.status === 'completed').length;

  useLayoutEffect(() => {
    const scroller = panel.current;
    const target = monthNodes.current.get(jump);
    if (scroller && target) {
      scroller.scrollTop += target.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    }
  }, [jump]);

  function showMonth(nextYear: number, nextMonth: number) {
    const target = nextYear * 12 + nextMonth;
    if (target === jump && panel.current) {
      const scroller = panel.current;
      const node = monthNodes.current.get(target);
      if (node) scroller.scrollTop += node.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    } else setJump(target);
  }

  function updateMonth() {
    const top = panel.current?.getBoundingClientRect().top ?? 0;
    let visible = first;
    for (const [index, node] of monthNodes.current) {
      if (node.getBoundingClientRect().top <= top + 16) visible = Math.max(visible, index);
    }
    const nextYear = Math.floor(visible / 12);
    const nextMonth = visible % 12;
    setView((previous) => previous.year === nextYear && previous.month === nextMonth
      ? previous : { year: nextYear, month: nextMonth });
  }

  return (
    <section className="activity" id="activity" tabIndex={-1} aria-labelledby="activity-heading">
      <h2 id="activity-heading" className="sr-only">Calendar</h2>
      <div className="calendar-navigation">
        <button type="button" className="icon-button" aria-label="Previous month"
          onClick={() => showMonth(year, month - 1)}>
          <span className="chevron previous" aria-hidden="true" />
        </button>
        <div className="calendar-selects">
          <select aria-label="Calendar month" value={month} onChange={(event) => showMonth(year, Number(event.target.value))}>
            {monthNames.map((name, index) => <option key={name} value={index}>{name}</option>)}
          </select>
          <select aria-label="Calendar year" value={year} onChange={(event) => showMonth(Number(event.target.value), month)}>
            {Array.from({ length: Math.floor(last / 12) - Math.floor(first / 12) + 1 }, (_, index) => Math.floor(first / 12) + index).map((option) =>
              <option key={option} value={option}>{option}</option>,
            )}
          </select>
        </div>
        <button type="button" className="icon-button" aria-label="Next month"
          onClick={() => showMonth(year, month + 1)}>
          <span className="chevron next" aria-hidden="true" />
        </button>
      </div>
      <div className="calendar-scroll" ref={panel} onScroll={updateMonth} tabIndex={0} aria-label="Scroll through calendar months">
        {Array.from({ length: last - first + 1 }, (_, step) => {
          const index = first + step;
          const year = Math.floor(index / 12);
          const month = index % 12;
          const monthLength = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
          const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
          return <section className="calendar-month" key={index} ref={(node) => {
            if (node) monthNodes.current.set(index, node);
            else monthNodes.current.delete(index);
          }}>
            <h3>{monthNames[month]} {year}</h3>
              <div className="calendar-dates" role="group" aria-label={monthNames[month] + ' ' + year}>
                {weekdays.map((name) => <abbr key={name} title={name}>{name.slice(0, 2)}</abbr>)}
                {Array.from({ length: offset }, (_, index) => <span key={'blank-' + index} aria-hidden="true" />)}
                {Array.from({ length: monthLength }, (_, index) => {
                  const day = index + 1;
                  const date = isoDate(year, month, day);
                  const dailyEntries = activityByDate.get(date) ?? [];
                  const statuses = Array.from(new Set(dailyEntries.map(({ lesson }) => lesson.status)));
                  return (
                    <button
                      type="button"
                      key={date}
                      className={'calendar-day' + (dailyEntries.length ? ' has-activity' : '')}
                      aria-label={[displayDate(date, true), ...statuses.map((status) => statusLabels[status])].join(', ')}
                      aria-pressed={selected === date}
                      aria-current={today === date ? 'date' : undefined}
                      onClick={() => {
                        setSelected(date);
                        if (dailyEntries.length) onOpenReport(date);
                      }}
                    >
                      <span className="day-number">{day}</span>
                      {statuses.length > 0 && <span className="day-statuses" aria-hidden="true">
                        {statuses.map((status) => <span key={status} className={'status-dot ' + status} />)}
                      </span>}
                    </button>
                  );
                })}
              </div>
          </section>;
        })}
      </div>
      <ul className="calendar-legend" aria-label="Calendar legend">
        <li><span className="status-dot completed" aria-hidden="true" />Completed</li>
        <li><span className="status-dot in_progress" aria-hidden="true" />In progress</li>
        {Array.from(activityByDate.values()).some((day) => day.some(({ lesson }) => lesson.status === 'skipped')) &&
          <li><span className="status-dot skipped" aria-hidden="true" />Skipped</li>}
      </ul>
      <div className="calendar-cleared"><strong>{completed}</strong> {completed === 1 ? 'lesson cleared' : 'lessons cleared'}</div>
    </section>
  );
}
