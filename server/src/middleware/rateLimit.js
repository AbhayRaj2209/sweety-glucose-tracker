import { rateLimit } from 'express-rate-limit';
import { config } from '../config/env.js';

const limitHandler = (_req, res) =>
  res.status(429).json({
    error: { message: 'Too many attempts. Please wait a few minutes and try again.', code: 'RATE_LIMITED' },
  });

/** Brute-force protection for credential endpoints. Disabled under test. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => config.isTest,
  handler: limitHandler,
});
