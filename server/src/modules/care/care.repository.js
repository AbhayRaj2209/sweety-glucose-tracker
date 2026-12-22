import { query } from '../../db/pool.js';

export async function isAssigned(doctorId, patientId) {
  const { rowCount } = await query(
    `SELECT 1 FROM doctor_patients WHERE doctor_id = $1 AND patient_id = $2`,
    [doctorId, patientId],
  );
  return rowCount === 1;
}

/** Returns true when a new link was created, false if it already existed. */
export async function assign(doctorId, patientId) {
  const { rowCount } = await query(
    `INSERT INTO doctor_patients (doctor_id, patient_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [doctorId, patientId],
  );
  return rowCount === 1;
}

export async function unassign(doctorId, patientId) {
  const { rowCount } = await query(
    `DELETE FROM doctor_patients WHERE doctor_id = $1 AND patient_id = $2`,
    [doctorId, patientId],
  );
  return rowCount === 1;
}

export async function listDoctors(patientId) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, dp.created_at AS "sharedAt"
       FROM doctor_patients dp JOIN users u ON u.id = dp.doctor_id
      WHERE dp.patient_id = $1
      ORDER BY u.name`,
    [patientId],
  );
  return rows;
}

/** Assigned patients with a small activity summary for the last 30 days. */
export async function listPatients(doctorId, since) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email,
            dp.created_at                               AS "sharedAt",
            MAX(r.reading_date)                         AS "lastReadingDate",
            COUNT(r.id) FILTER (WHERE r.reading_date >= $2)::int AS "recentCount",
            ROUND(AVG(r.value_mgdl) FILTER (WHERE r.reading_date >= $2), 1)::float8 AS "recentAvg"
       FROM doctor_patients dp
       JOIN users u ON u.id = dp.patient_id
       LEFT JOIN readings r ON r.user_id = u.id
      WHERE dp.doctor_id = $1
      GROUP BY u.id, dp.created_at
      ORDER BY u.name`,
    [doctorId, since],
  );
  return rows;
}
