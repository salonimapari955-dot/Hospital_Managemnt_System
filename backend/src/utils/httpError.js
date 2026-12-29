export class HttpError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;

    if (errors) {
      this.errors = errors;
    }
  }
}

export function createHttpError(statusCode, message, errors) {
  return new HttpError(statusCode, message, errors);
}
