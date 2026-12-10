import { User } from "../models/User.js";

export async function generateNextEmployeeId() {
  const latest = await User.findOne({ employeeId: /^EMP-\d+$/ })
    .sort({ createdAt: -1 })
    .select("employeeId")
    .lean();

  let nextNumber = 1;
  if (latest?.employeeId) {
    const numericPart = Number.parseInt(latest.employeeId.split("-")[1], 10);
    if (!Number.isNaN(numericPart)) {
      nextNumber = numericPart + 1;
    }
  }

  // Ensure uniqueness even if records were created/deleted out of order
  for (let attempts = 0; attempts < 50; attempts += 1) {
    const candidate = `EMP-${String(nextNumber + attempts).padStart(4, "0")}`;
    const exists = await User.exists({ employeeId: candidate });
    if (!exists) {
      return candidate;
    }
  }

  return `EMP-${Date.now().toString().slice(-6)}`;
}
