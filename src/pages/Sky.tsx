import { useEffect, useState } from 'react';
import './sky.css';

const api = 'https://api-open.data.gov.sg/v2/real-time/api/';
const minute = 60000;
type Forecast = { text: string; until: number };
type Rain = { mm: number; until: number };

async function readFeed(path: string, signal: AbortSignal) {
  const response = await fetch(api + path, { signal, referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error('Weather feed unavailable');
  return (await response.json()).data;
}

async function forecast(signal: AbortSignal): Promise<Forecast> {
  const { items } = await readFeed('two-hr-forecast', signal);
  // City is the closest NEA forecast label to 162008.
  const item = items[0];
  const text = item.forecasts.find((f: { area: string }) => f.area === 'City')?.forecast;
  if (typeof text !== 'string' || Date.parse(item.valid_period.start) > Date.now()) throw new Error();
  return { text, until: Date.parse(item.valid_period.end) };
}

async function rainfall(signal: AbortSignal): Promise<Rain> {
  const { readings, stations } = await readFeed('rainfall', signal);
  const reading = readings[0];
  const values = new Map<string, number>(reading.data.map((r: { stationId: string; value: number }) => [r.stationId, r.value]));
  let closest = 5;
  let mm = 0;
  // Approximate kilometres near the equator. Coordinates stay on this device.
  for (const { id, location } of stations) {
    const value = values.get(id);
    const km = 111 * Math.hypot(location.latitude - 1.28744, location.longitude - 103.83928);
    if (km < closest && value !== undefined && Number.isFinite(value)) {
      closest = km;
      mm = value;
    }
  }
  return { mm, until: Date.parse(reading.timestamp) + 20 * minute };
}

export function Sky() {
  const [now, setNow] = useState(Date.now);
  const [outlook, setOutlook] = useState<Forecast>();
  const [gauge, setGauge] = useState<Rain>();
  useEffect(() => {
    let lastPoll = 0;
    let request: AbortController | undefined;
    function refresh() {
      if (document.hidden) return;
      const time = Date.now();
      setNow(time);
      if (time >= lastPoll && time - lastPoll < 5 * minute) return;
      lastPoll = time;
      request?.abort();
      request = new AbortController();
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(12000)]);
      // Keep the previous sample until expiry if either service is down.
      void Promise.allSettled([forecast(signal).then(setOutlook), rainfall(signal).then(setGauge)]);
    }
    refresh();
    const timer = window.setInterval(refresh, minute);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      request?.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  // Singapore stays at UTC+8 throughout the year.
  const hour = (now / minute / 60 + 8) % 24;
  const phase = hour < 6.5 || hour >= 19.75 ? 'night' : hour < 7.5 ? 'dawn' : hour < 18.25 ? 'day' : 'dusk';
  const text = outlook && outlook.until > now ? outlook.text : '';
  const wet = gauge && gauge.until > now && gauge.mm > 0;
  const storm = wet && /thunder/i.test(text);
  const cloudy = wet || /cloud|shower|rain|haze|hazy/i.test(text);
  return <div aria-hidden="true" className={`sky ${phase}${cloudy ? ' cloudy' : ''}${wet ? ' wet' : ''}`}>
    <div className="sky-light" />
    <div className="sky-clouds" />
    {wet && <div className="sky-rain" />}
    {storm && <svg className="sky-bolt" viewBox="0 0 80 200">
      <path d="M58 0 18 84 42 77 9 179 62 61 34 70Z" fill="currentColor" />
    </svg>}
  </div>;
}
