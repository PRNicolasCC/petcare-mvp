import { appTimeZone } from './config.js';

const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: appTimeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: appTimeZone,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const longDateFormatter = new Intl.DateTimeFormat('es-CO', {
  timeZone: appTimeZone,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

export function todayISO(date = new Date()) {
  return dateFormatter.format(date);
}

export function nowHHMM(date = new Date()) {
  return timeFormatter.format(date);
}

export function addDaysISO(days, base = new Date()) {
  const copy = new Date(base.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return todayISO(copy);
}

export function longDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return longDateFormatter.format(new Date(Date.UTC(year, month - 1, day, 12)));
}

export function isFutureSlot(date, startTime) {
  const today = todayISO();
  if (date > today) return true;
  if (date < today) return false;
  return startTime > nowHHMM();
}
