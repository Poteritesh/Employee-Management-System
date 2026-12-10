import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import SidebarLayout from "../common/SidebarLayout";
import TaskListNumber from "../other/TaskListNumber";
import TaskList from "../TaskList/TaskList";
import { CardSkeleton, TableSkeleton } from "../common/Skeleton";
import { dashboardService } from "../../services/dashboardService";
import { taskService } from "../../services/taskService";
import { getApiErrorMessage } from "../../services/api";
import { useToast } from "../../hooks/useToast";

const EmployeeDashboard = () => {
  const toast = useToast();
  const [summary, setSummary] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEmployeeData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [dashRes, tasksRes] = await Promise.all([
        dashboardService.getEmployeeDashboard(),
        taskService.list({ limit: 12 }),
      ]);
      setSummary(dashRes.summary);
      setTasks(tasksRes.tasks || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load your dashboard"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      dashboardService.getEmployeeDashboard(),
      taskService.list({ limit: 12 }),
    ])
      .then(([dashRes, tasksRes]) => {
        if (active) {
          setSummary(dashRes.summary);
          setTasks(tasksRes.tasks || []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Failed to load your dashboard"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStatusUpdate = async (taskId, payload) => {
    try {
      const res = await taskService.updateStatus(taskId, payload);
      toast.success(res.message || "Task status updated");
      await loadEmployeeData();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to update task status"));
    }
  };

  return (
    <SidebarLayout title="Employee Dashboard">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">Your Task Workspace</h2>
            <p className="text-sm text-zinc-400">
              Accept new assignments and track your active and completed work
            </p>
          </div>
          <Link
            to="/employee/tasks"
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
          >
            Filter & Search All Tasks →
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/40 bg-red-950/50 p-4 text-sm text-red-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={loadEmployeeData}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <>
            <CardSkeleton count={5} />
            <TableSkeleton rows={4} />
          </>
        ) : (
          <>
            <TaskListNumber summary={summary} />
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-white">
                  Assigned Tasks
                </h3>
                <Link
                  to="/employee/history"
                  className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
                >
                  View Task History →
                </Link>
              </div>
              <TaskList tasks={tasks} onStatusUpdate={handleStatusUpdate} />
            </section>
          </>
        )}
      </div>
    </SidebarLayout>
  );
};

export default EmployeeDashboard;
