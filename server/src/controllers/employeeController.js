import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Task } from "../models/Task.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateNextEmployeeId } from "../services/employeeIdService.js";
import { getTaskCountsByEmployeeIds } from "../services/statsService.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const listEmployees = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const search = (req.query.search || "").trim();
  const status = req.query.status || "all";

  const filter = { role: "employee" };

  if (status === "active") {
    filter.isActive = true;
  } else if (status === "inactive") {
    filter.isActive = false;
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { name: regex },
      { email: regex },
      { employeeId: regex },
      { department: regex },
      { designation: regex },
    ];
  }

  const [total, employees] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  const countsMap = await getTaskCountsByEmployeeIds(
    employees.map((e) => e._id),
  );

  const enrichedEmployees = employees.map((emp) => {
    const { password: _pw, __v: _v, ...rest } = emp;
    return {
      ...rest,
      taskCount: countsMap.get(emp._id.toString()) || {
        new: 0,
        active: 0,
        completed: 0,
        failed: 0,
        total: 0,
      },
    };
  });

  res.status(200).json({
    success: true,
    employees: enrichedEmployees,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const getEmployeeById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid employee ID");
  }

  const employee = await User.findOne({ _id: id, role: "employee" }).lean();
  if (!employee) {
    throw new ApiError(404, "Employee not found");
  }

  const [countsMap, tasks] = await Promise.all([
    getTaskCountsByEmployeeIds([employee._id]),
    Task.find({ assignedTo: employee._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("createdBy", "name email")
      .lean(),
  ]);

  const { password: _pw, __v: _v, ...safeEmployee } = employee;

  res.status(200).json({
    success: true,
    employee: {
      ...safeEmployee,
      taskCount: countsMap.get(employee._id.toString()) || {
        new: 0,
        active: 0,
        completed: 0,
        failed: 0,
        total: 0,
      },
    },
    tasks,
  });
});

export const createEmployee = asyncHandler(async (req, res) => {
  const { name, email, password, department, designation, phone } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const employeeId = await generateNextEmployeeId();

  const employee = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: "employee",
    employeeId,
    department,
    designation,
    phone: phone || "",
    isActive: true,
  });

  res.status(201).json({
    success: true,
    message: "Employee created successfully",
    employee: {
      ...employee.toJSON(),
      taskCount: { new: 0, active: 0, completed: 0, failed: 0, total: 0 },
    },
  });
});

export const updateEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid employee ID");
  }

  const employee = await User.findOne({ _id: id, role: "employee" });
  if (!employee) {
    throw new ApiError(404, "Employee not found");
  }

  const normalizedEmail = req.body.email.toLowerCase();
  if (normalizedEmail !== employee.email) {
    const emailTaken = await User.exists({
      email: normalizedEmail,
      _id: { $ne: employee._id },
    });
    if (emailTaken) {
      throw new ApiError(409, "An account with this email already exists");
    }
  }

  employee.name = req.body.name;
  employee.email = normalizedEmail;
  employee.department = req.body.department;
  employee.designation = req.body.designation;
  employee.phone = req.body.phone || "";

  await employee.save();

  const countsMap = await getTaskCountsByEmployeeIds([employee._id]);

  res.status(200).json({
    success: true,
    message: "Employee updated successfully",
    employee: {
      ...employee.toJSON(),
      taskCount: countsMap.get(employee._id.toString()) || {
        new: 0,
        active: 0,
        completed: 0,
        failed: 0,
        total: 0,
      },
    },
  });
});

export const updateEmployeeStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid employee ID");
  }

  const employee = await User.findOneAndUpdate(
    { _id: id, role: "employee" },
    { isActive: req.body.isActive },
    { new: true },
  );

  if (!employee) {
    throw new ApiError(404, "Employee not found");
  }

  res.status(200).json({
    success: true,
    message: `Employee ${employee.isActive ? "activated" : "deactivated"} successfully`,
    employee: employee.toJSON(),
  });
});

export const resetEmployeePassword = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid employee ID");
  }

  const employee = await User.findOne({ _id: id, role: "employee" }).select(
    "+password",
  );
  if (!employee) {
    throw new ApiError(404, "Employee not found");
  }

  employee.password = req.body.password;
  await employee.save();

  res.status(200).json({
    success: true,
    message: "Employee password reset successfully",
  });
});

export const deleteEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid employee ID");
  }

  const employee = await User.findOne({ _id: id, role: "employee" });
  if (!employee) {
    throw new ApiError(404, "Employee not found");
  }

  const hasTasks = await Task.exists({ assignedTo: employee._id });
  if (hasTasks) {
    throw new ApiError(
      409,
      "Cannot delete employee with existing task history. Deactivate the account instead.",
    );
  }

  await employee.deleteOne();

  res.status(200).json({
    success: true,
    message: "Employee deleted successfully",
  });
});
