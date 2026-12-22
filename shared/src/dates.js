const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const pad = (n) => String(n).padStart(2, '0');

/** Formats y/m/d integers (month is 1-based) as YYYY-MM-DD. */
export const toIsoDate = (year, month, day) => `${year}-${pad(month)}-${pad(day)}`;

/** True only for real calendar dates in YYYY-MM-DD form (rejects 2026-02-30). */
export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** Validates an IANA zone name, e.g. "Asia/Kolkata". */
export function isValidTimeZone(timeZone) {
  if (!timeZone || typeof timeZone !== 'string') return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Today's calendar date (YYYY-MM-DD) as seen in the given time zone. */
export function todayIn(timeZone, now = new Date()) {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Today's date in the runtime's local zone (used by the browser). */
export function localToday(now = new Date()) {
  return toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** Adds (or with a negative n, subtracts) whole days: addDays('2026-03-01', -1) → '2026-02-28'. */
export function addDays(isoDate, n) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + n);
  return date.toISOString().slice(0, 10);
}

const daysInMonth =(year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();

/**
 * Date ranges for the three reports, all inclusive.
 * daily: the date; monthToDate: 1st of month → date; monthly: whole previous month.
 */
export function getReportRanges(isoDate) {
  const [y, m] = isoDate.split('-').map(Number);
  const prevYear = m === 1 ? y - 1 : y;
  const prevMonth = m === 1 ? 12 : m - 1;

  return {
    daily: { from: isoDate, to: isoDate },
    monthToDate: { from: toIsoDate(y, m, 1), to: isoDate },
    monthly: {
      from: toIsoDate(prevYear, prevMonth, 1),
      to: toIsoDate(prevYear, prevMonth, daysInMonth(prevYear, prevMonth)),
    },
  };
}

/** First and last day of a YYYY-MM month. */
export function getMonthRange(yearMonth) {
  const [y, m] = yearMonth.split('-').map(Number);
  return { from: toIsoDate(y, m, 1), to: toIsoDate(y, m, daysInMonth(y, m)) };
}
