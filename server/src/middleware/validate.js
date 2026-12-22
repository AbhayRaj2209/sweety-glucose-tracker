import { badRequest } from '../lib/errors.js';

/**
 * Validates req.body / req.query / req.params against zod schemas and stores the parsed
 * result on req.valid (Express 5 makes req.query read-only, so we don't overwrite it).
 */
export const validate = (schemas) => (req, _res, next) => {
  // Merge rather than replace so validators can be chained on one route.
  req.valid ??= {};
  const fields = {};

  for (const [part, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[part] ?? {});
    if (result.success) {
      req.valid[part] = result.data;
    } else {
      for (const issue of result.error.issues) {
        const field = issue.path.join('.') || part;
        fields[field] ??= issue.message;
      }
    }
  }

  const messages = Object.values(fields);
  if (messages.length) return next(badRequest(messages[0], fields));
  next();
};
