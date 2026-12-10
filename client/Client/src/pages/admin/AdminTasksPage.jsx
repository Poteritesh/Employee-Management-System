import { useCallback, useEffect, useState } from "react";
import { Edit2, Eye, Plus, Search, Trash2 } from "lucide-react";
import SidebarLayout from "../../components/common/SidebarLayout";
import CreateTask from "../../components/other/CreateTask";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";
import { TableSkeleton } from "../../components/common/Skeleton";
import { PriorityBadge, StatusBadge } from "../../components/common/StatusBadge";
import { taskService } from "../../services/taskService";
import { employeeService } from "../../services/employeeService";
import { getApiErrorMessage } from "../../services/api";
import { useToast } from "../../hooks/useToast";
import { formatDate, formatDateTime } from "../../utils/formatters";

export default function AdminTasksPage() {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [employeeFilter, setEmployeeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [dueDateFrom, setDueDateFrom] = useState("");
  const [dueDateTo, setDueDateTo] = useState("");
  const [page, setPage] = useState(1);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [detailTask, setDetailTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskService.list({
        page,
        limit: 10,
        search: search.trim() || undefined,
        assignedTo: employeeFilter || undefined,
        status: statusFilter,
        priority: priorityFilter,
        category: categoryFilter.trim() || undefined,
        dueDateFrom: dueDateFrom || undefined,
        dueDateTo: dueDateTo || undefined,
      });
      setTasks(data.tasks || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load tasks"));
    } finally {
      setLoading(false);
    }
  }, [
    page,
    search,
    employeeFilter,
    statusFilter,
    priorityFilter,
    categoryFilter,
    dueDateFrom,
    dueDateTo,
    toast,
  ]);

  useEffect(() => {
    let active = true;
    employeeService
      .list({ limit: 100 })
      .then((data) => {
        if (active) setEmployees(data.employees || []);
      })
      .catch((err) => {
        if (active) {
          toast.error(getApiErrorMessage(err, "Failed to load employees list"));
        }
      });
    return () => {
      active = false;
    };
  }, [toast]);

  useEffect(() => {
    let active = true;
    taskService
      .list({
        page,
        limit: 10,
        search: search.trim() || undefined,
        assignedTo: employeeFilter || undefined,
        status: statusFilter,
        priority: priorityFilter,
        category: categoryFilter.trim() || undefined,
        dueDateFrom: dueDateFrom || undefined,
        dueDateTo: dueDateTo || undefined,
      })
      .then((data) => {
        if (active) {
          setTasks(data.tasks || []);
          setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
        }
      })
      .catch((err) => {
        if (active) {
          toast.error(getApiErrorMessage(err, "Failed to load tasks"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    page,
    search,
    employeeFilter,
    statusFilter,
    priorityFilter,
    categoryFilter,
    dueDateFrom,
    dueDateTo,
    toast,
  ]);

  const handleDeleteTask = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await taskService.remove(deleteTarget._id);
      toast.success("Task deleted successfully");
      setDeleteTarget(null);
      await loadTasks();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to delete task"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <SidebarLayout title="Task Management">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">All Assigned Tasks</h2>
            <p className="text-sm text-zinc-400">
              Create, assign, filter, edit, and review task progress
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setTaskModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Create Task
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, description..."
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by employee"
            value={employeeFilter}
            onChange={(e) => {
              setEmployeeFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="">All Employees</option>
            {employees.map((emp) => (
              <option key={emp._id} value={emp._id}>
                {emp.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <input
            type="text"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Category..."
            aria-label="Filter by category"
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />

          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
            <label htmlFor="due-from" className="text-xs text-zinc-400">
              Due From:
            </label>
            <input
              id="due-from"
              type="date"
              value={dueDateFrom}
              onChange={(e) => {
                setDueDateFrom(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
            <label htmlFor="due-to" className="text-xs text-zinc-400">
              To:
            </label>
            <input
              id="due-to"
              type="date"
              value={dueDateTo}
              onChange={(e) => {
                setDueDateTo(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : tasks.length === 0 ? (
          <EmptyState
            title="No tasks found"
            description="Assign a new task or adjust your filter criteria."
          />
        ) : (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                    <th className="py-3 pr-4">Task</th>
                    <th className="py-3 px-3">Assignee</th>
                    <th className="py-3 px-3">Priority</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Due Date</th>
                    <th className="py-3 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {tasks.map((task) => (
                    <tr key={task._id} className="hover:bg-zinc-800/30">
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-white">{task.title}</p>
                        <p className="text-xs text-zinc-400">{task.category}</p>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="text-zinc-200">
                          {task.assignedTo?.name || "Unassigned"}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {task.assignedTo?.employeeId || ""}
                        </p>
                      </td>
                      <td className="py-3.5 px-3">
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td className="py-3.5 px-3">
                        <StatusBadge status={task.status} />
                      </td>
                      <td className="py-3.5 px-3 text-zinc-300">
                        {formatDate(task.dueDate)}
                      </td>
                      <td className="py-3.5 pl-3">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailTask(task)}
                            title="Inspect task details"
                            aria-label={`Inspect ${task.title}`}
                            className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 text-zinc-300 hover:bg-zinc-700 hover:text-white"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTask(task);
                              setTaskModalOpen(true);
                            }}
                            title="Edit task"
                            aria-label={`Edit ${task.title}`}
                            className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 text-zinc-300 hover:bg-zinc-700 hover:text-white"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(task)}
                            title="Delete task"
                            aria-label={`Delete ${task.title}`}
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

      <Modal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title={editingTask ? "Edit Task" : "Create & Assign New Task"}
        size="lg"
      >
        <CreateTask
          employees={employees}
          initialTask={editingTask}
          onCancel={() => setTaskModalOpen(false)}
          onSuccess={() => {
            setTaskModalOpen(false);
            loadTasks();
          }}
        />
      </Modal>

      <Modal
        isOpen={Boolean(detailTask)}
        onClose={() => setDetailTask(null)}
        title={detailTask?.title || "Task Details"}
      >
        {detailTask && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={detailTask.status} />
              <PriorityBadge priority={detailTask.priority} />
              <span className="rounded-md bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-300">
                {detailTask.category}
              </span>
            </div>
            <p className="leading-relaxed text-zinc-300">
              {detailTask.description}
            </p>
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-xs">
              <div>
                <p className="text-zinc-500">Assigned To</p>
                <p className="mt-0.5 font-medium text-white">
                  {detailTask.assignedTo?.name || "—"}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Assigned Date</p>
                <p className="mt-0.5 font-medium text-white">
                  {formatDate(detailTask.taskDate)}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Due Date</p>
                <p className="mt-0.5 font-medium text-white">
                  {formatDate(detailTask.dueDate)}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Completed At</p>
                <p className="mt-0.5 font-medium text-white">
                  {formatDateTime(detailTask.completedAt)}
                </p>
              </div>
            </div>
            {detailTask.status === "failed" && (
              <div className="rounded-xl border border-red-500/30 bg-red-950/40 p-3.5 text-xs text-red-200">
                <p className="font-semibold text-red-300">Failure Reason</p>
                <p className="mt-1">
                  {detailTask.failureReason || "No reason recorded"}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteTask}
        isLoading={deleting}
        title="Delete Task"
        message={`Permanently delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmText="Delete Task"
      />
    </SidebarLayout>
  );
}
