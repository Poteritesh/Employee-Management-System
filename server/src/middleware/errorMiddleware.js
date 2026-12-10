import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";
import { getEnv } from "../config/env.js";

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  const { isProd } = getEnv();

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let details = err.details || null;

  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = details[0]?.message || "Validation error";
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${err.path} format`;
  } else if (err?.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || "field";
    message = `A record with this ${duplicateField} already exists`;
  } else if (!(err instanceof ApiError) && statusCode === 500 && isProd) {
    message = "Internal server error";
  }

  const payload = {
    success: false,
    message,
  };

  if (details) {
    payload.errors = details;
  }

  if (!isProd && statusCode === 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}
