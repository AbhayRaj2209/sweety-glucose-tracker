import { GLUCOSE_BANDS, SLOT_LABELS } from '@sweety/shared';

// Parse YYYY-MM-DD as a local calendar date (no UTC shift).
const parseIso = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const shortFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const weekdayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const monthFmt = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });

export const formatDate = (iso) => dateFmt.format(parseIso(iso));
export const formatShortDate = (iso) => shortFmt.format(parseIso(iso));
export const formatLongDate = (iso) => weekdayFmt.format(parseIso(iso));
export const formatMonth = (yearMonth) => monthFmt.format(parseIso(`${yearMonth}-01`));

/** "15 Oct 2026" or "1 Oct – 15 Oct 2026" */
export function formatRange({ from, to }) {
  if (from === to) return formatDate(from);
  return `${formatShortDate(from)} – ${formatDate(to)}`;
}

export const slotLabel = (slot) => SLOT_LABELS[slot] ?? slot;

/** low / ok / high band, used only to colour values. */
export function glucoseBand(value) {
  if (value < GLUCOSE_BANDS.LOW_BELOW) return 'low';
  if (value > GLUCOSE_BANDS.HIGH_ABOVE) return 'high';
  return 'ok';
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/** "Asha Verma" → "Asha"; titles like "Dr. Rohan Mehta" are kept whole. */
export const firstName = (name = '') => (/^dr\.?\s/i.test(name) ? name : name.split(' ')[0]);
