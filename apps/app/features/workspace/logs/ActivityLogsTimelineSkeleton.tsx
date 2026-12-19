"use client";

import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";

type ActivityLogsTimelineSkeletonProps = {
  className?: string;
  itemCount?: number;
};

function ActivityLogTimelineItemSkeleton({
  showDiff,
}: {
  showDiff?: boolean;
}) {
  return (
    <div className="px-5 py-4">
      <div className="flex items-start gap-3">
        <Skeleton className="size-8 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2 pt-0.5">
          <div className="flex items-start justify-between gap-3">
            <Skeleton className="h-4 w-3/4 max-w-xs" />
            <Skeleton className="h-3.5 w-14 shrink-0" />
          </div>
          {showDiff ? (
            <div className="rounded-lg border border-stroke-primary bg-subtle p-3">
              <div className="space-y-2.5">
                <div className="space-y-1.5">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-3 w-4/5" />
                </div>
                <div className="space-y-1.5">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-3/5" />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ActivityLogsTimelineSkeleton({
  className,
  itemCount = 4,
}: ActivityLogsTimelineSkeletonProps) {
  return (
    <div className={cn("divide-y divide-stroke-primary", className)}>
      {Array.from({ length: itemCount }).map((_, index) => (
        <ActivityLogTimelineItemSkeleton
          key={index}
          showDiff={index === 0}
        />
      ))}
    </div>
  );
}
