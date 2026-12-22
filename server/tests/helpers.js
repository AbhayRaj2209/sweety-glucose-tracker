import request from 'supertest';
import { createApp } from '../src/app.js';
import { pool } from '../src/db/pool.js';

export const app = createApp();
export const api = () => request(app);

export async function resetDb() {
  await pool.query('TRUNCATE users, refresh_tokens, readings, doctor_patients, reminder_logs RESTART IDENTITY CASCADE');
}

let counter = 0;

/** Registers a user and returns { user, token, cookie, auth } where auth() sets the bearer header. */
export async function registerUser(overrides = {}) {
  counter += 1;
  const body = {
    name: `User ${counter}`,
    email: `user${counter}@example.com`,
    password: 'password123',
    ...overrides,
  };
  const res = await api().post('/api/auth/register').send(body).expect(201);
  const token = res.body.accessToken;
  return {
    user: res.body.user,
    token,
    cookie: res.headers['set-cookie'],
    password: body.password,
    auth: (req) => req.set('Authorization', `Bearer ${token}`).set('X-Timezone', 'Asia/Kolkata'),
  };
}

/** Date `n` days before today in Asia/Kolkata, as YYYY-MM-DD. */
export function daysAgo(n) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}
