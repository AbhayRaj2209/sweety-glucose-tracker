import { describe, expect, it } from 'vitest';
import { getMonthRange, getReportRanges, isValidIsoDate, todayIn } from '../src/index.js';

describe('getReportRanges', () => {
  it('matches the example in the brief (15 Oct 2026)', () => {
    expect(getReportRanges('2026-10-15')).toEqual({
      daily: { from: '2026-10-15', to: '2026-10-15' },
      monthToDate: { from: '2026-10-01', to: '2026-10-15' },
      monthly: { from: '2026-09-01', to: '2026-09-30' },
    });
  });

  it('rolls the previous month back across a year boundary', () => {
    expect(getReportRanges('2027-01-03').monthly).toEqual({ from: '2026-12-01', to: '2026-12-31' });
  });

  it('handles February in leap years', () => {
    expect(getReportRanges('2028-03-10').monthly.to).toBe('2028-02-29');
    expect(getReportRanges('2027-03-10').monthly.to).toBe('2027-02-28');
  });
});

describe('date helpers', () => {
  it('validates real calendar dates only', () => {
    expect(isValidIsoDate('2026-12-31')).toBe(true);
    expect(isValidIsoDate('2026-13-01')).toBe(false);
    expect(isValidIsoDate('15/10/2026')).toBe(false);
  });

  it('computes "today" in a given time zone', () => {
    const instant = new Date('2026-10-15T20:00:00Z'); // 01:30 on the 16th in India
    expect(todayIn('Asia/Kolkata', instant)).toBe('2026-10-16');
    expect(todayIn('America/New_York', instant)).toBe('2026-10-15');
  });

  it('returns month bounds', () => {
    expect(getMonthRange('2026-11')).toEqual({ from: '2026-11-01', to: '2026-11-30' });
  });
});
