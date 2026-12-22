import { config } from '../config/env.js';
import { logger } from './logger.js';
import { getRedis } from './redis.js';

/*
 * Report cache keyed by a per-user "version". Changing a reading bumps the version,
 * which instantly orphans every cached report for that user (they then expire via TTL)
 * without having to SCAN for keys.
 */

const versionKey = (userId) => `sweety:reports:v:${userId}`;

async function currentVersion(redis, userId) {
  return (await redis.get(versionKey(userId))) ?? '0';
}

/** Returns the cached value for (userId, key) or computes, stores and returns it. */
export async function cachedReport(userId, key, compute) {
  const redis = getRedis();
  if (!redis || redis.status !== 'ready') return compute();

  try {
    const version = await currentVersion(redis, userId);
    const cacheKey = `sweety:reports:${userId}:${version}:${key}`;
    const hit = await redis.get(cacheKey);
    if (hit) return JSON.parse(hit);

    const value = await compute();
    await redis.set(cacheKey, JSON.stringify(value), 'EX', config.REPORT_CACHE_TTL_SECONDS);
    return value;
  } catch (err) {
    logger.warn({ err: err.message }, 'Report cache unavailable, computing directly');
    return compute();
  }
}

export async function invalidateReports(userId) {
  const redis = getRedis();
  if (!redis || redis.status !== 'ready') return;
  try {
    await redis.incr(versionKey(userId));
  } catch (err) {
    logger.warn({ err: err.message }, 'Failed to invalidate report cache');
  }
}
