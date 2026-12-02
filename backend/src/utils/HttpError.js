export default class HttpError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }

  static notFound(what) {
    return new HttpError(404, "NOT_FOUND", `${what} not found`);
  }

  static forbidden(message) {
    return new HttpError(403, "FORBIDDEN", message);
  }

  static validation(fields) {
    return new HttpError(400, "VALIDATION", Object.values(fields)[0], fields);
  }
}
