import RedisMock from 'ioredis-mock';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

// In-memory Redis stand-in so the cache can be tested without a Redis server.
const redis = new RedisMock();
redis.status = 'ready';
vi.mock('../src/lib/redis.js', () => ({ getRedis: () => redis, closeRedis: async () => {} }));

const { pool } = await import('../src/db/pool.js');
const { api, daysAgo, registerUser, resetDb } = await import('./helpers.js');

let patient;
const summary = () => patient.auth(api().get(`/api/reports?date=${daysAgo(0)}`)).expect(200);

beforeEach(async () => {
  await resetDb();
  await redis.flushall();
  patient = await registerUser();
});
afterAll(() => pool.end());

describe('report cache (Redis)', () => {
  it('serves repeat requests from the cache', async () => {
    await summary();
    const keys = await redis.keys(`sweety:reports:${patient.user.id}:*`);
    expect(keys).toHaveLength(1);

    // Change the database behind the API's back: a cached response won't see it.
    await pool.query('INSERT INTO readings (user_id, reading_date, slot, value_mgdl) VALUES ($1, $2, $3, $4)', [
      patient.user.id,
      daysAgo(0),
      'after_lunch',
      150,
    ]);
    const { body } = await summary();
    expect(body.daily.stats.count).toBe(0);
  });

  it('is cleared when a reading is added, edited or deleted', async () => {
    const add = await patient
      .auth(api().post('/api/readings'))
      .send({ date: daysAgo(0), slot: 'after_lunch', value: 150 })
      .expect(201);
    expect((await summary()).body.daily.stats).toMatchObject({ count: 1, avg: 150 });

    await patient
      .auth(api().put(`/api/readings/${add.body.data.id}`))
      .send({ date: daysAgo(0), slot: 'after_lunch', value: 90 })
      .expect(200);
    expect((await summary()).body.daily.stats).toMatchObject({ count: 1, avg: 90 });

    await patient.auth(api().delete(`/api/readings/${add.body.data.id}`)).expect(204);
    expect((await summary()).body.daily.stats.count).toBe(0);
  });

  it('keeps each patient’s cache separate', async () => {
    const other = await registerUser();
    await other.auth(api().post('/api/readings')).send({ date: daysAgo(0), slot: 'after_lunch', value: 200 }).expect(201);
    await summary();
    expect((await summary()).body.daily.stats.count).toBe(0);
  });
});
