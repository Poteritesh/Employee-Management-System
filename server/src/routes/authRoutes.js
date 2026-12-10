import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  changePassword,
  getMe,
  login,
  logout,
  updateProfile,
} from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { validateBody } from "../middleware/validate.js";
import {
  changePasswordSchema,
  loginSchema,
  updateProfileSchema,
} from "../validators/authValidator.js";
import { getEnv } from "../config/env.js";

const router = Router();

const { isTest } = getEnv();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 200 : 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

router.post("/login", loginLimiter, validateBody(loginSchema), login);
router.post("/logout", logout);
router.get("/me", authenticate, getMe);
router.post(
  "/change-password",
  authenticate,
  validateBody(changePasswordSchema),
  changePassword,
);
router.patch(
  "/profile",
  authenticate,
  validateBody(updateProfileSchema),
  updateProfile,
);

export default router;
