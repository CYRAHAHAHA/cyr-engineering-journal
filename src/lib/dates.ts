import { timezone } from './content';

const dateFormat = new Intl.DateTimeFormat('en-SG', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const fullDateFormat = new Intl.DateTimeFormat('en-SG', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const shortDateFormat = new Intl.DateTimeFormat('en-SG', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

export const monthNames = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat('en-SG', { month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2026, index, 1)),
  ),
);

export function isoDate(year: number, month: number, day: number) {
  return [String(year).padStart(4, '0'), String(month + 1).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
}

export function todayInSingapore() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts();
  return ['year', 'month', 'day'].map((part) => parts.find(({ type }) => type === part)?.value).join('-');
}

function asUtcDate(date: string) {
  return new Date(date + 'T00:00:00Z');
}

export function displayDate(date: string, full = false) {
  return (full ? fullDateFormat : dateFormat).format(asUtcDate(date));
}

export function displayDateRange(start: string | null, end: string | null) {
  if (!start) return end ? displayDate(end) : 'Date unavailable';
  if (!end || start === end) return displayDate(start);
  const startLabel = start.slice(0, 4) === end.slice(0, 4)
    ? shortDateFormat.format(asUtcDate(start))
    : displayDate(start);
  return startLabel + ' – ' + displayDate(end);
}
