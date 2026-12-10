import { AlertTriangle, Calendar } from "lucide-react";
import { PriorityBadge, StatusBadge } from "../common/StatusBadge";
import { formatDate } from "../../utils/formatters";

const FailedTask = ({ data }) => {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-red-500/30 bg-zinc-900 p-5 shadow-lg">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200">
            {data.category}
          </span>
          <div className="flex items-center gap-1.5">
            <PriorityBadge priority={data.priority} />
            <StatusBadge status="failed" />
          </div>
        </div>

        <h3 className="mt-3 text-lg font-semibold text-white">{data.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          {data.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-4 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            Assigned: {formatDate(data.taskDate)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-red-400" />
            Due: {formatDate(data.dueDate)}
          </span>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-xs text-red-200">
        <div className="flex items-center gap-1.5 font-semibold text-red-300">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>Failure Reason</span>
        </div>
        <p className="mt-1 text-red-100/90">
          {data.failureReason || "No reason provided"}
        </p>
      </div>
    </article>
  );
};

export default FailedTask;
