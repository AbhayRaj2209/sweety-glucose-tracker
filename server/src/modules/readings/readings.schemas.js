import { z } from 'zod';
import { SLOT_VALUES, validateGlucoseValue, validateReadingDate, validateSlot } from '@sweety/shared';
import { fromValidator, isoDate, paginationQuery } from '../../lib/schemas.js';

/**
 * The reading body depends on the requester's "today" (future-date rule),
 * so the schema is built per request.
 */
export const readingBodySchema = (today) =>
  z.object({
    date: fromValidator(validateReadingDate, today).transform(String),
    slot: fromValidator(validateSlot),
    value: fromValidator(validateGlucoseValue).transform(Number),
  });

export const listReadingsQuerySchema = z
  .object({
    ...paginationQuery,
    from: isoDate.optional(),
    to: isoDate.optional(),
    slot: z.enum(SLOT_VALUES).optional(),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: '"from" must be on or before "to".',
    path: ['from'],
  });
