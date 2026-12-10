import mongoose from "mongoose";
import { Task, ALLOWED_TASK_TRANSITIONS } from "../models/Task.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const listTasks = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  const { status, category, priority, assignedTo, search, dueDateFrom, dueDateTo } =
    req.query;

  const filter = {};

  if (req.user.role === "employee") {
    filter.assignedTo = req.user._id;
  } else if (assignedTo) {
    if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
      throw new ApiError(400, "Invalid employee filter ID");
    }
    filter.assignedTo = new mongoose.Types.ObjectId(assignedTo);
  }

  if (status && status !== "all") {
    filter.status = status;
  }

  if (priority && priority !== "all") {
    filter.priority = priority;
  }

  if (category && category !== "all") {
    filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, "i");
  }

  if (dueDateFrom || dueDateTo) {
    filter.dueDate = {};
    if (dueDateFrom && !Number.isNaN(Date.parse(dueDateFrom))) {
      filter.dueDate.$gte = new Date(dueDateFrom);
    }
    if (dueDateTo && !Number.isNaN(Date.parse(dueDateTo))) {
      const end = new Date(dueDateTo);
      end.setHours(23, 59, 59, 999);
      filter.dueDate.$lte = end;
    }
    if (Object.keys(filter.dueDate).length === 0) {
      delete filter.dueDate;
    }
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
  }

  const [total, tasks] = await Promise.all([
    Task.countDocuments(filter),
    Task.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("assignedTo", "name email employeeId department designation")
      .populate("createdBy", "name email")
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    tasks,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const getTaskById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid task ID");
  }

  const task = await Task.findById(id)
    .populate("assignedTo", "name email employeeId department designation")
    .populate("createdBy", "name email")
    .lean();

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  if (
    req.user.role === "employee" &&
    task.assignedTo?._id?.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, "You are not authorized to view this task");
  }

  res.status(200).json({
    success: true,
    task,
  });
});

export const createTask = asyncHandler(async (req, res) => {
  const { title, description, category, assignedTo, taskDate, dueDate, priority } =
    req.body;

  const employee = await User.findOne({
    _id: assignedTo,
    role: "employee",
  });

  if (!employee) {
    throw new ApiError(404, "Assigned employee not found");
  }

  if (!employee.isActive) {
    throw new ApiError(400, "Cannot assign a task to a deactivated employee");
  }

  const parsedTaskDate = taskDate ? new Date(taskDate) : new Date();
  const parsedDueDate = new Date(dueDate);

  if (parsedDueDate < new Date(parsedTaskDate.toDateString())) {
    throw new ApiError(400, "Due date cannot be earlier than the task date");
  }

  const task = await Task.create({
    title,
    description,
    category,
    assignedTo: employee._id,
    createdBy: req.user._id,
    taskDate: parsedTaskDate,
    dueDate: parsedDueDate,
    priority,
    status: "new",
  });

  const populated = await Task.findById(task._id)
    .populate("assignedTo", "name email employeeId department designation")
    .populate("createdBy", "name email")
    .lean();

  res.status(201).json({
    success: true,
    message: "Task created and assigned successfully",
    task: populated,
  });
});

export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid task ID");
  }

  const task = await Task.findById(id);
  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  if (req.body.assignedTo) {
    const employee = await User.findOne({
      _id: req.body.assignedTo,
      role: "employee",
    });
    if (!employee) {
      throw new ApiError(404, "Assigned employee not found");
    }
    if (!employee.isActive) {
      throw new ApiError(400, "Cannot assign task to a deactivated employee");
    }
    task.assignedTo = employee._id;
  }

  if (req.body.title !== undefined) task.title = req.body.title;
  if (req.body.description !== undefined) task.description = req.body.description;
  if (req.body.category !== undefined) task.category = req.body.category;
  if (req.body.priority !== undefined) task.priority = req.body.priority;
  if (req.body.taskDate !== undefined) task.taskDate = new Date(req.body.taskDate);
  if (req.body.dueDate !== undefined) task.dueDate = new Date(req.body.dueDate);

  if (task.dueDate < new Date(task.taskDate.toDateString())) {
    throw new ApiError(400, "Due date cannot be earlier than the task date");
  }

  await task.save();

  const populated = await Task.findById(task._id)
    .populate("assignedTo", "name email employeeId department designation")
    .populate("createdBy", "name email")
    .lean();

  res.status(200).json({
    success: true,
    message: "Task updated successfully",
    task: populated,
  });
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid task ID");
  }

  const task = await Task.findById(id);
  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  if (
    req.user.role === "employee" &&
    task.assignedTo.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, "You can only update tasks assigned to you");
  }

  const nextStatus = req.body.status;
  const allowedNext = ALLOWED_TASK_TRANSITIONS[task.status] || [];

  if (!allowedNext.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Invalid status transition from '${task.status}' to '${nextStatus}'`,
    );
  }

  task.status = nextStatus;

  if (nextStatus === "completed") {
    task.completedAt = new Date();
    task.failureReason = "";
  } else if (nextStatus === "failed") {
    task.failureReason = req.body.failureReason.trim();
    task.completedAt = null;
  }

  await task.save();

  const populated = await Task.findById(task._id)
    .populate("assignedTo", "name email employeeId department designation")
    .populate("createdBy", "name email")
    .lean();

  res.status(200).json({
    success: true,
    message: `Task marked as ${nextStatus}`,
    task: populated,
  });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid task ID");
  }

  const task = await Task.findByIdAndDelete(id);
  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  res.status(200).json({
    success: true,
    message: "Task deleted successfully",
  });
});
