import clsx from "clsx";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={clsx(
        "bg-slate-200/70 rounded animate-pulse",
        className
      )}
    />
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 py-3 px-4 border-t border-slate-100">
      <Skeleton className="h-8 w-8 rounded-full" />
      <Skeleton className="h-3 w-40" />
      <Skeleton className="h-3 w-24 ml-auto" />
      <Skeleton className="h-5 w-20" />
    </div>
  );
}

export function SkeletonList({ rows = 6 }: { rows?: number }) {
  return (
    <div className="card overflow-hidden">
      <div className="bg-slate-50/70 px-4 py-3 border-b border-slate-100">
        <Skeleton className="h-3 w-24" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={clsx("card card-pad space-y-3", className)}>
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-7 w-32" />
      <Skeleton className="h-2 w-full" />
    </div>
  );
}
