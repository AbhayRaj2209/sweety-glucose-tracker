import pg from 'pg';
import { config } from '../config/env.js';
import { logger } from '../lib/logger.js';

// Return DATE columns as plain 'YYYY-MM-DD' strings instead of JS Dates,
// so calendar dates never shift with the server's time zone.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

export const pool = new pg.Pool({ connectionString: config.DATABASE_URL, max: 10 });

pool.on('error', (err) => logger.error({ err }, 'Unexpected PostgreSQL client error'));

export const query = (text, params) => pool.query(text, params);

/** Runs `fn(client)` inside a transaction, rolling back on any error. */
export async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export const PG_UNIQUE_VIOLATION = '23505';
