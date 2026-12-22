import { z } from 'zod';
import { isValidIsoDate, PAGINATION } from '@sweety/shared';

/**
 * Wraps a shared validator (returns an error message or null) as a zod schema so the API
 * and the React form produce exactly the same messages.
 */
export const fromValidator = (validator, ...args) =>
  z.any().superRefine((value, ctx) => {
    const message = validator(value, ...args);
    if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
  });

export const isoDate = z.string().refine(isValidIsoDate, 'Please enter a valid date (YYYY-MM-DD).');

export const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format.');

export const idParam = (name = 'id') =>
  z.object({ [name]: z.coerce.number().int().positive({ message: 'Invalid id.' }) });

export const paginationQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(PAGINATION.MAX_LIMIT).default(PAGINATION.DEFAULT_LIMIT),
};

export const paginate = ({ page, limit }, total) => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});
