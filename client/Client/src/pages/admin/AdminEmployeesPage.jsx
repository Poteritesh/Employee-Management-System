import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Edit2,
  Eye,
  KeyRound,
  Plus,
  Power,
  Search,
  Trash2,
} from "lucide-react";
import SidebarLayout from "../../components/common/SidebarLayout";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";
import { TableSkeleton } from "../../components/common/Skeleton";
import {
  AccountStatusBadge,
  PriorityBadge,
  StatusBadge,
} from "../../components/common/StatusBadge";
import { employeeService } from "../../services/employeeService";
import { getApiErrorMessage } from "../../services/api";
import { useToast } from "../../hooks/useToast";
import { formatDate } from "../../utils/formatters";

const createEmpSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Valid email required"),
  department: z.string().trim().min(2, "Department is required"),
  designation: z.string().trim().min(2, "Designation is required"),
  phone: z.string().trim().max(25).optional().default(""),
  password: z
    .string()
    .min(8, "Initial password must be at least 8 characters"),
});

const editEmpSchema = createEmpSchema.omit({ password: true });

const resetPwSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
});

function EmployeeFormModal({ isOpen, onClose, editingEmployee, onSuccess }) {
  const toast = useToast();
  const isEditing = Boolean(editingEmployee);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(isEditing ? editEmpSchema : createEmpSchema),
    defaultValues: {
      name: editingEmployee?.name || "",
      email: editingEmployee?.email || "",
      department: editingEmployee?.department || "",
      designation: editingEmployee?.designation || "",
      phone: editingEmployee?.phone || "",
      password: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        name: editingEmployee?.name || "",
        email: editingEmployee?.email || "",
        department: editingEmployee?.department || "",
        designation: editingEmployee?.designation || "",
        phone: editingEmployee?.phone || "",
        password: "",
      });
    }
  }, [isOpen, editingEmployee, reset]);

  const onSubmit = async (values) => {
    try {
      if (isEditing) {
        await employeeService.update(editingEmployee._id, values);
        toast.success("Employee details updated");
      } else {
        await employeeService.create(values);
        toast.success("Employee created with unique ID");
      }
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to save employee"));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Employee" : "Add New Employee"}
      description={
        isEditing
          ? `Updating profile for ${editingEmployee.employeeId}`
          : "A unique Employee ID will be automatically generated."
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="emp-name"
              className="mb-1 block text-xs font-medium text-zinc-300"
            >
              Full Name
            </label>
            <input
              id="emp-name"
              type="text"
              {...register("name")}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="emp-email"
              className="mb-1 block text-xs font-medium text-zinc-300"
            >
              Email Address
            </label>
            <input
              id="emp-email"
              type="email"
              {...register("email")}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="emp-department"
              className="mb-1 block text-xs font-medium text-zinc-300"
            >
              Department
            </label>
            <input
              id="emp-department"
              type="text"
              placeholder="Engineering, QA, Design..."
              {...register("department")}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
            {errors.department && (
              <p className="mt-1 text-xs text-red-400">
                {errors.department.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="emp-designation"
              className="mb-1 block text-xs font-medium text-zinc-300"
            >
              Designation
            </label>
            <input
              id="emp-designation"
              type="text"
              placeholder="Software Engineer..."
              {...register("designation")}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
            {errors.designation && (
              <p className="mt-1 text-xs text-red-400">
                {errors.designation.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="emp-phone"
              className="mb-1 block text-xs font-medium text-zinc-300"
            >
              Phone (optional)
            </label>
            <input
              id="emp-phone"
              type="text"
              {...register("phone")}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {!isEditing && (
            <div>
              <label
                htmlFor="emp-password"
                className="mb-1 block text-xs font-medium text-zinc-300"
              >
                Initial Password
              </label>
              <input
                id="emp-password"
                type="password"
                placeholder="Min 8 characters"
                {...register("password")}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {isSubmitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Employee"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ResetPasswordModal({ employee, isOpen, onClose }) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPwSchema),
    defaultValues: { password: "" },
  });

  const onSubmit = async (values) => {
    try {
      await employeeService.resetPassword(employee._id, values.password);
      toast.success(`Password reset for ${employee.name}`);
      reset();
      onClose();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to reset password"));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Reset Employee Password"
      description={
        employee ? `Set a new password for ${employee.name} (${employee.email}).` : ""
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label
            htmlFor="reset-emp-password"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            New Password
          </label>
          <input
            id="reset-emp-password"
            type="password"
            placeholder="Minimum 8 characters"
            {...register("password")}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
          />
          {errors.password && (
            <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
          )}
        </div>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
          >
            {isSubmitting ? "Resetting..." : "Reset Password"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminEmployeesPage() {
  const toast = useToast();
  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [historyData, setHistoryData] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const data = await employeeService.list({
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: statusFilter,
      });
      setEmployees(data.employees || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load employees"));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, toast]);

  useEffect(() => {
    let active = true;
    employeeService
      .list({
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: statusFilter,
      })
      .then((data) => {
        if (active) {
          setEmployees(data.employees || []);
          setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
        }
      })
      .catch((err) => {
        if (active) {
          toast.error(getApiErrorMessage(err, "Failed to load employees"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, search, statusFilter, toast]);

  const handleToggleStatus = async () => {
    if (!statusTarget) return;
    setActionBusy(true);
    try {
      const nextActive = !statusTarget.isActive;
      await employeeService.updateStatus(statusTarget._id, nextActive);
      toast.success(
        `Account ${nextActive ? "activated" : "deactivated"} for ${statusTarget.name}`,
      );
      setStatusTarget(null);
      await fetchEmployees();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to update employee status"));
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeleteEmployee = async () => {
    if (!deleteTarget) return;
    setActionBusy(true);
    try {
      await employeeService.remove(deleteTarget._id);
      toast.success("Employee deleted successfully");
      setDeleteTarget(null);
      await fetchEmployees();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to delete employee"));
      setDeleteTarget(null);
    } finally {
      setActionBusy(false);
    }
  };

  const handleViewHistory = async (emp) => {
    try {
      const data = await employeeService.getById(emp._id);
      setHistoryData(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load employee history"));
    }
  };

  return (
    <SidebarLayout title="Employee Directory">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">Manage Employees</h2>
            <p className="text-sm text-zinc-400">
              Add staff, manage account status, reset passwords, and inspect task history
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingEmployee(null);
              setFormModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Add Employee
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, ID, dept..."
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by account status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Accounts</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : employees.length === 0 ? (
          <EmptyState
            title="No employees found"
            description="Create your first employee or adjust the search filters."
          />
        ) : (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                    <th className="py-3 pr-4">Employee</th>
                    <th className="py-3 px-3">ID</th>
                    <th className="py-3 px-3">Department & Role</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-center">Tasks</th>
                    <th className="py-3 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {employees.map((emp) => (
                    <tr key={emp._id} className="hover:bg-zinc-800/30">
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-white">{emp.name}</p>
                        <p className="text-xs text-zinc-400">{emp.email}</p>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-zinc-300">
                        {emp.employeeId || "—"}
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="text-zinc-200">{emp.department || "—"}</p>
                        <p className="text-xs text-zinc-400">
                          {emp.designation || "—"}
                        </p>
                      </td>
                      <td className="py-3.5 px-3">
                        <AccountStatusBadge isActive={emp.isActive} />
                      </td>
                      <td className="py-3.5 px-3 text-center text-xs text-zinc-300">
                        {emp.taskCount?.total ?? 0} total (
                        {emp.taskCount?.completed ?? 0} done)
                      </td>
                      <td className="py-3.5 pl-3">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleViewHistory(emp)}
                            title="View task history"
                            aria-label={`View task history for ${emp.name}`}
                            className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 text-zinc-300 hover:bg-zinc-700 hover:text-white"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEmployee(emp);
                              setFormModalOpen(true);
                            }}
                            title="Edit employee"
                            aria-label={`Edit ${emp.name}`}
                            className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 text-zinc-300 hover:bg-zinc-700 hover:text-white"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setResetTarget(emp)}
                            title="Reset password"
                            aria-label={`Reset password for ${emp.name}`}
                            className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 text-amber-300 hover:bg-zinc-700"
                          >
                            <KeyRound className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setStatusTarget(emp)}
                            title={
                              emp.isActive ? "Deactivate account" : "Activate account"
                            }
                            aria-label={`${emp.isActive ? "Deactivate" : "Activate"} ${emp.name}`}
                            className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 text-sky-300 hover:bg-zinc-700"
                          >
                            <Power className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(emp)}
                            title="Delete employee"
                            aria-label={`Delete ${emp.name}`}
                            className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 text-red-400 hover:bg-red-950/60"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      <EmployeeFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        editingEmployee={editingEmployee}
        onSuccess={fetchEmployees}
      />

      <ResetPasswordModal
        employee={resetTarget}
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleToggleStatus}
        isLoading={actionBusy}
        variant={statusTarget?.isActive ? "danger" : "primary"}
        title={
          statusTarget?.isActive ? "Deactivate Employee" : "Activate Employee"
        }
        message={
          statusTarget?.isActive
            ? `Deactivating ${statusTarget?.name} will block them from signing in while preserving their task history.`
            : `Activate ${statusTarget?.name}'s account so they can sign in again?`
        }
        confirmText={statusTarget?.isActive ? "Deactivate" : "Activate"}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteEmployee}
        isLoading={actionBusy}
        title="Delete Employee"
        message={`Are you sure you want to delete ${deleteTarget?.name}? Employees with existing task history cannot be deleted and should be deactivated instead.`}
        confirmText="Delete Employee"
      />

      <Modal
        isOpen={Boolean(historyData)}
        onClose={() => setHistoryData(null)}
        title={
          historyData
            ? `${historyData.employee?.name} — Task History`
            : "Task History"
        }
        description={
          historyData
            ? `${historyData.employee?.employeeId} • ${historyData.employee?.department} • ${historyData.employee?.designation}`
            : ""
        }
        size="lg"
      >
        {historyData && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-center">
                <p className="text-xs text-zinc-400">New</p>
                <p className="text-lg font-bold text-amber-300">
                  {historyData.employee?.taskCount?.new ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-center">
                <p className="text-xs text-zinc-400">Active</p>
                <p className="text-lg font-bold text-sky-300">
                  {historyData.employee?.taskCount?.active ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-center">
                <p className="text-xs text-zinc-400">Completed</p>
                <p className="text-lg font-bold text-emerald-300">
                  {historyData.employee?.taskCount?.completed ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-center">
                <p className="text-xs text-zinc-400">Failed</p>
                <p className="text-lg font-bold text-red-300">
                  {historyData.employee?.taskCount?.failed ?? 0}
                </p>
              </div>
            </div>

            {!historyData.tasks?.length ? (
              <EmptyState
                title="No tasks assigned yet"
                description="This employee has no task history."
              />
            ) : (
              <div className="space-y-2.5">
                {historyData.tasks.map((task) => (
                  <div
                    key={task._id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-white">{task.title}</p>
                      <div className="flex items-center gap-2">
                        <PriorityBadge priority={task.priority} />
                        <StatusBadge status={task.status} />
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      {task.category} • Due {formatDate(task.dueDate)}
                    </p>
                    {task.failureReason && (
                      <p className="mt-2 text-xs text-red-300">
                        Failure Reason: {task.failureReason}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </SidebarLayout>
  );
}
