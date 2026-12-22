import { query } from '../../db/pool.js';

export async function create({ userId, tokenHash, expiresAt, userAgent }) {
  await query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at, user_agent) VALUES ($1, $2, $3, $4)`,
    [userId, tokenHash, expiresAt, userAgent?.slice(0, 255) ?? null],
  );
}

export async function findByHash(tokenHash) {
  const { rows } = await query(
    `SELECT id, user_id AS "userId", expires_at AS "expiresAt", revoked_at AS "revokedAt"
       FROM refresh_tokens WHERE token_hash = $1`,
    [tokenHash],
  );
  return rows[0] ?? null;
}

/** Atomically revokes a still-active token. Returns false if it was already revoked (reuse). */
export async function revokeIfActive(id) {
  const { rowCount } = await query(
    `UPDATE refresh_tokens SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL`,
    [id],
  );
  return rowCount === 1;
}

export async function revokeByHash(tokenHash) {
  await query(
    `UPDATE refresh_tokens SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL`,
    [tokenHash],
  );
}

export async function revokeAllForUser(userId) {
  await query(`UPDATE refresh_tokens SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL`, [
    userId,
  ]);
}
