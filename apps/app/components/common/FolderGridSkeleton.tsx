import { Skeleton } from "@uprevit/ui/components/ui/skeleton";

export function FolderGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      <span role="status" className="sr-only">
        Loading…
      </span>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex flex-col items-center rounded-xl px-2.5 pt-4 pb-3.5"
        >
          <Skeleton className="h-[60px] w-[72px] rounded-lg" />
          <div className="mt-2.5 flex flex-col items-center gap-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}
