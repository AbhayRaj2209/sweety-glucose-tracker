import { config } from '../../config/env.js';
import * as authService from './auth.service.js';

export const REFRESH_COOKIE = 'sweety_rt';

// The refresh token lives in an httpOnly cookie scoped to /api/auth, so page scripts
// can't read it and it is only sent to the auth endpoints.
const cookieOptions = {
  httpOnly: true,
  secure: config.cookieSecure,
  sameSite: 'strict',
  path: '/api/auth',
};

function sendSession(res, status, { user, accessToken, refreshToken, refreshExpiresAt }) {
  res.cookie(REFRESH_COOKIE, refreshToken, { ...cookieOptions, expires: refreshExpiresAt });
  res.status(status).json({ user, accessToken });
}

export async function register(req, res) {
  sendSession(res, 201, await authService.register(req.valid.body, req.get('user-agent')));
}

export async function login(req, res) {
  sendSession(res, 200, await authService.login(req.valid.body, req.get('user-agent')));
}

export async function refresh(req, res) {
  try {
    sendSession(res, 200, await authService.refresh(req.cookies[REFRESH_COOKIE], req.get('user-agent')));
  } catch (err) {
    res.clearCookie(REFRESH_COOKIE, cookieOptions);
    throw err;
  }
}

export async function logout(req, res) {
  await authService.logout(req.cookies[REFRESH_COOKIE]);
  res.clearCookie(REFRESH_COOKIE, cookieOptions);
  res.status(204).end();
}

export async function me(req, res) {
  res.json({ user: await authService.getCurrentUser(req.user.id) });
}
