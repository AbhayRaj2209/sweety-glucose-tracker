import { query } from '../../db/pool.js';

const COLUMNS = `id, reading_date AS "date", slot, value_mgdl AS "value",
  created_at AS "createdAt", updated_at AS "updatedAt"`;

/** Builds a WHERE clause for a user's readings with optional date range and slot filters. */
function buildFilter(userId, { from, to, slot } = {}) {
  const params = [userId];
  const clauses = ['user_id = $1'];
  const add = (sql, value) => {
    params.push(value);
    clauses.push(sql.replace('?', `$${params.length}`));
  };

  if (from) add('reading_date >= ?', from);
  if (to) add('reading_date <= ?', to);
  if (slot) add('slot = ?', slot);

  return { where: clauses.join(' AND '), params };
}

export async function list(userId, { from, to, slot, limit, offset }) {
  const { where, params } = buildFilter(userId, { from, to, slot });
  const [rows, count] = await Promise.all([
    query(
      `SELECT ${COLUMNS} FROM readings WHERE ${where}
       ORDER BY reading_date DESC, slot ASC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    ),
    query(`SELECT COUNT(*)::int AS total FROM readings WHERE ${where}`, params),
  ]);
  return { items: rows.rows, total: count.rows[0].total };
}

/** All readings in an inclusive date range, oldest first (used by reports and charts). */
export async function listInRange(userId, { from, to }) {
  const { rows } = await query(
    `SELECT ${COLUMNS} FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date ASC, slot ASC`,
    [userId, from, to],
  );
  return rows;
}

export async function findById(userId, id) {
  const { rows } = await query(`SELECT ${COLUMNS} FROM readings WHERE id = $1 AND user_id = $2`, [
    id,
    userId,
  ]);
  return rows[0] ?? null;
}

/** Slots already used on a date, optionally ignoring one reading (when editing it). */
export async function findSlotsForDay(userId, date, excludeId = null) {
  const { rows } = await query(
    `SELECT slot FROM readings
     WHERE user_id = $1 AND reading_date = $2 AND ($3::int IS NULL OR id <> $3)`,
    [userId, date, excludeId],
  );
  return rows.map((r) => r.slot);
}

export async function create(userId, { date, slot, value }) {
  const { rows } = await query(
    `INSERT INTO readings (user_id, reading_date, slot, value_mgdl) VALUES ($1, $2, $3, $4)
     RETURNING ${COLUMNS}`,
    [userId, date, slot, value],
  );
  return rows[0];
}

export async function update(userId, id, { date, slot, value }) {
  const { rows } = await query(
    `UPDATE readings SET reading_date = $3, slot = $4, value_mgdl = $5
     WHERE id = $1 AND user_id = $2
     RETURNING ${COLUMNS}`,
    [id, userId, date, slot, value],
  );
  return rows[0] ?? null;
}

export async function remove(userId, id) {
  const { rowCount } = await query(`DELETE FROM readings WHERE id = $1 AND user_id = $2`, [id, userId]);
  return rowCount === 1;
}
