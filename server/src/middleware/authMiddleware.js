import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { getEnv } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const COOKIE_NAME = "ems_token";

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function getCookieOptions() {
  const { isProd } = getEnv();
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

export function verifyCsrfForCookies(req, _res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  const authHeader = req.get("Authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return next();
  }

  const hasCookieToken = Boolean(req.cookies?.[COOKIE_NAME]);
  if (!hasCookieToken) {
    return next();
  }

  const requestedWith = req.get("X-Requested-With");
  const origin = req.get("Origin");
  const { frontendUrls } = getEnv();

  const originAllowed = origin ? frontendUrls.includes(origin) : false;

  if (requestedWith === "XMLHttpRequest" || originAllowed) {
    return next();
  }

  return next(new ApiError(403, "CSRF validation failed"));
}

export const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.get("Authorization");
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;
  const cookieToken = req.cookies?.[COOKIE_NAME] || null;

  const token = bearerToken || cookieToken;

  if (!token) {
    throw new ApiError(401, "Authentication required");
  }

  const { jwtSecret } = getEnv();

  let decoded;
  try {
    decoded = jwt.verify(token, jwtSecret);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new ApiError(401, "Session expired. Please log in again.");
    }
    throw new ApiError(401, "Invalid authentication token");
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, "Account no longer exists");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account is deactivated. Contact an administrator.");
  }

  req.user = user;
  next();
});

export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Authentication required"));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new ApiError(403, "You do not have permission to perform this action"),
    );
  }

  next();
};
