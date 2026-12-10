import { Calendar, CheckCircle2, XCircle } from "lucide-react";
import { PriorityBadge, StatusBadge } from "../common/StatusBadge";
import { formatDate } from "../../utils/formatters";

const AcceptTask = ({ data, onComplete, onRequestFail, isUpdating }) => {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-sky-500/30 bg-zinc-900 p-5 shadow-lg">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200">
            {data.category}
          </span>
          <div className="flex items-center gap-1.5">
            <PriorityBadge priority={data.priority} />
            <StatusBadge status="active" />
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
            <Calendar className="h-3.5 w-3.5 text-sky-400" />
            Due: {formatDate(data.dueDate)}
          </span>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2 border-t border-zinc-800 pt-4 sm:flex-row">
        <button
          type="button"
          disabled={isUpdating}
          onClick={() => onComplete(data._id)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
        >
          <CheckCircle2 className="h-4 w-4" />
          {isUpdating ? "Saving..." : "Mark Completed"}
        </button>
        <button
          type="button"
          disabled={isUpdating}
          onClick={() => onRequestFail(data)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-600/90 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
        >
          <XCircle className="h-4 w-4" />
          Mark Failed
        </button>
      </div>
    </article>
  );
};

export default AcceptTask;
