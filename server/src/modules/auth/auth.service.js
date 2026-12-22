import { MESSAGES } from '@sweety/shared';
import { config } from '../../config/env.js';
import { PG_UNIQUE_VIOLATION } from '../../db/pool.js';
import { conflict, unauthorized } from '../../lib/errors.js';
import { hashPassword, verifyPassword } from '../../lib/password.js';
import { generateRefreshToken, hashToken, signAccessToken } from '../../lib/tokens.js';
import * as users from '../users/users.repository.js';
import * as refreshTokens from './refreshTokens.repository.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// Lazily-built hash compared against when the email is unknown, so response time
// doesn't reveal which emails are registered.
let dummyHash;
const getDummyHash = async () => (dummyHash ??= await hashPassword('not-a-real-password'));

const toPublicUser = ({ passwordHash: _omit, ...user }) => user;

async function issueSession(user, userAgent) {
  const refreshToken = generateRefreshToken();
  const refreshExpiresAt = new Date(Date.now() + config.REFRESH_TOKEN_TTL_DAYS * DAY_MS);
  await refreshTokens.create({
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    expiresAt: refreshExpiresAt,
    userAgent,
  });
  return { user, accessToken: signAccessToken(user), refreshToken, refreshExpiresAt };
}

export async function register({ name, email, password, role }, userAgent) {
  const passwordHash = await hashPassword(password);
  try {
    const user = await users.create({ name, email, passwordHash, role });
    return await issueSession(user, userAgent);
  } catch (err) {
    if (err.code === PG_UNIQUE_VIOLATION) {
      throw conflict(MESSAGES.EMAIL_TAKEN, { email: MESSAGES.EMAIL_TAKEN });
    }
    throw err;
  }
}

export async function login({ email, password }, userAgent) {
  const record = await users.findByEmailWithHash(email);
  const ok = await verifyPassword(password, record?.passwordHash ?? (await getDummyHash()));
  if (!record || !ok) throw unauthorized(MESSAGES.INVALID_CREDENTIALS);
  return issueSession(toPublicUser(record), userAgent);
}

/**
 * Rotates a refresh token: the presented token is revoked and a new one issued.
 * Presenting an already-revoked token signals theft, so every session of that user is revoked.
 */
export async function refresh(presentedToken, userAgent) {
  if (!presentedToken) throw unauthorized();

  const stored = await refreshTokens.findByHash(hashToken(presentedToken));
  if (!stored || stored.expiresAt < new Date()) throw unauthorized();

  const rotated = !stored.revokedAt && (await refreshTokens.revokeIfActive(stored.id));
  if (!rotated) {
    await refreshTokens.revokeAllForUser(stored.userId);
    throw unauthorized('Your session is no longer valid. Please log in again.');
  }

  const user = await users.findById(stored.userId);
  if (!user) throw unauthorized();
  return issueSession(user, userAgent);
}

export async function logout(presentedToken) {
  if (presentedToken) await refreshTokens.revokeByHash(hashToken(presentedToken));
}

export async function getCurrentUser(userId) {
  const user = await users.findById(userId);
  if (!user) throw unauthorized();
  return user;
}
