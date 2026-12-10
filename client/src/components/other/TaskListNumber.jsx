import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Sparkles,
} from "lucide-react";

const CARDS = [
  {
    key: "totalTasks",
    label: "Total Assigned",
    icon: ClipboardList,
    accent: "border-zinc-700 bg-zinc-900/90 text-white",
    iconClass: "bg-zinc-800 text-zinc-300",
  },
  {
    key: "newTasks",
    label: "New Tasks",
    icon: Sparkles,
    accent: "border-amber-500/30 bg-amber-500/10 text-amber-200",
    iconClass: "bg-amber-500/20 text-amber-300",
  },
  {
    key: "activeTasks",
    label: "Active Tasks",
    icon: Clock,
    accent: "border-sky-500/30 bg-sky-500/10 text-sky-200",
    iconClass: "bg-sky-500/20 text-sky-300",
  },
  {
    key: "completedTasks",
    label: "Completed",
    icon: CheckCircle2,
    accent: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
    iconClass: "bg-emerald-500/20 text-emerald-300",
  },
  {
    key: "failedTasks",
    label: "Failed",
    icon: AlertTriangle,
    accent: "border-red-500/30 bg-red-500/10 text-red-200",
    iconClass: "bg-red-500/20 text-red-300",
  },
];

const TaskListNumber = ({ summary }) => {
  const counts = summary || {
    totalTasks: 0,
    newTasks: 0,
    activeTasks: 0,
    completedTasks: 0,
    failedTasks: 0,
  };

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {CARDS.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.key}
            className={`rounded-2xl border p-4 transition ${card.accent}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-300">
                {card.label}
              </span>
              <div className={`rounded-lg p-2 ${card.iconClass}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-white">
              {counts[card.key] ?? 0}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default TaskListNumber;
