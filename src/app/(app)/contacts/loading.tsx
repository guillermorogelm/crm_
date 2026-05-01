import { SkeletonList, Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="p-6 space-y-5">
      <div className="space-y-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-3 w-64" />
      </div>
      <Skeleton className="h-20 w-full" />
      <SkeletonList rows={6} />
    </div>
  );
}
