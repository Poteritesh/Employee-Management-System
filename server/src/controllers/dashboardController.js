import { User } from "../models/User.js";
import { Task } from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  getPriorityBreakdown,
  getTaskCountsByEmployeeIds,
  getTaskSummary,
} from "../services/statsService.js";

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [
    totalEmployees,
    activeEmployees,
    taskSummary,
    priorityBreakdown,
    recentTasks,
    employees,
  ] = await Promise.all([
    User.countDocuments({ role: "employee" }),
    User.countDocuments({ role: "employee", isActive: true }),
    getTaskSummary(),
    getPriorityBreakdown(),
    Task.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .populate("assignedTo", "name email employeeId department")
      .populate("createdBy", "name")
      .lean(),
    User.find({ role: "employee" })
      .select("name email employeeId department designation isActive")
      .sort({ name: 1 })
      .lean(),
  ]);

  const countsMap = await getTaskCountsByEmployeeIds(
    employees.map((e) => e._id),
  );

  const employeePerformance = employees.map((emp) => {
    const counts = countsMap.get(emp._id.toString()) || {
      new: 0,
      active: 0,
      completed: 0,
      failed: 0,
      total: 0,
    };
    const completionRate =
      counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;

    return {
      _id: emp._id,
      name: emp.name,
      email: emp.email,
      employeeId: emp.employeeId,
      department: emp.department,
      designation: emp.designation,
      isActive: emp.isActive,
      taskCount: counts,
      completionRate,
    };
  });

  res.status(200).json({
    success: true,
    summary: {
      totalEmployees,
      activeEmployees,
      totalTasks: taskSummary.total,
      newTasks: taskSummary.new,
      activeTasks: taskSummary.active,
      completedTasks: taskSummary.completed,
      failedTasks: taskSummary.failed,
    },
    statusBreakdown: {
      new: taskSummary.new,
      active: taskSummary.active,
      completed: taskSummary.completed,
      failed: taskSummary.failed,
    },
    priorityBreakdown,
    recentTasks,
    employeePerformance,
  });
});

export const getEmployeeDashboard = asyncHandler(async (req, res) => {
  const match = { assignedTo: req.user._id };

  const [taskSummary, priorityBreakdown, recentTasks] = await Promise.all([
    getTaskSummary(match),
    getPriorityBreakdown(match),
    Task.find(match)
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("createdBy", "name email")
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    summary: {
      totalTasks: taskSummary.total,
      newTasks: taskSummary.new,
      activeTasks: taskSummary.active,
      completedTasks: taskSummary.completed,
      failedTasks: taskSummary.failed,
    },
    priorityBreakdown,
    recentTasks,
  });
});
