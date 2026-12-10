import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import SidebarLayout from "../../components/common/SidebarLayout";
import TaskList from "../../components/TaskList/TaskList";
import Pagination from "../../components/common/Pagination";
import { TableSkeleton } from "../../components/common/Skeleton";
import { taskService } from "../../services/taskService";
import { getApiErrorMessage } from "../../services/api";
import { useToast } from "../../hooks/useToast";

export default function EmployeeTasksPage() {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskService.list({
        page,
        limit: 9,
        search: search.trim() || undefined,
        status: statusFilter,
        priority: priorityFilter,
      });
      setTasks(data.tasks || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load your tasks"));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, priorityFilter, toast]);

  useEffect(() => {
    let active = true;
    taskService
      .list({
        page,
        limit: 9,
        search: search.trim() || undefined,
        status: statusFilter,
        priority: priorityFilter,
      })
      .then((data) => {
        if (active) {
          setTasks(data.tasks || []);
          setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
        }
      })
      .catch((err) => {
        if (active) {
          toast.error(getApiErrorMessage(err, "Failed to load your tasks"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, search, statusFilter, priorityFilter, toast]);

  const handleStatusUpdate = async (taskId, payload) => {
    try {
      const res = await taskService.updateStatus(taskId, payload);
      toast.success(res.message || "Task updated");
      await loadTasks();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to update task"));
    }
  };

  return (
    <SidebarLayout title="My Tasks">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-white">Assigned Tasks</h2>
          <p className="text-sm text-zinc-400">
            Search, filter, accept, and complete tasks assigned to you
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search your tasks..."
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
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
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {loading ? (
          <TableSkeleton rows={5} />
        ) : (
          <>
            <TaskList tasks={tasks} onStatusUpdate={handleStatusUpdate} />
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </SidebarLayout>
  );
}
