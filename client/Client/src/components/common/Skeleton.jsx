export function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-28 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5"
        >
          <div className="h-3 w-24 rounded bg-zinc-800" />
          <div className="mt-4 h-7 w-14 rounded bg-zinc-800" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-12 animate-pulse rounded-lg bg-zinc-800/70"
        />
      ))}
    </div>
  );
}
