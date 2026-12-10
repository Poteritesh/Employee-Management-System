import { Router } from "express";
import {
  createEmployee,
  deleteEmployee,
  getEmployeeById,
  listEmployees,
  resetEmployeePassword,
  updateEmployee,
  updateEmployeeStatus,
} from "../controllers/employeeController.js";
import {
  authenticate,
  authorizeRoles,
} from "../middleware/authMiddleware.js";
import { validateBody } from "../middleware/validate.js";
import {
  createEmployeeSchema,
  resetEmployeePasswordSchema,
  updateEmployeeSchema,
  updateEmployeeStatusSchema,
} from "../validators/employeeValidator.js";

const router = Router();

router.use(authenticate, authorizeRoles("admin"));

router.get("/", listEmployees);
router.get("/:id", getEmployeeById);
router.post("/", validateBody(createEmployeeSchema), createEmployee);
router.put("/:id", validateBody(updateEmployeeSchema), updateEmployee);
router.patch(
  "/:id/status",
  validateBody(updateEmployeeStatusSchema),
  updateEmployeeStatus,
);
router.patch(
  "/:id/reset-password",
  validateBody(resetEmployeePasswordSchema),
  resetEmployeePassword,
);
router.delete("/:id", deleteEmployee);

export default router;
