import { Inbox } from "lucide-react";

export default function EmptyState({
  title = "No records found",
  description = "Try adjusting your filters or create a new item.",
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 px-6 py-12 text-center">
      <div className="mb-3 rounded-full bg-zinc-800/80 p-3 text-zinc-400">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-zinc-400">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
