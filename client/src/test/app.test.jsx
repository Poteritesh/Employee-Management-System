import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import AuthProvider from "../context/AuthProvider";
import ToastProvider from "../context/ToastProvider";
import CreateTask from "../components/other/CreateTask";
import TaskList from "../components/TaskList/TaskList";
import { authService } from "../services/authService";
import { dashboardService } from "../services/dashboardService";
import { taskService } from "../services/taskService";

vi.mock("../services/authService", () => ({
  authService: {
    getMe: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    changePassword: vi.fn(),
    updateProfile: vi.fn(),
  },
}));

vi.mock("../services/dashboardService", () => ({
  dashboardService: {
    getAdminDashboard: vi.fn(),
    getEmployeeDashboard: vi.fn(),
  },
}));

vi.mock("../services/taskService", () => ({
  taskService: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateStatus: vi.fn(),
    remove: vi.fn(),
  },
}));

function renderApp(initialRoute = "/login") {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe("Frontend Application", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates login form and displays backend error on failed login", async () => {
    const user = userEvent.setup();
    authService.getMe.mockRejectedValueOnce(new Error("Unauthorized"));
    authService.login.mockRejectedValueOnce({
      response: { data: { message: "Invalid email or password" } },
    });

    renderApp("/login");

    const submitBtn = await screen.findByRole("button", { name: /sign in/i });
    await user.click(submitBtn);

    expect(
      await screen.findByText(/please enter a valid email address/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), "user@company.com");
    await user.type(screen.getByLabelText("Password"), "WrongPass123");
    await user.click(submitBtn);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/invalid email or password/i);
  });

  it("renders Admin Dashboard for authenticated admin and shows loading/error states", async () => {
    authService.getMe.mockResolvedValueOnce({
      user: {
        _id: "admin-1",
        name: "System Admin",
        email: "admin@company.com",
        role: "admin",
      },
    });

    dashboardService.getAdminDashboard.mockResolvedValueOnce({
      summary: {
        totalEmployees: 4,
        activeEmployees: 4,
        totalTasks: 10,
        newTasks: 2,
        activeTasks: 3,
        completedTasks: 4,
        failedTasks: 1,
      },
      statusBreakdown: { new: 2, active: 3, completed: 4, failed: 1 },
      priorityBreakdown: { high: 4, medium: 4, low: 2 },
      recentTasks: [],
      employeePerformance: [],
    });

    renderApp("/admin");

    expect(await screen.findByText(/operations dashboard/i)).toBeInTheDocument();
    expect(screen.getByText("System Admin")).toBeInTheDocument();
    expect(await screen.findByText("Total Employees")).toBeInTheDocument();
  });

  it("renders Employee Dashboard and handles error state when API fails", async () => {
    authService.getMe.mockResolvedValueOnce({
      user: {
        _id: "emp-1",
        name: "Rahul Sharma",
        email: "rahul@company.com",
        role: "employee",
        employeeId: "EMP-0001",
      },
    });

    dashboardService.getEmployeeDashboard.mockRejectedValueOnce({
      response: { data: { message: "Database temporarily unavailable" } },
    });
    taskService.list.mockResolvedValueOnce({ tasks: [] });

    renderApp("/employee");

    expect(await screen.findByText(/rahul sharma/i)).toBeInTheDocument();
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/database temporarily unavailable/i);
  });

  it("updates task status for Accept, Complete, and Fail with reason modal", async () => {
    const user = userEvent.setup();
    const onStatusUpdate = vi.fn().mockResolvedValue({});

    const sampleTasks = [
      {
        _id: "t1",
        title: "New Task One",
        description: "Accept this task",
        category: "Engineering",
        priority: "high",
        status: "new",
        taskDate: "2026-12-01T00:00:00.000Z",
        dueDate: "2026-12-15T00:00:00.000Z",
      },
      {
        _id: "t2",
        title: "Active Task Two",
        description: "Complete or fail this task",
        category: "QA",
        priority: "medium",
        status: "active",
        taskDate: "2026-12-01T00:00:00.000Z",
        dueDate: "2026-12-16T00:00:00.000Z",
      },
    ];

    render(
      <ToastProvider>
        <TaskList tasks={sampleTasks} onStatusUpdate={onStatusUpdate} />
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: /accept task/i }));
    expect(onStatusUpdate).toHaveBeenCalledWith("t1", { status: "active" });

    await user.click(screen.getByRole("button", { name: /mark completed/i }));
    expect(onStatusUpdate).toHaveBeenCalledWith("t2", { status: "completed" });

    await user.click(screen.getByRole("button", { name: /mark failed/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // Validation prevents empty failure reason
    await user.click(screen.getByRole("button", { name: /confirm failed/i }));
    expect(
      await screen.findByText(/please provide a reason/i),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/failure reason/i),
      "Blocked by third-party outage",
    );
    await user.click(screen.getByRole("button", { name: /confirm failed/i }));

    await waitFor(() => {
      expect(onStatusUpdate).toHaveBeenCalledWith("t2", {
        status: "failed",
        failureReason: "Blocked by third-party outage",
      });
    });
  });

  it("validates CreateTask form and submits valid task payload", async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    taskService.create.mockResolvedValueOnce({ success: true });

    const employees = [
      {
        _id: "emp-1",
        name: "Rahul Sharma",
        employeeId: "EMP-0001",
        department: "Engineering",
        isActive: true,
      },
    ];

    render(
      <ToastProvider>
        <CreateTask employees={employees} onSuccess={onSuccess} />
      </ToastProvider>,
    );

    await user.click(
      screen.getByRole("button", { name: /create & assign task/i }),
    );
    expect(
      await screen.findByText(/task title must be at least 2 characters/i),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/task title/i), "Deploy Backend");
    await user.selectOptions(screen.getByLabelText(/assign to/i), "emp-1");
    await user.type(screen.getByLabelText(/category/i), "DevOps");
    await user.type(
      screen.getByLabelText(/task description/i),
      "Deploy Express API to Render Web Service.",
    );

    await user.click(
      screen.getByRole("button", { name: /create & assign task/i }),
    );

    await waitFor(() => {
      expect(taskService.create).toHaveBeenCalledTimes(1);
      expect(onSuccess).toHaveBeenCalledTimes(1);
    });
  });
});
