/**
 * Creates a demo patient (with ~2.5 months of readings) and a demo doctor who has
 * been given access to that patient. Safe to run repeatedly: demo users are recreated.
 */
import { ROLES, SLOT_VALUES, todayIn, toIsoDate } from '@sweety/shared';
import { config } from '../config/env.js';
import { hashPassword } from '../lib/password.js';
import { pool, withTransaction } from './pool.js';

const DEMO_PATIENT = { name: 'Asha Verma', email: 'demo@sweety.app', password: 'Demo@1234' };
const DEMO_DOCTOR = { name: 'Dr. Rohan Mehta', email: 'doctor@sweety.app', password: 'Doctor@1234' };

// Typical-looking ranges per slot so the charts read naturally.
const SLOT_PROFILE = {
  morning_fasting: [85, 135],
  after_breakfast: [120, 210],
  after_lunch: [125, 220],
  after_dinner: [115, 200],
};

// Small deterministic PRNG so every seed run produces the same data.
function createRandom(seed = 42) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function buildReadings(today, days) {
  const random = createRandom();
  const [y, m, d] = today.split('-').map(Number);
  const rows = [];

  for (let offset = days; offset >= 0; offset--) {
    const day = new Date(Date.UTC(y, m - 1, d - offset));
    const date = toIsoDate(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate());

    for (const slot of SLOT_VALUES) {
      // Skip ~15% of readings so some days are incomplete; leave today's later slots empty.
      if (random() < 0.15 || (offset === 0 && slot !== 'morning_fasting' && slot !== 'after_breakfast')) continue;
      const [lo, hi] = SLOT_PROFILE[slot];
      const spike = random() < 0.05 ? 90 : 0;
      rows.push({ date, slot, value: Math.round(lo + random() * (hi - lo)) + spike });
    }
  }
  return rows;
}

async function upsertUser(client, { name, email, password }, role) {
  await client.query('DELETE FROM users WHERE lower(email) = lower($1)', [email]);
  const { rows } = await client.query(
    'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
    [name, email, await hashPassword(password), role],
  );
  return rows[0].id;
}

async function seed() {
  const today = todayIn(config.APP_TIMEZONE);
  const readings = buildReadings(today, 75);

  await withTransaction(async (client) => {
    const patientId = await upsertUser(client, DEMO_PATIENT, ROLES.PATIENT);
    const doctorId = await upsertUser(client, DEMO_DOCTOR, ROLES.DOCTOR);

    await client.query(
      `INSERT INTO readings (user_id, reading_date, slot, value_mgdl)
       SELECT $1, r.date, r.slot::reading_slot, r.value
         FROM jsonb_to_recordset($2::jsonb) AS r(date date, slot text, value int)`,
      [patientId, JSON.stringify(readings)],
    );
    await client.query('INSERT INTO doctor_patients (doctor_id, patient_id) VALUES ($1, $2)', [
      doctorId,
      patientId,
    ]);
  });

  return { readings: readings.length };
}

try {
  const { readings } = await seed();
  console.log(`Seeded ${readings} readings.`);
  console.log(`  Patient: ${DEMO_PATIENT.email} / ${DEMO_PATIENT.password}`);
  console.log(`  Doctor:  ${DEMO_DOCTOR.email} / ${DEMO_DOCTOR.password}`);
} catch (err) {
  console.error('Seeding failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
