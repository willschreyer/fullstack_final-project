import { isValidObjectId } from "mongoose";
import HttpError from "../utils/HttpError.js";

export const validateBody = (check) => (req, _res, next) => {
  req.body ??= {};
  const errors = check(req.body);
  if (Object.keys(errors).length) return next(HttpError.validation(errors));
  next();
};

export const validateId = (what) => (req, _res, next) => {
  if (!isValidObjectId(req.params.id)) return next(HttpError.notFound(what));
  next();
};
