export const READING_SLOTS = Object.freeze([
  { value: 'morning_fasting', label: 'Morning (fasting)' },
  { value: 'after_breakfast', label: 'After breakfast' },
  { value: 'after_lunch', label: 'After lunch' },
  { value: 'after_dinner', label: 'After dinner' },
]);

export const SLOT_VALUES = Object.freeze(READING_SLOTS.map((s) => s.value));

export const SLOT_LABELS = Object.freeze(
  Object.fromEntries(READING_SLOTS.map((s) => [s.value, s.label])),
);

export const GLUCOSE_MIN = 40;
export const GLUCOSE_MAX = 600;
export const MAX_READINGS_PER_DAY = 4;

export const ROLES = Object.freeze({ PATIENT: 'patient', DOCTOR: 'doctor' });

/** Rough, non-diagnostic bands used only to colour values in the UI. */
export const GLUCOSE_BANDS = Object.freeze({ LOW_BELOW: 70, HIGH_ABOVE: 180 });

export const PASSWORD_MIN_LENGTH = 8;

export const PAGINATION = Object.freeze({ DEFAULT_LIMIT: 20, MAX_LIMIT: 100 });
