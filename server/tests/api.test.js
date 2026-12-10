import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/app.js";
import { User } from "../src/models/User.js";
import { Task } from "../src/models/Task.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-key-with-more-than-thirty-two-chars";
process.env.FRONTEND_URL = "http://localhost:5173";

let mongod;
let app;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  app = createApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Task.deleteMany({})]);
});

async function createSeedUsers() {
  const admin = await User.create({
    name: "Test Admin",
    email: "admin@test.com",
    password: "AdminPassword@123",
    role: "admin",
    department: "Management",
    designation: "Admin",
    isActive: true,
  });

  const emp1 = await User.create({
    name: "Employee One",
    email: "emp1@test.com",
    password: "EmpPassword@123",
    role: "employee",
    employeeId: "EMP-0001",
    department: "Engineering",
    designation: "Developer",
    isActive: true,
  });

  const emp2 = await User.create({
    name: "Employee Two",
    email: "emp2@test.com",
    password: "EmpPassword@123",
    role: "employee",
    employeeId: "EMP-0002",
    department: "QA",
    designation: "QA Engineer",
    isActive: true,
  });

  return { admin, emp1, emp2 };
}

async function loginAgent(email, password) {
  const agent = request.agent(app);
  const res = await agent
    .post("/api/auth/login")
    .set("X-Requested-With", "XMLHttpRequest")
    .send({ email, password });
  return { agent, res };
}

