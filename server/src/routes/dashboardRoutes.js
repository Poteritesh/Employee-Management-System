import { Router } from "express";
import {
  getAdminDashboard,
  getEmployeeDashboard,
} from "../controllers/dashboardController.js";
import {
  authenticate,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticate);

router.get("/admin", authorizeRoles("admin"), getAdminDashboard);
router.get(
  "/employee",
  authorizeRoles("employee", "admin"),
  getEmployeeDashboard,
);

export default router;
