import { getMonthRange, getReportRanges } from '@sweety/shared';
import { cachedReport } from '../../lib/cache.js';
import * as readings from '../readings/readings.repository.js';
import * as reportsRepo from './reports.repository.js';

async function buildReport(userId, range, { withReadings = false } = {}) {
  const [stats, items] = await Promise.all([
    reportsRepo.getStats(userId, range),
    withReadings ? readings.listInRange(userId, range) : null,
  ]);
  return { range, stats, ...(withReadings && { readings: items }) };
}

/** Daily, month-to-date and previous-month reports for the selected date. */
export function getSummary(userId, date) {
  return cachedReport(userId, `summary:${date}`, async () => {
    const ranges = getReportRanges(date);
    const [daily, monthToDate, monthly] = await Promise.all([
      buildReport(userId, ranges.daily, { withReadings: true }),
      buildReport(userId, ranges.monthToDate),
      buildReport(userId, ranges.monthly),
    ]);
    return { date, daily, monthToDate, monthly };
  });
}

/** Every reading in a calendar month, for the line chart. */
export function getTrend(userId, month) {
  return cachedReport(userId, `trend:${month}`, async () => {
    const range = getMonthRange(month);
    const items = await readings.listInRange(userId, range);
    return {
      month,
      range,
      readings: items.map(({ date, slot, value }) => ({ date, slot, value })),
    };
  });
}
