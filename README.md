# Sweety – Blood Glucose Tracker

A small full-stack app where a diabetes patient records up to **4 blood glucose readings a day** and views **daily, month-to-date and monthly reports**.

**Stack:** Node.js + Express 5 · PostgreSQL · React 18 + Vite · TanStack Query · Recharts · Vitest + Supertest + React Testing Library

![Dashboard](docs/screenshots/02-dashboard.png)

---

## Features

**Required**
- Sign up / log in with name, email and password. Passwords are hashed with **bcrypt**; plain text is never stored.
- Each patient only ever sees their own readings (every query is scoped by `user_id`).
- Add, view, edit and delete readings (date, time slot, value in mg/dl).
- All validation rules from the brief, enforced on **both** the client and the API with the **same messages** (they come from one shared package):

  | Rule | Message |
  |---|---|
  | Value is required | Please enter a glucose value. |
  | Whole number between 40 and 600 | Value must be between 40 and 600 mg/dl. |
  | One reading per slot per day | You already have an After lunch reading for this date. |
  | Max 4 readings per day | You can add only 4 readings per day. |
  | Date not in the future | Date cannot be in the future. |

- Reports with highest, lowest, average (1 decimal) and count, plus a friendly empty state:
  - **Daily** – the selected date (also lists each reading with its slot)
  - **Month to date** – 1st of the month → selected date
  - **Monthly** – the whole previous month

**Bonus (all seven done)**
- ✅ **Pagination** – `GET /api/readings?page=1&limit=20` (also filters by `from`, `to`, `slot`).
- ✅ **Charts** – Recharts line chart of the month, one line per slot, with the 70–180 target band.
- ✅ **Docker** – `docker-compose.yml` starts PostgreSQL, Redis, the API, the worker and the client.
- ✅ **Frontend tests** – React Testing Library tests for the reading form.
- ✅ **Redis cache** – report results are cached and invalidated whenever a reading changes (tested with an in-memory Redis).
- ✅ **BullMQ job** – a daily job logs a reminder for patients with fewer than 4 readings that day.
- ✅ **Doctor role** – a patient shares access with a doctor; the doctor sees read-only reports and history.

**Extras**
- Access token (15 min, in memory) + **rotating refresh token** in an httpOnly, SameSite=Strict cookie. Refresh tokens are stored hashed, revoked on logout, and **reuse of an old token revokes every session** of that user.
- Rate limiting on login/register, Helmet security headers, validated env config, structured logging (pino), graceful shutdown.
- Responsive UI (table rows turn into cards on phones; the add/edit dialog becomes a bottom sheet).

---

## Project structure

```
sweety/
├── shared/                 # @sweety/shared – used by BOTH the API and the client
│   └── src/                # slots, limits, error messages, validators, date helpers
├── server/                 # @sweety/server – Express API
│   ├── src/
│   │   ├── config/         # env validation (zod)
│   │   ├── db/             # pg pool, migration runner, migrations/*.sql, seed
│   │   ├── lib/            # errors, tokens, password, redis, cache, logger, schemas
│   │   ├── middleware/     # auth, validate, clientToday, rate limit, error handler
│   │   ├── modules/        # feature modules: routes → controller → service → repository
│   │   │   ├── auth/  users/  readings/  reports/  care/
│   │   ├── jobs/           # BullMQ worker + reminder job
│   │   ├── app.js          # express app factory (used by tests)
│   │   └── server.js       # HTTP entry point
│   └── tests/              # API integration tests (real PostgreSQL)
├── client/                 # @sweety/client – React app
│   └── src/
│       ├── api/            # axios instance (token refresh) + endpoint functions
│       ├── components/     # UI primitives (Button, Field, Modal, Card, …)
│       ├── features/       # auth, dashboard, readings, reports, care
│       ├── hooks/          # useForm
│       ├── layouts/  routes/  lib/  styles/
├── docker-compose.yml
└── docs/screenshots/
```

---

## Getting started (local)

### Prerequisites
- Node.js **20+** (developed on 22)
- PostgreSQL **14+**
- Redis (optional – only for the cache and the background worker)

### 1. Install
```bash
git clone <repo-url> sweety && cd sweety
npm install            # installs all three workspaces
```

