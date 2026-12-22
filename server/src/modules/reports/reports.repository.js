import { query } from '../../db/pool.js';

/** Count, min, max and average (1 decimal) over an inclusive date range. */
export async function getStats(userId, { from, to }) {
  const { rows } = await query(
    `SELECT COUNT(*)::int                          AS count,
            MIN(value_mgdl)::int                   AS min,
            MAX(value_mgdl)::int                   AS max,
            ROUND(AVG(value_mgdl), 1)::float8      AS avg
       FROM readings
      WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
    [userId, from, to],
  );
  return rows[0];
}
