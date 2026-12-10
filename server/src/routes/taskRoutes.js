import { Router } from "express";
import {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask,
  updateTaskStatus,
} from "../controllers/taskController.js";
import {
  authenticate,
  authorizeRoles,
} from "../middleware/authMiddleware.js";
import { validateBody } from "../middleware/validate.js";
import {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from "../validators/taskValidator.js";

const router = Router();

router.use(authenticate);

router.get("/", listTasks);
router.get("/:id", getTaskById);
router.post(
  "/",
  authorizeRoles("admin"),
  validateBody(createTaskSchema),
  createTask,
);
router.put(
  "/:id",
  authorizeRoles("admin"),
  validateBody(updateTaskSchema),
  updateTask,
);
router.patch(
  "/:id/status",
  authorizeRoles("employee", "admin"),
  validateBody(updateTaskStatusSchema),
  updateTaskStatus,
);
router.delete("/:id", authorizeRoles("admin"), deleteTask);

export default router;