### 2. Set up the database
Create a role and two databases (one for the app, one for tests):
```sql
CREATE ROLE sweety WITH LOGIN PASSWORD 'sweety';
CREATE DATABASE sweety OWNER sweety;
CREATE DATABASE sweety_test OWNER sweety;
```
> Or just run `docker compose up -d db redis` – the container creates both databases.

Copy the env file and adjust if needed:
```bash
cp server/.env.example server/.env
```
Run migrations and seed demo data:
```bash
npm run db:migrate
npm run db:seed
```

### 3. Run
```bash
npm run dev            # API on :4000 and web on :5173 together
# or separately:
npm run dev:server
npm run dev:client
```
Open **http://localhost:5173**.

| Demo account | Email | Password |
|---|---|---|
| Patient (≈250 readings over 2½ months) | `demo@sweety.app` | `Demo@1234` |
| Doctor (has access to the demo patient) | `doctor@sweety.app` | `Doctor@1234` |

### 4. Background worker (optional, needs Redis)
Set `REDIS_URL=redis://localhost:6379` in `server/.env`, then:
```bash
npm run worker -w server            # schedules the daily job (REMINDER_CRON, default 20:00)
npm run job:reminders -w server     # or run the job once right now, no Redis needed
```

### 5. Tests
```bash
npm test                 # everything
npm test -w shared       # validators + date-range logic (25 tests)
npm test -w server       # API integration tests incl. Redis cache, against TEST_DATABASE_URL (32 tests)
npm test -w client       # React Testing Library – reading form (8 tests)
```
The API tests **drop and recreate the schema** in `TEST_DATABASE_URL`, so point it at a throwaway database.

---

## Running with Docker
```bash
docker compose up --build
docker compose exec server node src/db/seed.js     # demo data
```
App: **http://localhost:8080** (nginx serves the client and proxies `/api` to the API). Migrations run automatically when the API container starts.

---

## Environment variables

Only `DATABASE_URL`, `TEST_DATABASE_URL` and `JWT_ACCESS_SECRET` are required – see [`server/.env.example`](server/.env.example). Everything else below has a default. The client needs no `.env`.

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | – | PostgreSQL connection string |
| `TEST_DATABASE_URL` | – | Database used (and wiped) by the API tests |
| `JWT_ACCESS_SECRET` | – | Signs access tokens (≥16 chars) |
| `JWT_ACCESS_EXPIRES_IN` | `15m` | Access token lifetime |
| `REFRESH_TOKEN_TTL_DAYS` | `7` | Refresh token lifetime |
| `BCRYPT_ROUNDS` | `10` | bcrypt cost |
| `COOKIE_SECURE` | `true` in production | Secure flag on the refresh cookie |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS origin(s), comma separated |
| `APP_TIMEZONE` | `Asia/Kolkata` | Fallback zone for "today" |
| `REDIS_URL` | empty | Enables report cache + worker |
| `REPORT_CACHE_TTL_SECONDS` | `300` | Cache lifetime |
| `REMINDER_CRON` | `0 20 * * *` | When the reminder job runs |
| `PORT`, `NODE_ENV`, `LOG_LEVEL` | `4000`, `development`, `info` | Usual |

---

## Database design

```
users ─────────┬──< readings            (user_id, reading_date, slot) UNIQUE
  id           │      value_mgdl SMALLINT CHECK 40..600
  name         │      slot  ENUM reading_slot (ordered through the day)
  email  (unique on lower(email))
  password_hash├──< refresh_tokens      token_hash (SHA-256), expires_at, revoked_at
  role ENUM    ├──< reminder_logs       (user_id, log_date) UNIQUE
               └──< doctor_patients >── users   PK (doctor_id, patient_id)
```

- **Integrity lives in the database too.** `UNIQUE (user_id, reading_date, slot)` with only four slots also makes "max 4 per day" impossible to break, even with concurrent requests. The API checks first only to return the friendly message, and maps a unique-violation race back to the same message.
- `reading_date` is a `DATE` (calendar day, no time zone drift); `pg` is configured to return it as a plain `YYYY-MM-DD` string.
- The `reading_slot` enum is declared in the order of the day, so `ORDER BY slot` sorts readings naturally.
- Report stats are one aggregate query per period (`COUNT/MIN/MAX/ROUND(AVG,1)`), served by the unique index.
- Migrations are plain SQL files applied in order by a tiny runner (`schema_migrations` table).

