import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { MESSAGES } from '@sweety/shared';
import { pool } from '../src/db/pool.js';
import { api, daysAgo, registerUser, resetDb } from './helpers.js';

let patient;
const addReading = (body, who = patient) => who.auth(api().post('/api/readings')).send(body);

beforeEach(async () => {
  await resetDb();
  patient = await registerUser();
});
afterAll(() => pool.end());

describe('validation rules', () => {
  const base = () => ({ date: daysAgo(1), slot: 'after_lunch', value: 140 });

  it('requires a value', async () => {
    const res = await addReading({ ...base(), value: '' }).expect(400);
    expect(res.body.error.fields.value).toBe(MESSAGES.VALUE_REQUIRED);
  });

  it.each([39, 601])('rejects %i as out of range', async (value) => {
    const res = await addReading({ ...base(), value }).expect(400);
    expect(res.body.error.message).toBe('Value must be between 40 and 600 mg/dl.');
  });

  it('rejects non-whole numbers', async () => {
    const res = await addReading({ ...base(), value: 120.5 }).expect(400);
    expect(res.body.error.fields.value).toBe(MESSAGES.VALUE_WHOLE);
  });

  it('accepts the boundary values 40 and 600', async () => {
    await addReading({ ...base(), slot: 'morning_fasting', value: 40 }).expect(201);
    await addReading({ ...base(), slot: 'after_dinner', value: 600 }).expect(201);
  });

  it('allows only one reading per slot per day', async () => {
    await addReading(base()).expect(201);
    const res = await addReading({ ...base(), value: 150 }).expect(409);
    expect(res.body.error.message).toBe('You already have an After lunch reading for this date.');
  });

  it('allows at most 4 readings per day', async () => {
    const date = daysAgo(2);
    for (const slot of ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner']) {
      await addReading({ date, slot, value: 120 }).expect(201);
    }
    const res = await addReading({ date, slot: 'after_lunch', value: 120 }).expect(409);
    expect(res.body.error.message).toBe('You can add only 4 readings per day.');
  });

  it('rejects future dates but accepts today', async () => {
    const res = await addReading({ ...base(), date: daysAgo(-1) }).expect(400);
    expect(res.body.error.message).toBe('Date cannot be in the future.');
    await addReading({ ...base(), date: daysAgo(0) }).expect(201);
  });
});

describe('CRUD', () => {
  it('creates, updates, lists and deletes a reading', async () => {
    const created = await addReading({ date: daysAgo(1), slot: 'morning_fasting', value: 98 }).expect(201);
    const { id } = created.body.data;
    expect(created.body.data).toMatchObject({ date: daysAgo(1), slot: 'morning_fasting', value: 98 });

    const updated = await patient
      .auth(api().put(`/api/readings/${id}`))
      .send({ date: daysAgo(1), slot: 'after_breakfast', value: 165 })
      .expect(200);
    expect(updated.body.data).toMatchObject({ slot: 'after_breakfast', value: 165 });

    const list = await patient.auth(api().get('/api/readings')).expect(200);
    expect(list.body.data).toHaveLength(1);

    await patient.auth(api().delete(`/api/readings/${id}`)).expect(204);
    await patient.auth(api().get(`/api/readings/${id}`)).expect(404);
  });

  it('lets a reading be edited in place without tripping the duplicate rule', async () => {
    const { body } = await addReading({ date: daysAgo(1), slot: 'after_lunch', value: 140 }).expect(201);
    await patient
      .auth(api().put(`/api/readings/${body.data.id}`))
      .send({ date: daysAgo(1), slot: 'after_lunch', value: 150 })
      .expect(200);
  });

  it('does not let one patient see or change another patient’s readings', async () => {
    const other = await registerUser();
    const { body } = await addReading({ date: daysAgo(1), slot: 'after_lunch', value: 140 }, other).expect(201);

    const list = await patient.auth(api().get('/api/readings')).expect(200);
    expect(list.body.data).toEqual([]);

    await patient.auth(api().get(`/api/readings/${body.data.id}`)).expect(404);
    await patient.auth(api().put(`/api/readings/${body.data.id}`)).send({ date: daysAgo(1), slot: 'after_lunch', value: 90 }).expect(404);
    await patient.auth(api().delete(`/api/readings/${body.data.id}`)).expect(404);
  });
});

describe('GET /api/readings pagination', () => {
  it('paginates newest first', async () => {
    for (let i = 1; i <= 5; i++) await addReading({ date: daysAgo(i), slot: 'morning_fasting', value: 100 + i });

    const res = await patient.auth(api().get('/api/readings?page=2&limit=2')).expect(200);
    expect(res.body.pagination).toEqual({ page: 2, limit: 2, total: 5, totalPages: 3 });
    expect(res.body.data.map((r) => r.date)).toEqual([daysAgo(3), daysAgo(4)]);
  });

  it('rejects an oversized limit', async () => {
    await patient.auth(api().get('/api/readings?limit=1000')).expect(400);
  });
});
