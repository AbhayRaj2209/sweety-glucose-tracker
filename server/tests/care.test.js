import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { pool } from '../src/db/pool.js';
import { runDailyReminders } from '../src/jobs/reminders.job.js';
import { api, daysAgo, registerUser, resetDb } from './helpers.js';

let patient;
let doctor;

beforeEach(async () => {
  await resetDb();
  patient = await registerUser();
  doctor = await registerUser({ role: 'doctor', email: 'doc@example.com' });
});
afterAll(() => pool.end());

describe('doctor access', () => {
  it('only lets a doctor read a patient after the patient shares access', async () => {
    await patient.auth(api().post('/api/readings')).send({ date: daysAgo(0), slot: 'after_lunch', value: 180 });

    await doctor.auth(api().get(`/api/patients/${patient.user.id}/reports`)).expect(404);

    await patient.auth(api().post('/api/care-team')).send({ email: 'doc@example.com' }).expect(201);

    const list = await doctor.auth(api().get('/api/patients')).expect(200);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0]).toMatchObject({ id: patient.user.id, recentCount: 1 });

    const report = await doctor.auth(api().get(`/api/patients/${patient.user.id}/reports`)).expect(200);
    expect(report.body.daily.stats.count).toBe(1);

    await patient.auth(api().delete(`/api/care-team/${doctor.user.id}`)).expect(204);
    await doctor.auth(api().get(`/api/patients/${patient.user.id}/reports`)).expect(404);
  });

  it('refuses to share with an account that is not a doctor', async () => {
    const other = await registerUser({ email: 'friend@example.com' });
    expect(other.user.role).toBe('patient');
    await patient.auth(api().post('/api/care-team')).send({ email: 'friend@example.com' }).expect(400);
  });

  it('keeps doctors out of patient-only endpoints', async () => {
    await doctor.auth(api().get('/api/readings')).expect(403);
    await patient.auth(api().get('/api/patients')).expect(403);
  });
});

describe('daily reminder job', () => {
  it('logs a reminder only for patients with fewer than 4 readings', async () => {
    const full = await registerUser();
    const date = daysAgo(0);
    for (const slot of ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner']) {
      await full.auth(api().post('/api/readings')).send({ date, slot, value: 110 }).expect(201);
    }
    await patient.auth(api().post('/api/readings')).send({ date, slot: 'after_lunch', value: 110 }).expect(201);

    const reminded = await runDailyReminders(date);
    expect(reminded).toEqual([{ userId: patient.user.id, readingsCount: 1 }]);
  });
});
