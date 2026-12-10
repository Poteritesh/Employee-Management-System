import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { getEnv } from "../config/env.js";
import { User } from "../models/User.js";
import { Task } from "../models/Task.js";

async function seedDevelopmentData() {
  const env = getEnv();
  if (env.isProd) {
    throw new Error("Development seed script cannot be executed in production.");
  }

  await connectDB(env.mongodbUri);

  const admin = await User.findOne({ role: "admin" });
  if (!admin) {
    throw new Error(
      "No admin account found. Run `npm run seed:admin` first before seeding dev data.",
    );
  }

  const devPassword = process.env.DEV_SEED_PASSWORD || "Employee@123";

  const sampleEmployees = [
    {
      name: "Rahul Sharma",
      email: "rahul@ems.local",
      employeeId: "EMP-0001",
      department: "Engineering",
      designation: "Frontend Developer",
      phone: "+91 9876543210",
    },
    {
      name: "Amit Patel",
      email: "amit@ems.local",
      employeeId: "EMP-0002",
      department: "Engineering",
      designation: "Backend Developer",
      phone: "+91 9876543211",
    },
    {
      name: "Sneha Kulkarni",
      email: "sneha@ems.local",
      employeeId: "EMP-0003",
      department: "Design",
      designation: "UI/UX Designer",
      phone: "+91 9876543212",
    },
    {
      name: "Vikram Joshi",
      email: "vikram@ems.local",
      employeeId: "EMP-0004",
      department: "QA",
      designation: "QA Engineer",
      phone: "+91 9876543213",
    },
    {
      name: "Priya Deshmukh",
      email: "priya@ems.local",
      employeeId: "EMP-0005",
      department: "Product",
      designation: "Product Analyst",
      phone: "+91 9876543214",
    },
  ];

  const createdEmployees = [];
  for (const empData of sampleEmployees) {
    let emp = await User.findOne({ email: empData.email });
    if (!emp) {
      emp = await User.create({
        ...empData,
        password: devPassword,
        role: "employee",
        isActive: true,
      });
    }
    createdEmployees.push(emp);
  }

  const existingTaskCount = await Task.countDocuments();
  if (existingTaskCount === 0) {
    const now = new Date();
    const daysFromNow = (d) =>
      new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

    await Task.insertMany([
      {
        title: "Build Responsive Login View",
        description: "Implement accessible login page with validation states.",
        category: "Frontend",
        assignedTo: createdEmployees[0]._id,
        createdBy: admin._id,
        taskDate: daysFromNow(-2),
        dueDate: daysFromNow(3),
        status: "new",
        priority: "high",
      },
      {
        title: "Fix Navbar Mobile Drawer",
        description: "Ensure navigation drawer closes cleanly on route change.",
        category: "Frontend",
        assignedTo: createdEmployees[0]._id,
        createdBy: admin._id,
        taskDate: daysFromNow(-4),
        dueDate: daysFromNow(2),
        status: "active",
        priority: "medium",
      },
      {
        title: "Implement Task Status Endpoint",
        description: "Add state transition validation for employee task updates.",
        category: "Backend",
        assignedTo: createdEmployees[1]._id,
        createdBy: admin._id,
        taskDate: daysFromNow(-5),
        dueDate: daysFromNow(-1),
        status: "completed",
        priority: "high",
        completedAt: daysFromNow(-1),
      },
      {
        title: "Configure Production Rate Limits",
        description: "Protect login and password endpoints from brute force.",
        category: "Security",
        assignedTo: createdEmployees[1]._id,
        createdBy: admin._id,
        taskDate: daysFromNow(-6),
        dueDate: daysFromNow(-2),
        status: "failed",
        priority: "high",
        failureReason: "Blocked waiting for reverse proxy header configuration.",
      },
      {
        title: "Design Status Badges",
        description: "Standardize badge contrast across dark dashboard cards.",
        category: "Design",
        assignedTo: createdEmployees[2]._id,
        createdBy: admin._id,
        taskDate: daysFromNow(-1),
        dueDate: daysFromNow(4),
        status: "new",
        priority: "low",
      },
      {
        title: "Write API Integration Tests",
        description: "Verify role-based access control across all task endpoints.",
        category: "Testing",
        assignedTo: createdEmployees[3]._id,
        createdBy: admin._id,
        taskDate: daysFromNow(-3),
        dueDate: daysFromNow(5),
        status: "active",
        priority: "high",
      },
      {
        title: "Prepare Release Checklist",
        description: "Verify Render environment variables and MongoDB Atlas IP rules.",
        category: "Operations",
        assignedTo: createdEmployees[4]._id,
        createdBy: admin._id,
        taskDate: daysFromNow(-2),
        dueDate: daysFromNow(6),
        status: "completed",
        priority: "medium",
        completedAt: now,
      },
    ]);
    console.log("Sample development tasks seeded.");
  } else {
    console.log("Tasks already exist. Skipping sample task insertion.");
  }

  console.log("Development seed completed.");
  await mongoose.disconnect();
}

seedDevelopmentData().catch(async (err) => {
  console.error("Development seed failed:", err.message);
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  process.exit(1);
});
