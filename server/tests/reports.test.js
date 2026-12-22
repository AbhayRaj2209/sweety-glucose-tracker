import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { pool } from '../src/db/pool.js';
import { api, registerUser, resetDb } from './helpers.js';

let patient;

/** Inserts readings directly so tests can use fixed historical dates. */
async function insert(userId, rows) {
  for (const [date, slot, value] of rows) {
    await pool.query('INSERT INTO readings (user_id, reading_date, slot, value_mgdl) VALUES ($1, $2, $3, $4)', [
      userId,
      date,
      slot,
      value,
    ]);
  }
}

beforeEach(async () => {
  await resetDb();
  patient = await registerUser();
});
afterAll(() => pool.end());

describe('GET /api/reports', () => {
  it('computes daily, month-to-date and previous-month stats for the selected date', async () => {
    await insert(patient.user.id, [
      ['2026-09-01', 'morning_fasting', 90],
      ['2026-09-30', 'after_dinner', 200],
      ['2026-10-01', 'morning_fasting', 100],
      ['2026-10-15', 'morning_fasting', 95],
      ['2026-10-15', 'after_lunch', 160],
      ['2026-10-15', 'after_dinner', 151],
      ['2026-10-16', 'morning_fasting', 300], // after the selected date: excluded everywhere
    ]);

    const { body } = await patient.auth(api().get('/api/reports?date=2026-10-15')).expect(200);

    expect(body.daily.range).toEqual({ from: '2026-10-15', to: '2026-10-15' });
    expect(body.daily.stats).toEqual({ count: 3, min: 95, max: 160, avg: 135.3 });
    expect(body.daily.readings.map((r) => r.slot)).toEqual(['morning_fasting', 'after_lunch', 'after_dinner']);

    expect(body.monthToDate.range).toEqual({ from: '2026-10-01', to: '2026-10-15' });
    expect(body.monthToDate.stats).toEqual({ count: 4, min: 95, max: 160, avg: 126.5 });

    expect(body.monthly.range).toEqual({ from: '2026-09-01', to: '2026-09-30' });
    expect(body.monthly.stats).toEqual({ count: 2, min: 90, max: 200, avg: 145 });
  });

  it('returns zero counts and null stats when there are no readings', async () => {
    const { body } = await patient.auth(api().get('/api/reports?date=2026-10-15')).expect(200);
    expect(body.daily.stats).toEqual({ count: 0, min: null, max: null, avg: null });
    expect(body.daily.readings).toEqual([]);
  });

  it('only includes the signed-in patient’s readings', async () => {
    const other = await registerUser();
    await insert(other.user.id, [['2026-10-15', 'after_lunch', 250]]);
    const { body } = await patient.auth(api().get('/api/reports?date=2026-10-15')).expect(200);
    expect(body.daily.stats.count).toBe(0);
  });

  it('returns month readings for the chart', async () => {
    await insert(patient.user.id, [
      ['2026-10-02', 'after_lunch', 150],
      ['2026-11-01', 'after_lunch', 150],
    ]);
    const { body } = await patient.auth(api().get('/api/reports/trend?month=2026-10')).expect(200);
    expect(body.readings).toEqual([{ date: '2026-10-02', slot: 'after_lunch', value: 150 }]);
  });
});
