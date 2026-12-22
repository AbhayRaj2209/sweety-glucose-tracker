import { AppError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

export function notFoundHandler(req, _res, next) {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} not found.`, { code: 'NOT_FOUND' }));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Malformed JSON body.', code: 'BAD_JSON' } });
  }

  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: { message: err.message, code: err.code, ...(err.fields && { fields: err.fields }) },
    });
  }

  logger.error({ err, path: req.originalUrl }, 'Unhandled error');
  res.status(500).json({ error: { message: 'Something went wrong. Please try again.', code: 'INTERNAL' } });
}
