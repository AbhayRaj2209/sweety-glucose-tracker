import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { MESSAGES } from '@sweety/shared';
import { pool } from '../src/db/pool.js';
import { api, registerUser, resetDb } from './helpers.js';

const refreshCookie = (res) => res.headers['set-cookie']?.find((c) => c.startsWith('sweety_rt='));

beforeEach(resetDb);
afterAll(() => pool.end());

describe('POST /api/auth/register', () => {
  it('creates a patient and stores only a bcrypt hash of the password', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'Asha@Example.com', password: 'password123' })
      .expect(201);

    expect(res.body.user).toMatchObject({ name: 'Asha', email: 'asha@example.com', role: 'patient' });
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(refreshCookie(res)).toMatch(/HttpOnly/i);

    const { rows } = await pool.query('SELECT password_hash FROM users WHERE email = $1', ['asha@example.com']);
    expect(rows[0].password_hash).not.toContain('password123');
    expect(rows[0].password_hash).toMatch(/^\$2[aby]\$/);
  });

  it('rejects a duplicate email regardless of case', async () => {
    await registerUser({ email: 'same@example.com' });
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'SAME@example.com', password: 'password123' })
      .expect(409);
    expect(res.body.error.message).toBe(MESSAGES.EMAIL_TAKEN);
  });

  it('returns field errors for invalid input', async () => {
    const res = await api().post('/api/auth/register').send({ email: 'bad', password: '123' }).expect(400);
    expect(res.body.error.fields).toMatchObject({
      name: MESSAGES.NAME_REQUIRED,
      email: MESSAGES.EMAIL_INVALID,
      password: MESSAGES.PASSWORD_SHORT,
    });
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with the right password and rejects the wrong one', async () => {
    await registerUser({ email: 'login@example.com', password: 'correct-horse' });

    await api().post('/api/auth/login').send({ email: 'login@example.com', password: 'correct-horse' }).expect(200);

    const res = await api().post('/api/auth/login').send({ email: 'login@example.com', password: 'nope-nope' }).expect(401);
    expect(res.body.error.message).toBe(MESSAGES.INVALID_CREDENTIALS);
  });

  it('gives the same error for unknown emails', async () => {
    const res = await api().post('/api/auth/login').send({ email: 'ghost@example.com', password: 'whatever1' }).expect(401);
    expect(res.body.error.message).toBe(MESSAGES.INVALID_CREDENTIALS);
  });
});

describe('session handling', () => {
  it('protects /me with the access token', async () => {
    await api().get('/api/auth/me').expect(401);
    const { auth, user } = await registerUser();
    const res = await auth(api().get('/api/auth/me')).expect(200);
    expect(res.body.user.id).toBe(user.id);
  });

  it('rotates refresh tokens and revokes all sessions when an old one is reused', async () => {
    const { cookie } = await registerUser();

    const first = await api().post('/api/auth/refresh').set('Cookie', cookie).expect(200);
    const rotated = refreshCookie(first);
    expect(rotated).toBeDefined();

    // Replaying the original (now revoked) token is treated as theft...
    await api().post('/api/auth/refresh').set('Cookie', cookie).expect(401);
    // ...which also kills the token issued by the rotation.
    await api().post('/api/auth/refresh').set('Cookie', rotated).expect(401);
  });

  it('revokes the refresh token on logout', async () => {
    const { cookie } = await registerUser();
    await api().post('/api/auth/logout').set('Cookie', cookie).expect(204);
    await api().post('/api/auth/refresh').set('Cookie', cookie).expect(401);
  });
});
