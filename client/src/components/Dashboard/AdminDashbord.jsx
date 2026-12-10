import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Plus,
  RefreshCw,
  Sparkles,
  Users,
} from "lucide-react";
import SidebarLayout from "../common/SidebarLayout";
import AllTask from "../other/AllTask";
import { CardSkeleton, TableSkeleton } from "../common/Skeleton";
import { PriorityBadge, StatusBadge } from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";
import { dashboardService } from "../../services/dashboardService";
import { getApiErrorMessage } from "../../services/api";
import { formatDate } from "../../utils/formatters";

const SUMMARY_CARDS = [
  {
    key: "totalEmployees",
    label: "Total Employees",
    icon: Users,
    style: "border-zinc-800 bg-zinc-900 text-zinc-100",
    iconStyle: "bg-zinc-800 text-emerald-400",
  },
  {
    key: "totalTasks",
    label: "Total Tasks",
    icon: ClipboardList,
    style: "border-zinc-800 bg-zinc-900 text-zinc-100",
    iconStyle: "bg-zinc-800 text-indigo-400",
  },
  {
    key: "newTasks",
    label: "New Tasks",
    icon: Sparkles,
    style: "border-amber-500/30 bg-amber-500/10 text-amber-100",
    iconStyle: "bg-amber-500/20 text-amber-300",
  },
  {
    key: "activeTasks",
    label: "Active Tasks",
    icon: Clock,
    style: "border-sky-500/30 bg-sky-500/10 text-sky-100",
    iconStyle: "bg-sky-500/20 text-sky-300",
  },
  {
    key: "completedTasks",
    label: "Completed Tasks",
    icon: CheckCircle2,
    style: "border-emerald-500/30 bg-emerald-500/10 text-emerald-100",
    iconStyle: "bg-emerald-500/20 text-emerald-300",
  },
  {
    key: "failedTasks",
    label: "Failed Tasks",
    icon: AlertTriangle,
    style: "border-red-500/30 bg-red-500/10 text-red-100",
    iconStyle: "bg-red-500/20 text-red-300",
  },
];

function DistributionBar({ label, count, total, barClass }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-zinc-300">{label}</span>
        <span className="text-zinc-400">
          {count} ({pct}%)
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
        <div
          className={`h-full rounded-full transition-all ${barClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

const AdminDashbord = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await dashboardService.getAdminDashboard();
      setDashboard(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load admin dashboard"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    dashboardService
      .getAdminDashboard()
      .then((data) => {
        if (active) {
          setDashboard(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Failed to load admin dashboard"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const summary = dashboard?.summary || {};
  const statusBreakdown = dashboard?.statusBreakdown || {};
  const priorityBreakdown = dashboard?.priorityBreakdown || {};
  const totalTasks = summary.totalTasks || 0;

  return (
    <SidebarLayout title="Admin Overview">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">Operations Dashboard</h2>
            <p className="text-sm text-zinc-400">
              Real-time overview of employees, tasks, and completion metrics
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin/employees"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
            >
              <Users className="h-4 w-4" />
              Manage Employees
            </Link>
            <Link
              to="/admin/tasks"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Assign Task
            </Link>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/40 bg-red-950/50 p-4 text-sm text-red-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <>
            <CardSkeleton count={6} />
            <TableSkeleton rows={5} />
          </>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
              {SUMMARY_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.key}
                    className={`rounded-2xl border p-4 ${card.style}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-zinc-300">
                        {card.label}
                      </span>
                      <div className={`rounded-lg p-2 ${card.iconStyle}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>
                    <p className="mt-3 text-2xl font-bold text-white">
                      {summary[card.key] ?? 0}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Charts Derived From Real Database Records */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5">
                <h3 className="text-base font-semibold text-white">
                  Task Status Distribution
                </h3>
                <p className="mb-4 text-xs text-zinc-400">
                  Proportion of tasks across workflow stages
                </p>
                <div className="space-y-4">
                  <DistributionBar
                    label="New"
                    count={statusBreakdown.new ?? 0}
                    total={totalTasks}
                    barClass="bg-amber-400"
                  />
                  <DistributionBar
                    label="Active"
                    count={statusBreakdown.active ?? 0}
                    total={totalTasks}
                    barClass="bg-sky-400"
                  />
                  <DistributionBar
                    label="Completed"
                    count={statusBreakdown.completed ?? 0}
                    total={totalTasks}
                    barClass="bg-emerald-500"
                  />
                  <DistributionBar
                    label="Failed"
                    count={statusBreakdown.failed ?? 0}
                    total={totalTasks}
                    barClass="bg-red-500"
                  />
                </div>
              </section>

              <section className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5">
                <h3 className="text-base font-semibold text-white">
                  Priority Distribution
                </h3>
                <p className="mb-4 text-xs text-zinc-400">
                  Breakdown of all tasks by priority level
                </p>
                <div className="space-y-4">
                  <DistributionBar
                    label="High Priority"
                    count={priorityBreakdown.high ?? 0}
                    total={totalTasks}
                    barClass="bg-rose-500"
                  />
                  <DistributionBar
                    label="Medium Priority"
                    count={priorityBreakdown.medium ?? 0}
                    total={totalTasks}
                    barClass="bg-indigo-500"
                  />
                  <DistributionBar
                    label="Low Priority"
                    count={priorityBreakdown.low ?? 0}
                    total={totalTasks}
                    barClass="bg-zinc-400"
                  />
                </div>
              </section>
            </div>

            {/* Recent Tasks */}
            <section className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Recent Tasks
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Latest assigned tasks across the organization
                  </p>
                </div>
                <Link
                  to="/admin/tasks"
                  className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
                >
                  View all tasks →
                </Link>
              </div>

              {!dashboard?.recentTasks?.length ? (
                <EmptyState
                  title="No tasks created yet"
                  description="Assign a task to an employee to see recent activity here."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                        <th className="py-2.5 pr-4">Task</th>
                        <th className="py-2.5 px-3">Assignee</th>
                        <th className="py-2.5 px-3">Priority</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 pl-3 text-right">Due Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                      {dashboard.recentTasks.map((task) => (
                        <tr key={task._id} className="hover:bg-zinc-800/30">
                          <td className="py-3 pr-4">
                            <p className="font-medium text-white">{task.title}</p>
                            <p className="text-xs text-zinc-400">{task.category}</p>
                          </td>
                          <td className="py-3 px-3 text-zinc-300">
                            {task.assignedTo?.name || "Unassigned"}
                          </td>
                          <td className="py-3 px-3">
                            <PriorityBadge priority={task.priority} />
                          </td>
                          <td className="py-3 px-3">
                            <StatusBadge status={task.status} />
                          </td>
                          <td className="py-3 pl-3 text-right text-zinc-400">
                            {formatDate(task.dueDate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Employee Performance */}
            <AllTask employeePerformance={dashboard?.employeePerformance || []} />
          </>
        )}
      </div>
    </SidebarLayout>
  );
};

export default AdminDashbord;
