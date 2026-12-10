import { ApiError } from "../utils/ApiError.js";

export const validateBody = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));
    return next(new ApiError(400, errors[0]?.message || "Validation failed", errors));
  }
  req.body = result.data;
  next();
};
