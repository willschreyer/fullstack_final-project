import HttpError from "../utils/HttpError.js";

export function notFound(_req, _res, next) {
  next(new HttpError(404, "NOT_FOUND", "Route not found"));
}

export function errorHandler(err, _req, res, _next) {
  if (err.name === "ValidationError" && err.errors) {
    const fields = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    err = HttpError.validation(fields);
  } else if (err.type === "entity.parse.failed") {
    err = new HttpError(400, "BAD_JSON", "Request body must be valid JSON");
  }

  if (!(err instanceof HttpError)) {
    console.error(err);
    err = new HttpError(500, "SERVER", "Something went wrong on the server");
  }

  const error = { code: err.code, message: err.message };
  if (err.fields) error.fields = err.fields;
  res.status(err.status).json({ error });
}
