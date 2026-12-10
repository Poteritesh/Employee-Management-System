import mongoose from "mongoose";
import { Task } from "../models/Task.js";

const EMPTY_COUNTS = {
  new: 0,
  active: 0,
  completed: 0,
  failed: 0,
  total: 0,
};

export async function getTaskCountsByEmployeeIds(employeeIds) {
  if (!employeeIds.length) return new Map();

  const objectIds = employeeIds.map((id) =>
    id instanceof mongoose.Types.ObjectId ? id : new mongoose.Types.ObjectId(id),
  );

  const rows = await Task.aggregate([
    { $match: { assignedTo: { $in: objectIds } } },
    {
      $group: {
        _id: { assignedTo: "$assignedTo", status: "$status" },
        count: { $sum: 1 },
      },
    },
  ]);

  const map = new Map();
  for (const id of objectIds) {
    map.set(id.toString(), { ...EMPTY_COUNTS });
  }

  for (const row of rows) {
    const key = row._id.assignedTo.toString();
    const counts = map.get(key) || { ...EMPTY_COUNTS };
    if (row._id.status in counts) {
      counts[row._id.status] = row.count;
      counts.total += row.count;
    }
    map.set(key, counts);
  }

  return map;
}

export async function getTaskSummary(matchFilter = {}) {
  const rows = await Task.aggregate([
    { $match: matchFilter },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const summary = { ...EMPTY_COUNTS };
  for (const row of rows) {
    if (row._id in summary) {
      summary[row._id] = row.count;
      summary.total += row.count;
    }
  }
  return summary;
}

export async function getPriorityBreakdown(matchFilter = {}) {
  const rows = await Task.aggregate([
    { $match: matchFilter },
    {
      $group: {
        _id: "$priority",
        count: { $sum: 1 },
      },
    },
  ]);

  const breakdown = { low: 0, medium: 0, high: 0 };
  for (const row of rows) {
    if (row._id in breakdown) {
      breakdown[row._id] = row.count;
    }
  }
  return breakdown;
}