---

## API

All responses are JSON. Errors look like `{ "error": { "message", "code", "fields"? } }`. Send `Authorization: Bearer <accessToken>`; the client also sends `X-Timezone` so "today" means the user's today.

| Method | Path | Who | Description |
|---|---|---|---|
| POST | `/api/auth/register` | public | `{ name, email, password, role? }` → `{ user, accessToken }` + refresh cookie |
| POST | `/api/auth/login` | public | `{ email, password }` |
| POST | `/api/auth/refresh` | cookie | rotates the refresh token, returns a new access token |
| POST | `/api/auth/logout` | cookie | revokes the refresh token |
| GET | `/api/auth/me` | any | current user |
| GET | `/api/readings?page&limit&from&to&slot` | patient | paginated list, newest first |
| POST | `/api/readings` | patient | `{ date, slot, value }` |
| GET/PUT/DELETE | `/api/readings/:id` | patient | own readings only (404 otherwise) |
| GET | `/api/reports?date=YYYY-MM-DD` | patient | `{ daily, monthToDate, monthly }` |
| GET | `/api/reports/trend?month=YYYY-MM` | patient | readings for the chart |
| GET/POST | `/api/care-team` | patient | list / share with a doctor by email |
| DELETE | `/api/care-team/:doctorId` | patient | revoke access |
| GET | `/api/patients` | doctor | assigned patients with 30-day summary |
| GET | `/api/patients/:id` · `/reports` · `/reports/trend` · `/readings` | doctor | read-only, only for assigned patients |
| GET | `/api/health` | public | liveness + DB check |

Slots: `morning_fasting`, `after_breakfast`, `after_lunch`, `after_dinner`.

---

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Validation](docs/screenshots/03-form-validation.png) |
| ![Duplicate slot](docs/screenshots/04-form-duplicate-slot.png) | ![Readings](docs/screenshots/05-readings.png) |
| ![Reports](docs/screenshots/06-reports.png) | ![Empty reports](docs/screenshots/07-reports-empty.png) |
| ![Care team](docs/screenshots/08-care-team.png) | ![Doctor – patients](docs/screenshots/09-doctor-patients.png) |
| ![Doctor – patient detail](docs/screenshots/10-doctor-patient-detail.png) | ![Mobile](docs/screenshots/11-mobile-dashboard.png) |

---

## Notes

### Assumptions
- **"Today" is the user's today.** The browser sends its IANA time zone (`X-Timezone`); the future-date rule and default report date use it. If it is missing the API falls back to `APP_TIMEZONE` (Asia/Kolkata).
- **Whole number:** decimals such as `120.5` get "Value must be a whole number."; anything non-numeric or outside 40–600 gets the range message from the brief.
- **Rule order:** if a day already has 4 readings, the "only 4 readings per day" message wins over the duplicate-slot message.
- **Editing** a reading re-runs every rule, ignoring the reading being edited (so you can change only the value).
- **Monthly report** = the whole calendar month before the selected date's month (selected 15 Oct → 1–30 Sep), as in the brief's example.
- **Average** is `ROUND(AVG(value), 1)` in PostgreSQL; with no readings min/max/avg are `null` and the UI shows an empty state.
- **Doctor role:** anyone can sign up as a doctor (no verification in this scope). A doctor only sees a patient after **the patient** shares access by the doctor's email – the patient stays in control and can revoke it.
- **Glucose colours** (low < 70, high > 180) are only a visual hint, not medical advice.
- **Reminder job** writes to `reminder_logs` and the log; it does not send emails/push.

### What I'd improve with more time
- Email verification, password reset, and doctor verification.
- Show reminders in the app (and send them by email / push).
- Notes per reading (meal, medication) and CSV/PDF export for doctor visits.
- E2E tests (Playwright) and CI (GitHub Actions running all three test suites against a Postgres service).
- Multiple tabs refreshing at the exact same moment can trip refresh-token reuse detection and log the user out; a short grace window for the previous token would fix it.
- Dark mode and i18n (mg/dl ↔ mmol/L).
- OpenAPI spec for the API.
