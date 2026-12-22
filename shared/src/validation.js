import {
  GLUCOSE_MAX,
  GLUCOSE_MIN,
  PASSWORD_MIN_LENGTH,
  SLOT_VALUES,
} from './constants.js';
import { isValidIsoDate } from './dates.js';
import { MESSAGES } from './messages.js';

const isBlank = (v) => v === undefined || v === null || String(v).trim() === '';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns an error message for a glucose value, or null when valid. Accepts numbers or strings. */
export function validateGlucoseValue(raw) {
  if (isBlank(raw)) return MESSAGES.VALUE_REQUIRED;
  const str = String(raw).trim();
  if (!/^-?\d+(\.\d+)?$/.test(str)) return MESSAGES.VALUE_RANGE;
  const num = Number(str);
  if (!Number.isInteger(num)) return MESSAGES.VALUE_WHOLE;
  if (num < GLUCOSE_MIN || num > GLUCOSE_MAX) return MESSAGES.VALUE_RANGE;
  return null;
}

export function validateReadingDate(raw, today) {
  if (isBlank(raw)) return MESSAGES.DATE_REQUIRED;
  if (!isValidIsoDate(raw)) return MESSAGES.DATE_INVALID;
  // ISO dates compare correctly as strings.
  if (today && raw > today) return MESSAGES.DATE_FUTURE;
  return null;
}

export function validateSlot(raw) {
  if (isBlank(raw)) return MESSAGES.SLOT_REQUIRED;
  if (!SLOT_VALUES.includes(raw)) return MESSAGES.SLOT_INVALID;
  return null;
}

const collect = (checks) => {
  const errors = Object.fromEntries(Object.entries(checks).filter(([, msg]) => msg));
  return { valid: Object.keys(errors).length === 0, errors };
};

/**
 * Field-level validation for a reading. `today` (YYYY-MM-DD) is required to check future dates.
 * Rules that need the database (duplicate slot, 4 per day) are enforced by the API.
 */
export function validateReading({ date, slot, value }, { today } = {}) {
  return collect({
    date: validateReadingDate(date, today),
    slot: validateSlot(slot),
    value: validateGlucoseValue(value),
  });
}

export const validateEmail = (raw) => (EMAIL.test(String(raw ?? '').trim()) ? null : MESSAGES.EMAIL_INVALID);

export function validateRegistration({ name, email, password }) {
  return collect({
    name: isBlank(name) ? MESSAGES.NAME_REQUIRED : null,
    email: validateEmail(email),
    password: String(password ?? '').length < PASSWORD_MIN_LENGTH ? MESSAGES.PASSWORD_SHORT : null,
  });
}

export function validateLogin({ email, password }) {
  return collect({
    email: validateEmail(email),
    password: isBlank(password) ? 'Please enter your password.' : null,
  });
}
