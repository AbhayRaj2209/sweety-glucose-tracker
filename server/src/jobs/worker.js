/**
 * BullMQ worker: schedules and processes the daily reminder job.
 * Run with `npm run worker` (requires REDIS_URL).
 */
import { Queue, Worker } from 'bullmq';
import { todayIn } from '@sweety/shared';
import { config } from '../config/env.js';
import { pool } from '../db/pool.js';
import { logger } from '../lib/logger.js';
import { closeRedis, getRedis } from '../lib/redis.js';
import { DAILY_REMINDER_JOB, REMINDERS_QUEUE, runDailyReminders } from './reminders.job.js';

const connection = getRedis();
if (!connection) {
  logger.error('REDIS_URL is required to run the worker.');
  process.exit(1);
}

const queue = new Queue(REMINDERS_QUEUE, { connection });

// Upserting the scheduler keeps a single repeatable job even across restarts.
await queue.upsertJobScheduler(
  DAILY_REMINDER_JOB,
  { pattern: config.REMINDER_CRON, tz: config.APP_TIMEZONE },
  { name: DAILY_REMINDER_JOB, opts: { removeOnComplete: 50, removeOnFail: 100 } },
);

const worker = new Worker(
  REMINDERS_QUEUE,
  async (job) => {
    const date = job.data?.date ?? todayIn(config.APP_TIMEZONE);
    const reminded = await runDailyReminders(date);
    for (const { userId, readingsCount } of reminded) {
      logger.info({ userId, readingsCount, date }, 'Reminder logged: fewer than 4 readings today');
    }
    return { date, reminded: reminded.length };
  },
  { connection },
);

worker.on('completed', (job, result) => logger.info({ jobId: job.id, ...result }, 'Reminder job completed'));
worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err: err.message }, 'Reminder job failed'));

logger.info(`Reminder worker started (cron "${config.REMINDER_CRON}" in ${config.APP_TIMEZONE})`);

async function shutdown() {
  await worker.close();
  await queue.close();
  await Promise.allSettled([pool.end(), closeRedis()]);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
