import { describe, expect, it } from 'vitest';
import { MESSAGES, validateGlucoseValue, validateReading, validateRegistration } from '../src/index.js';

const TODAY = '2026-10-15';

describe('validateGlucoseValue', () => {
  it.each([undefined, null, '', '   '])('requires a value (%j)', (v) => {
    expect(validateGlucoseValue(v)).toBe(MESSAGES.VALUE_REQUIRED);
  });

  it.each([39, 601, '0', '-5', 'abc'])('rejects out-of-range or non-numeric %j', (v) => {
    expect(validateGlucoseValue(v)).toBe(MESSAGES.VALUE_RANGE);
  });

  it('rejects decimals', () => {
    expect(validateGlucoseValue('120.5')).toBe(MESSAGES.VALUE_WHOLE);
  });

  it.each([40, 600, '110', ' 95 '])('accepts %j', (v) => {
    expect(validateGlucoseValue(v)).toBeNull();
  });
});

describe('validateReading', () => {
  const valid = { date: TODAY, slot: 'after_lunch', value: 140 };

  it('passes for a valid reading', () => {
    expect(validateReading(valid, { today: TODAY })).toEqual({ valid: true, errors: {} });
  });

  it('rejects future dates', () => {
    const { errors } = validateReading({ ...valid, date: '2026-10-16' }, { today: TODAY });
    expect(errors.date).toBe(MESSAGES.DATE_FUTURE);
  });

  it('rejects impossible calendar dates', () => {
    const { errors } = validateReading({ ...valid, date: '2026-02-30' }, { today: TODAY });
    expect(errors.date).toBe(MESSAGES.DATE_INVALID);
  });

  it('rejects unknown slots and reports every failing field', () => {
    const { valid: ok, errors } = validateReading({ date: '', slot: 'snack', value: '' });
    expect(ok).toBe(false);
    expect(errors).toEqual({
      date: MESSAGES.DATE_REQUIRED,
      slot: MESSAGES.SLOT_INVALID,
      value: MESSAGES.VALUE_REQUIRED,
    });
  });
});

describe('validateRegistration', () => {
  it('flags name, email and short passwords', () => {
    const { errors } = validateRegistration({ name: ' ', email: 'nope', password: 'short' });
    expect(Object.keys(errors)).toEqual(['name', 'email', 'password']);
  });
});
