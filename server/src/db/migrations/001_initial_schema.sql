-- Users -----------------------------------------------------------------------
CREATE TYPE user_role AS ENUM ('patient', 'doctor');

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          user_role    NOT NULL DEFAULT 'patient',
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Emails are compared case-insensitively.
CREATE UNIQUE INDEX users_email_unique ON users (lower(email));

-- Refresh tokens (only a SHA-256 hash is stored) ------------------------------
CREATE TABLE refresh_tokens (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  token_hash  CHAR(64)    NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ,
  user_agent  VARCHAR(255),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX refresh_tokens_user_idx ON refresh_tokens (user_id);

-- Readings --------------------------------------------------------------------
-- Enum order is the natural order of the day, so ORDER BY slot sorts correctly.
CREATE TYPE reading_slot AS ENUM ('morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner');

CREATE TABLE readings (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  reading_date  DATE         NOT NULL,
  slot          reading_slot NOT NULL,
  value_mgdl    SMALLINT     NOT NULL CHECK (value_mgdl BETWEEN 40 AND 600),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  -- One reading per slot per day. With only four slots this also caps a day at four readings.
  CONSTRAINT readings_one_per_slot UNIQUE (user_id, reading_date, slot)
);

-- The unique constraint's index (user_id, reading_date, slot) also serves
-- every per-user date-range query used by listings and reports.

-- Doctor-patient access -----------------------------------------------------
CREATE TABLE doctor_patients (
  doctor_id   INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  patient_id  INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (doctor_id, patient_id),
  CHECK (doctor_id <> patient_id)
);

CREATE INDEX doctor_patients_patient_idx ON doctor_patients (patient_id);

-- Reminder log written by the background job ----------------------------------
CREATE TABLE reminder_logs (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  log_date        DATE        NOT NULL,
  readings_count  SMALLINT    NOT NULL,
  message         TEXT        NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, log_date)
);

-- Keep updated_at fresh -------------------------------------------------------
CREATE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER readings_updated_at BEFORE UPDATE ON readings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
