import dotenv from "dotenv";

dotenv.config();

const isTest = process.env.NODE_ENV === "test";
const isProd = process.env.NODE_ENV === "production";

export function getEnv() {
  const jwtSecret =
    process.env.JWT_SECRET ||
    (isTest ? "test-only-jwt-secret-key-at-least-32-characters" : "");

  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error(
      "JWT_SECRET must be set and at least 32 characters long.",
    );
  }

  const mongodbUri =
    process.env.MONGODB_URI ||
    (isTest ? "mongodb://127.0.0.1:27017/ems_test" : "");

  if (!mongodbUri && !isTest) {
    throw new Error("MONGODB_URI must be configured in environment variables.");
  }

  const frontendUrls = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((u) => u.trim())
    .filter(Boolean);

  return {
    nodeEnv: process.env.NODE_ENV || "development",
    isProd,
    isTest,
    port: Number(process.env.PORT) || 5000,
    mongodbUri,
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
    frontendUrls,
  };
}
