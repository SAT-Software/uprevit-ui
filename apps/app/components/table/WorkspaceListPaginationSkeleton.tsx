"use client";

import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";

export function WorkspaceListPaginationSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-11 w-full items-center justify-between gap-3 border-t border-separator px-4",
        className,
      )}
    >
      <Skeleton className="h-4 w-36" />
      <div className="flex items-center gap-2">
        <Skeleton className="size-7 rounded-sm" />
        <Skeleton className="size-7 rounded-sm" />
        <Skeleton className="mx-1 h-4 w-8" />
        <Skeleton className="size-7 rounded-sm" />
        <Skeleton className="size-7 rounded-sm" />
      </div>
    </div>
  );
}
