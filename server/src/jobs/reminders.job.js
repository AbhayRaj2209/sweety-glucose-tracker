import { MAX_READINGS_PER_DAY, ROLES } from '@sweety/shared';
import { query } from '../db/pool.js';

export const REMINDERS_QUEUE = 'reminders';
export const DAILY_REMINDER_JOB = 'daily-reminder';

/**
 * Logs a reminder for every patient with fewer than 4 readings on `date`.
 * Idempotent per user/day: re-running updates the existing log row.
 */
export async function runDailyReminders(date) {
  const { rows } = await query(
    `INSERT INTO reminder_logs (user_id, log_date, readings_count, message)
     SELECT u.id, $1::date, COUNT(r.id),
            format('You have logged %s of %s readings today.', COUNT(r.id), $2::int)
       FROM users u
       LEFT JOIN readings r ON r.user_id = u.id AND r.reading_date = $1::date
      WHERE u.role = $3
      GROUP BY u.id
     HAVING COUNT(r.id) < $2::int
     ON CONFLICT (user_id, log_date)
     DO UPDATE SET readings_count = EXCLUDED.readings_count, message = EXCLUDED.message, created_at = now()
     RETURNING user_id AS "userId", readings_count AS "readingsCount"`,
    [date, MAX_READINGS_PER_DAY, ROLES.PATIENT],
  );
  return rows;
}
