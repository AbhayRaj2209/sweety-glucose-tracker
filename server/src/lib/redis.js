import { Redis } from 'ioredis';
import { config } from '../config/env.js';
import { logger } from './logger.js';

let client = null;

/** Shared Redis connection, or null when REDIS_URL is not configured. */
export function getRedis() {
  if (!config.REDIS_URL) return null;
  if (!client) {
    client = new Redis(config.REDIS_URL, { maxRetriesPerRequest: null });
    client.on('error', (err) => logger.warn({ err: err.message }, 'Redis error'));
  }
  return client;
}

export async function closeRedis() {
  if (client) {
    await client.quit();
    client = null;
  }
}
