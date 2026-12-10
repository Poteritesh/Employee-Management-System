const STATUS_STYLES = {
  new: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  active: "border-sky-500/30 bg-sky-500/15 text-sky-300",
  completed: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  failed: "border-red-500/30 bg-red-500/15 text-red-300",
};

const PRIORITY_STYLES = {
  low: "border-zinc-600/50 bg-zinc-700/30 text-zinc-300",
  medium: "border-indigo-500/30 bg-indigo-500/15 text-indigo-300",
  high: "border-rose-500/30 bg-rose-500/15 text-rose-300",
};

export function StatusBadge({ status }) {
  const key = (status || "").toLowerCase();
  const label = key ? key.charAt(0).toUpperCase() + key.slice(1) : "Unknown";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[key] || "border-zinc-700 bg-zinc-800 text-zinc-300"}`}
    >
      {label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const key = (priority || "").toLowerCase();
  const label = key ? key.charAt(0).toUpperCase() + key.slice(1) : "Medium";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLES[key] || PRIORITY_STYLES.medium}`}
    >
      {label}
    </span>
  );
}

export function AccountStatusBadge({ isActive }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        isActive
          ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
          : "border-zinc-600/40 bg-zinc-800 text-zinc-400"
      }`}
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}
