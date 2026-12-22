export class AppError extends Error {
  constructor(status, message, { code, fields } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export const badRequest = (message, fields) =>
  new AppError(400, message, { code: 'VALIDATION_ERROR', fields });
export const unauthorized = (message = 'Please log in to continue.') =>
  new AppError(401, message, { code: 'UNAUTHORIZED' });
export const forbidden = (message = 'You do not have access to this resource.') =>
  new AppError(403, message, { code: 'FORBIDDEN' });
export const notFound = (message = 'Not found.') => new AppError(404, message, { code: 'NOT_FOUND' });
export const conflict = (message, fields) => new AppError(409, message, { code: 'CONFLICT', fields });
