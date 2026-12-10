import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import SidebarLayout from "../../components/common/SidebarLayout";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";
import { TableSkeleton } from "../../components/common/Skeleton";
import { PriorityBadge, StatusBadge } from "../../components/common/StatusBadge";
import { taskService } from "../../services/taskService";
import { getApiErrorMessage } from "../../services/api";
import { useToast } from "../../hooks/useToast";
import { formatDate, formatDateTime } from "../../utils/formatters";

export default function EmployeeHistoryPage() {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [statusFilter, setStatusFilter] = useState("completed");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    taskService
      .list({
        page,
        limit: 10,
        status: statusFilter,
        search: search.trim() || undefined,
      })
      .then((data) => {
        if (active) {
          setTasks(data.tasks || []);
          setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
        }
      })
      .catch((err) => {
        if (active) {
          toast.error(getApiErrorMessage(err, "Failed to load task history"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, statusFilter, search, toast]);

  return (
    <SidebarLayout title="Task History">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-white">Task History</h2>
          <p className="text-sm text-zinc-400">
            Review your completed work and past failed tasks with reasons
          </p>
        </div>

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
              placeholder="Search history..."
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            {["completed", "failed", "all"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
                  statusFilter === st
                    ? "bg-emerald-600 text-white"
                    : "border border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={5} />
        ) : tasks.length === 0 ? (
          <EmptyState
            title="No history records"
            description="No tasks match the selected history filter."
          />
        ) : (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                    <th className="py-3 pr-4">Task</th>
                    <th className="py-3 px-3">Priority</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Due Date</th>
                    <th className="py-3 pl-3">Outcome Details</th>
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
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td className="py-3.5 px-3">
                        <StatusBadge status={task.status} />
                      </td>
                      <td className="py-3.5 px-3 text-zinc-300">
                        {formatDate(task.dueDate)}
                      </td>
                      <td className="py-3.5 pl-3 text-xs text-zinc-300">
                        {task.status === "completed" &&
                          `Completed ${formatDateTime(task.completedAt)}`}
                        {task.status === "failed" &&
                          `Reason: ${task.failureReason || "N/A"}`}
                        {(task.status === "new" || task.status === "active") &&
                          "In workflow"}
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
    </SidebarLayout>
  );
}
