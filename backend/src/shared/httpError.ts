export class HttpError extends Error {
  status: number;
  meta?: Record<string, unknown>;

  constructor(status: number, message: string, meta?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.meta = meta;
    Object.setPrototypeOf(this, HttpError.prototype);
  }

  static badRequest(message: string, meta?: Record<string, unknown>) {
    return new HttpError(400, message, meta);
  }
  static unauthorized(message = "No autenticado. Inicia sesión.") {
    return new HttpError(401, message);
  }
  static notFound(message: string) {
    return new HttpError(404, message);
  }
  static conflict(message: string) {
    return new HttpError(409, message);
  }
  static tooManyRequests(message: string, meta?: Record<string, unknown>) {
    return new HttpError(429, message, meta);
  }
}
