import { z } from 'zod';
import { isValidTimeZone } from '@sweety/shared';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  LOG_LEVEL: z.string().default('info'),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(7),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),
  // Defaults to true in production; set to 'false' only when serving over plain HTTP.
  COOKIE_SECURE: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.enum(['true', 'false']).optional().transform((v) => (v === undefined ? undefined : v === 'true')),
  ),

  APP_TIMEZONE: z.string().refine(isValidTimeZone, 'APP_TIMEZONE must be an IANA zone').default('Asia/Kolkata'),

  REDIS_URL: z.string().optional().transform((v) => v || undefined),
  REPORT_CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(300),
  REMINDER_CRON: z.string().default('0 20 * * *'),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  console.error(`Invalid environment configuration:\n${details}`);
  process.exit(1);
}

const env = parsed.data;

export const config = Object.freeze({
  ...env,
  isProd: env.NODE_ENV === 'production',
  isTest: env.NODE_ENV === 'test',
  cookieSecure: env.COOKIE_SECURE ?? env.NODE_ENV === 'production',
  clientOrigins: env.CLIENT_ORIGIN.split(',').map((o) => o.trim()),
});
