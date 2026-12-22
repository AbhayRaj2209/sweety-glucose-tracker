/** One-off run of the reminder job without Redis: `npm run job:reminders [-- YYYY-MM-DD]`. */
import { isValidIsoDate, todayIn } from '@sweety/shared';
import { config } from '../config/env.js';
import { pool } from '../db/pool.js';
import { runDailyReminders } from './reminders.job.js';

const arg = process.argv[2];
const date = isValidIsoDate(arg) ? arg : todayIn(config.APP_TIMEZONE);

try {
  const reminded = await runDailyReminders(date);
  console.log(`Logged ${reminded.length} reminder(s) for ${date}.`);
} finally {
  await pool.end();
}
