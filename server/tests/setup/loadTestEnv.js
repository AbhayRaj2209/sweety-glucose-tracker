import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Points the app at TEST_DATABASE_URL and fills safe defaults for test-only settings. */
export function loadTestEnv() {
  const envFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../.env');
  if (existsSync(envFile)) process.loadEnvFile(envFile);

  if (!process.env.TEST_DATABASE_URL) {
    throw new Error('TEST_DATABASE_URL must be set to run the API tests (see server/.env.example).');
  }

  Object.assign(process.env, {
    NODE_ENV: 'test',
    DATABASE_URL: process.env.TEST_DATABASE_URL,
    JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'test-secret-that-is-long-enough',
    BCRYPT_ROUNDS: '4',
    REDIS_URL: '',
    APP_TIMEZONE: 'Asia/Kolkata',
  });
}
