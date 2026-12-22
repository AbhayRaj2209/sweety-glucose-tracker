import { createApp } from './app.js';
import { config } from './config/env.js';
import { pool } from './db/pool.js';
import { logger } from './lib/logger.js';
import { closeRedis, getRedis } from './lib/redis.js';

const app = createApp();
getRedis(); // connect early so the report cache is warm on the first request

const server = app.listen(config.PORT, () => {
  logger.info(`Sweety API listening on http://localhost:${config.PORT}`);
  if (!config.REDIS_URL) logger.info('REDIS_URL not set: report caching disabled');
});

async function shutdown(signal) {
  logger.info(`${signal} received, shutting down`);
  server.close(async () => {
    await Promise.allSettled([pool.end(), closeRedis()]);
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