describe("Employee Management System API", () => {
  it("reports service health without exposing secrets", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe("ok");
    expect(res.body.database).toBe("connected");
    expect(JSON.stringify(res.body)).not.toContain("mongodb://");
    expect(JSON.stringify(res.body)).not.toContain(process.env.JWT_SECRET);
  });

  it("hashes passwords and authenticates valid users while rejecting invalid logins", async () => {
    await createSeedUsers();

    const rawUser = await User.findOne({ email: "emp1@test.com" }).select("+password");
    expect(rawUser.password).not.toBe("EmpPassword@123");
    expect(rawUser.password.startsWith("$2")).toBe(true);

    const { res: okRes } = await loginAgent("emp1@test.com", "EmpPassword@123");
    expect(okRes.status).toBe(200);
    expect(okRes.body.user.email).toBe("emp1@test.com");
    expect(okRes.body.user.password).toBeUndefined();
    expect(okRes.headers["set-cookie"]?.[0]).toContain("HttpOnly");

    const { res: badPass } = await loginAgent("emp1@test.com", "WrongPassword");
    expect(badPass.status).toBe(401);

    const { res: missingUser } = await loginAgent("nobody@test.com", "EmpPassword@123");
    expect(missingUser.status).toBe(401);

    await User.updateOne({ email: "emp1@test.com" }, { isActive: false });
    const { res: inactiveRes } = await loginAgent("emp1@test.com", "EmpPassword@123");
    expect(inactiveRes.status).toBe(403);
  });

  it("enforces role-based access control on admin and employee endpoints", async () => {
    const { admin, emp1, emp2 } = await createSeedUsers();

    const empTask = await Task.create({
      title: "Emp1 Task",
      description: "Task assigned specifically to employee 1",
      category: "Engineering",
      assignedTo: emp1._id,
      createdBy: admin._id,
      dueDate: new Date(Date.now() + 86400000),
      priority: "high",
    });

    const otherTask = await Task.create({
      title: "Emp2 Task",
      description: "Task assigned specifically to employee 2",
      category: "QA",
      assignedTo: emp2._id,
      createdBy: admin._id,
      dueDate: new Date(Date.now() + 86400000),
      priority: "low",
    });

    const unauthRes = await request(app).get("/api/employees");
    expect(unauthRes.status).toBe(401);

    const { agent: emp1Agent } = await loginAgent("emp1@test.com", "EmpPassword@123");

    // Employee cannot access admin endpoints
    expect((await emp1Agent.get("/api/employees")).status).toBe(403);
    expect((await emp1Agent.get("/api/dashboard/admin")).status).toBe(403);
    expect(
      (
        await emp1Agent
          .post("/api/tasks")
          .set("X-Requested-With", "XMLHttpRequest")
          .send({
            title: "Unauthorized",
            description: "Should fail",
            category: "Dev",
            assignedTo: emp2._id.toString(),
            dueDate: new Date(Date.now() + 86400000).toISOString(),
            priority: "medium",
          })
      ).status,
    ).toBe(403);

    // Employee list is strictly scoped to own tasks
    const listRes = await emp1Agent.get("/api/tasks");
    expect(listRes.status).toBe(200);
    expect(listRes.body.tasks).toHaveLength(1);
    expect(listRes.body.tasks[0]._id).toBe(empTask._id.toString());

    // Employee cannot view or mutate another employee's task
    expect((await emp1Agent.get(`/api/tasks/${otherTask._id}`)).status).toBe(403);
    expect(
      (
        await emp1Agent
          .patch(`/api/tasks/${otherTask._id}/status`)
          .set("X-Requested-With", "XMLHttpRequest")
          .send({ status: "active" })
      ).status,
    ).toBe(403);
  });

  it("supports admin employee management, unique employee IDs, and safe deletion", async () => {
    await createSeedUsers();
    const { agent: adminAgent } = await loginAgent("admin@test.com", "AdminPassword@123");

    const createRes = await adminAgent
      .post("/api/employees")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({
        name: "New Hire",
        email: "newhire@test.com",
        password: "StrongPassword@123",
        department: "Product",
        designation: "Manager",
        phone: "1234567890",
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.employee.employeeId).toMatch(/^EMP-\d{4}$/);
    expect(createRes.body.employee.password).toBeUndefined();

    const newEmpId = createRes.body.employee._id;

    // Assign task to new employee -> safe delete should be blocked with 409
    const taskRes = await adminAgent
      .post("/api/tasks")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({
        title: "Onboarding Review",
        description: "Complete onboarding documentation review",
        category: "Operations",
        assignedTo: newEmpId,
        dueDate: new Date(Date.now() + 86400000).toISOString(),
        priority: "medium",
      });
    expect(taskRes.status).toBe(201);

    const blockedDelete = await adminAgent
      .delete(`/api/employees/${newEmpId}`)
      .set("X-Requested-With", "XMLHttpRequest");
    expect(blockedDelete.status).toBe(409);

    // Deactivation works cleanly
    const deactivateRes = await adminAgent
      .patch(`/api/employees/${newEmpId}/status`)
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ isActive: false });
    expect(deactivateRes.status).toBe(200);
    expect(deactivateRes.body.employee.isActive).toBe(false);

    // Deleting employee with no tasks succeeds
    const idleEmpRes = await adminAgent
      .post("/api/employees")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({
        name: "Idle User",
        email: "idle@test.com",
        password: "StrongPassword@123",
        department: "Ops",
        designation: "Analyst",
      });
    expect(idleEmpRes.status).toBe(201);

    const delRes = await adminAgent
      .delete(`/api/employees/${idleEmpRes.body.employee._id}`)
      .set("X-Requested-With", "XMLHttpRequest");
    expect(delRes.status).toBe(200);
  });

  it("enforces complete task workflow, failure reason requirement, and invalid transition checks", async () => {
    const { emp1 } = await createSeedUsers();
    const { agent: adminAgent } = await loginAgent("admin@test.com", "AdminPassword@123");
    const { agent: emp1Agent } = await loginAgent("emp1@test.com", "EmpPassword@123");

    const createTask1 = await adminAgent
      .post("/api/tasks")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({
        title: "Workflow Task 1",
        description: "Should transition new -> active -> completed",
        category: "Backend",
        assignedTo: emp1._id.toString(),
        dueDate: new Date(Date.now() + 86400000).toISOString(),
        priority: "high",
      });
    expect(createTask1.status).toBe(201);
    const task1Id = createTask1.body.task._id;

    // Invalid direct new -> completed
    const invalidDirectComplete = await emp1Agent
      .patch(`/api/tasks/${task1Id}/status`)
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ status: "completed" });
    expect(invalidDirectComplete.status).toBe(400);

    // Valid new -> active
    const acceptRes = await emp1Agent
      .patch(`/api/tasks/${task1Id}/status`)
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ status: "active" });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.task.status).toBe("active");

    // Valid active -> completed
    const completeRes = await emp1Agent
      .patch(`/api/tasks/${task1Id}/status`)
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ status: "completed" });
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.task.status).toBe("completed");
    expect(completeRes.body.task.completedAt).toBeTruthy();

    // Invalid completed -> active
    const reopenRes = await emp1Agent
      .patch(`/api/tasks/${task1Id}/status`)
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ status: "active" });
    expect(reopenRes.status).toBe(400);

    // Second task for failure workflow
    const createTask2 = await adminAgent
      .post("/api/tasks")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({
        title: "Workflow Task 2",
        description: "Should require failure reason on fail",
        category: "Testing",
        assignedTo: emp1._id.toString(),
        dueDate: new Date(Date.now() + 86400000).toISOString(),
        priority: "medium",
      });
    const task2Id = createTask2.body.task._id;

    await emp1Agent
      .patch(`/api/tasks/${task2Id}/status`)
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ status: "active" });

    // Missing failureReason rejected
    const failNoReason = await emp1Agent
      .patch(`/api/tasks/${task2Id}/status`)
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ status: "failed" });
    expect(failNoReason.status).toBe(400);

    // Valid active -> failed with reason
    const failWithReason = await emp1Agent
      .patch(`/api/tasks/${task2Id}/status`)
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ status: "failed", failureReason: "Missing external API credentials" });
    expect(failWithReason.status).toBe(200);
    expect(failWithReason.body.task.status).toBe("failed");
    expect(failWithReason.body.task.failureReason).toBe(
      "Missing external API credentials",
    );

    // Verify derived dashboard counts match real DB records
    const adminDash = await adminAgent.get("/api/dashboard/admin");
    expect(adminDash.status).toBe(200);
    expect(adminDash.body.summary).toMatchObject({
      totalEmployees: 2,
      activeEmployees: 2,
      totalTasks: 2,
      newTasks: 0,
      activeTasks: 0,
      completedTasks: 1,
      failedTasks: 1,
    });

    const empDash = await emp1Agent.get("/api/dashboard/employee");
    expect(empDash.status).toBe(200);
    expect(empDash.body.summary).toMatchObject({
      totalTasks: 2,
      completedTasks: 1,
      failedTasks: 1,
    });
  });

  it("validates inputs and allows profile and password updates", async () => {
    await createSeedUsers();
    const { agent: emp1Agent } = await loginAgent("emp1@test.com", "EmpPassword@123");

    const badProfile = await emp1Agent
      .patch("/api/auth/profile")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ name: "A" });
    expect(badProfile.status).toBe(400);

    const goodProfile = await emp1Agent
      .patch("/api/auth/profile")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ name: "Employee Updated", phone: "+91 9999999999" });
    expect(goodProfile.status).toBe(200);
    expect(goodProfile.body.user.name).toBe("Employee Updated");

    const changePw = await emp1Agent
      .post("/api/auth/change-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({
        currentPassword: "EmpPassword@123",
        newPassword: "NewStrongPassword@456",
      });
    expect(changePw.status).toBe(200);

    // Verify login works with new password
    const { res: newLogin } = await loginAgent("emp1@test.com", "NewStrongPassword@456");
    expect(newLogin.status).toBe(200);
  });

  it("returns JWT on admin and employee login and authenticates via Bearer header", async () => {
    await createSeedUsers();

    // Admin login returns JWT
    const adminLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@test.com", password: "AdminPassword@123" });
    expect(adminLogin.status).toBe(200);
    expect(typeof adminLogin.body.token).toBe("string");
    expect(adminLogin.body.token.split(".")).toHaveLength(3);
    expect(adminLogin.body.user.password).toBeUndefined();

    // Employee login returns JWT
    const empLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "emp1@test.com", password: "EmpPassword@123" });
    expect(empLogin.status).toBe(200);
    expect(typeof empLogin.body.token).toBe("string");
    expect(empLogin.body.token.split(".")).toHaveLength(3);

    // Bearer token accesses protected dashboard APIs without cookies
    const adminDashRes = await request(app)
      .get("/api/dashboard/admin")
      .set("Authorization", `Bearer ${adminLogin.body.token}`);
    expect(adminDashRes.status).toBe(200);
    expect(adminDashRes.body.success).toBe(true);

    const empDashRes = await request(app)
      .get("/api/dashboard/employee")
      .set("Authorization", `Bearer ${empLogin.body.token}`);
    expect(empDashRes.status).toBe(200);
    expect(empDashRes.body.success).toBe(true);

    // Employee Bearer token cannot access admin dashboard
    const forbiddenAdminDash = await request(app)
      .get("/api/dashboard/admin")
      .set("Authorization", `Bearer ${empLogin.body.token}`);
    expect(forbiddenAdminDash.status).toBe(403);

    // Missing token returns 401
    const missingTokenRes = await request(app).get("/api/dashboard/admin");
    expect(missingTokenRes.status).toBe(401);

    // Invalid token returns 401
    const invalidTokenRes = await request(app)
      .get("/api/dashboard/admin")
      .set("Authorization", "Bearer invalid.jwt.token");
    expect(invalidTokenRes.status).toBe(401);
  });
});
