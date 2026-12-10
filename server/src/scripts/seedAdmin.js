import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { getEnv } from "../config/env.js";
import { User } from "../models/User.js";

async function seedAdmin() {
  const env = getEnv();
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  const adminName = (process.env.ADMIN_NAME || "System Admin").trim();

  if (!adminEmail || !adminPassword) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.",
    );
  }

  if (env.isProd && (adminPassword.length < 8 || adminPassword === "123")) {
    throw new Error(
      "ADMIN_PASSWORD must be at least 8 characters and not a weak default in production.",
    );
  }

  await connectDB(env.mongodbUri);

  const existingAdmin = await User.findOne({
    $or: [{ email: adminEmail }, { role: "admin" }],
  });

  if (existingAdmin) {
    console.log(
      `Admin account already exists (${existingAdmin.email}). Skipping seed without modifying existing credentials.`,
    );
    await mongoose.disconnect();
    return;
  }

  await User.create({
    name: adminName,
    email: adminEmail,
    password: adminPassword,
    role: "admin",
    department: "Administration",
    designation: "System Administrator",
    isActive: true,
  });

  console.log(`Initial admin account created: ${adminEmail}`);
  await mongoose.disconnect();
}

seedAdmin().catch(async (err) => {
  console.error("Admin seeding failed:", err.message);
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  process.exit(1);
});
