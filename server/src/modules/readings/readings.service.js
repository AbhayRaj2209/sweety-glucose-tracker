import { MAX_READINGS_PER_DAY, MESSAGES, SLOT_LABELS } from '@sweety/shared';
import { PG_UNIQUE_VIOLATION } from '../../db/pool.js';
import { invalidateReports } from '../../lib/cache.js';
import { conflict, notFound } from '../../lib/errors.js';
import { paginate } from '../../lib/schemas.js';
import * as readings from './readings.repository.js';

const NOT_FOUND = 'Reading not found.';

function slotTaken(slot) {
  const message = MESSAGES.slotTaken(SLOT_LABELS[slot]);
  return conflict(message, { slot: message });
}

/**
 * Day-level rules that need the database. The day-limit check runs first so a full day
 * reports "only 4 readings per day" rather than a duplicate-slot message.
 */
async function assertDayHasRoom(userId, { date, slot }, excludeId) {
  const usedSlots = await readings.findSlotsForDay(userId, date, excludeId);
  if (usedSlots.length >= MAX_READINGS_PER_DAY) throw conflict(MESSAGES.DAY_FULL, { date: MESSAGES.DAY_FULL });
  if (usedSlots.includes(slot)) throw slotTaken(slot);
}

/** The unique constraint is the final guard against races between two requests. */
async function withSlotGuard(slot, fn) {
  try {
    return await fn();
  } catch (err) {
    if (err.code === PG_UNIQUE_VIOLATION) throw slotTaken(slot);
    throw err;
  }
}

export async function list(userId, { page, limit, from, to, slot }) {
  const { items, total } = await readings.list(userId, {
    from,
    to,
    slot,
    limit,
    offset: (page - 1) * limit,
  });
  return { data: items, pagination: paginate({ page, limit }, total) };
}

export async function get(userId, id) {
  const reading = await readings.findById(userId, id);
  if (!reading) throw notFound(NOT_FOUND);
  return reading;
}

export async function create(userId, input) {
  await assertDayHasRoom(userId, input);
  const reading = await withSlotGuard(input.slot, () => readings.create(userId, input));
  await invalidateReports(userId);
  return reading;
}

export async function update(userId, id, input) {
  await get(userId, id);
  await assertDayHasRoom(userId, input, id);
  const reading = await withSlotGuard(input.slot, () => readings.update(userId, id, input));
  if (!reading) throw notFound(NOT_FOUND);
  await invalidateReports(userId);
  return reading;
}

export async function remove(userId, id) {
  const removed = await readings.remove(userId, id);
  if (!removed) throw notFound(NOT_FOUND);
  await invalidateReports(userId);
}
