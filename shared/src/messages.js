import { GLUCOSE_MAX, GLUCOSE_MIN, MAX_READINGS_PER_DAY, PASSWORD_MIN_LENGTH } from './constants.js';

export const MESSAGES = Object.freeze({
  VALUE_REQUIRED: 'Please enter a glucose value.',
  VALUE_RANGE: `Value must be between ${GLUCOSE_MIN} and ${GLUCOSE_MAX} mg/dl.`,
  VALUE_WHOLE: 'Value must be a whole number.',
  DATE_REQUIRED: 'Please choose a date.',
  DATE_INVALID: 'Please enter a valid date.',
  DATE_FUTURE: 'Date cannot be in the future.',
  SLOT_REQUIRED: 'Please choose a time slot.',
  SLOT_INVALID: 'Please choose a valid time slot.',
  DAY_FULL: `You can add only ${MAX_READINGS_PER_DAY} readings per day.`,
  slotTaken: (slotLabel) =>
    `You already have ${/^[aeiou]/i.test(slotLabel) ? 'an' : 'a'} ${slotLabel} reading for this date.`,

  NAME_REQUIRED: 'Please enter your name.',
  EMAIL_INVALID: 'Please enter a valid email address.',
  PASSWORD_SHORT: `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
  EMAIL_TAKEN: 'An account with this email already exists.',
  INVALID_CREDENTIALS: 'Incorrect email or password.',
});
