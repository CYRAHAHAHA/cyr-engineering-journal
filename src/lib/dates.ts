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

function asUtcDate(date: string) {
  return new Date(date + 'T00:00:00Z');
}

export function displayDate(date: string, full = false) {
  return (full ? fullDateFormat : dateFormat).format(asUtcDate(date));
}

const cardDateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function displayCardDate(date: string) {
  return cardDateFormat.formatToParts(asUtcDate(date))
    .filter(({ type }) => type !== 'literal')
    .map(({ type, value }) => type === 'month' ? value.slice(0, 3) : value)
    .join('-');
}
