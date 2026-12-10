import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AccountStatusBadge } from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";

const AllTask = ({ employeePerformance = [] }) => {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return employeePerformance;
    return employeePerformance.filter(
      (emp) =>
        emp.name?.toLowerCase().includes(query) ||
        emp.email?.toLowerCase().includes(query) ||
        emp.employeeId?.toLowerCase().includes(query) ||
        emp.department?.toLowerCase().includes(query),
    );
  }, [employeePerformance, search]);

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-white">
            Employee Performance Overview
          </h2>
          <p className="text-xs text-zinc-400">
            Live task breakdown derived from assigned task records
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter employees..."
            aria-label="Filter employee performance"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching employees"
          description="No employee records match your search query."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                <th className="py-3 pr-4">Employee</th>
                <th className="py-3 px-3">Department</th>
                <th className="py-3 px-3">Account</th>
                <th className="py-3 px-3 text-center">New</th>
                <th className="py-3 px-3 text-center">Active</th>
                <th className="py-3 px-3 text-center">Completed</th>
                <th className="py-3 px-3 text-center">Failed</th>
                <th className="py-3 pl-3 text-right">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {filtered.map((emp) => (
                <tr key={emp._id} className="hover:bg-zinc-800/30">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-white">{emp.name}</p>
                    <p className="text-xs text-zinc-400">
                      {emp.employeeId || "—"} • {emp.email}
                    </p>
                  </td>
                  <td className="py-3 px-3 text-zinc-300">
                    {emp.department || "—"}
                  </td>
                  <td className="py-3 px-3">
                    <AccountStatusBadge isActive={emp.isActive} />
                  </td>
                  <td className="py-3 px-3 text-center font-semibold text-amber-300">
                    {emp.taskCount?.new ?? 0}
                  </td>
                  <td className="py-3 px-3 text-center font-semibold text-sky-300">
                    {emp.taskCount?.active ?? 0}
                  </td>
                  <td className="py-3 px-3 text-center font-semibold text-emerald-300">
                    {emp.taskCount?.completed ?? 0}
                  </td>
                  <td className="py-3 px-3 text-center font-semibold text-red-300">
                    {emp.taskCount?.failed ?? 0}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${emp.completionRate ?? 0}%` }}
                        />
                      </div>
                      <span className="w-9 text-xs font-medium text-zinc-300">
                        {emp.completionRate ?? 0}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default AllTask;
