import { Calendar, Play } from "lucide-react";
import { PriorityBadge, StatusBadge } from "../common/StatusBadge";
import { formatDate } from "../../utils/formatters";

const NewTask = ({ data, onAccept, isUpdating }) => {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-zinc-900 p-5 shadow-lg">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200">
            {data.category}
          </span>
          <div className="flex items-center gap-1.5">
            <PriorityBadge priority={data.priority} />
            <StatusBadge status="new" />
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
            <Calendar className="h-3.5 w-3.5 text-amber-400" />
            Due: {formatDate(data.dueDate)}
          </span>
        </div>
      </div>

      <div className="mt-5 border-t border-zinc-800 pt-4">
        <button
          type="button"
          disabled={isUpdating}
          onClick={() => onAccept(data._id)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-50"
        >
          <Play className="h-4 w-4" />
          {isUpdating ? "Accepting..." : "Accept Task"}
        </button>
      </div>
    </article>
  );
};

export default NewTask;
