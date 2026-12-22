import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export function signAccessToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, config.JWT_ACCESS_SECRET, {
    expiresIn: config.JWT_ACCESS_EXPIRES_IN,
  });
}

/** Returns the decoded payload, or throws if the token is invalid or expired. */
export const verifyAccessToken = (token) => jwt.verify(token, config.JWT_ACCESS_SECRET);

/** Opaque, high-entropy refresh token. Only its hash is persisted. */
export const generateRefreshToken = () => crypto.randomBytes(48).toString('base64url');

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
