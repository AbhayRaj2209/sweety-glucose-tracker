import pg from 'pg';
import { loadTestEnv } from './loadTestEnv.js';

/** Rebuilds the test database schema from the migrations once per test run. */
export async function setup() {
  loadTestEnv();
  const { runMigrations } = await import('../../src/db/migrator.js');

  const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL });
  try {
    await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    await runMigrations(pool);
  } finally {
    await pool.end();
  }
}
