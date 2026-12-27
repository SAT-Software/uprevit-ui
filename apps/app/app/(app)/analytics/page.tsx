"use client";

import { Alert02Icon } from "@hugeicons/core-free-icons";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@uprevit/ui/lib/utils";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { AnalyticsBlockingTabsChart } from "@/features/workspace/analytics/AnalyticsBlockingTabsChart";
import { AnalyticsCreatedReleasedChart } from "@/features/workspace/analytics/AnalyticsCreatedReleasedChart";
import { AnalyticsDepartmentsChart } from "@/features/workspace/analytics/AnalyticsDepartmentsChart";
import { AnalyticsDueCalendarChart } from "@/features/workspace/analytics/AnalyticsDueCalendarChart";
import { AnalyticsFilterBar } from "@/features/workspace/analytics/AnalyticsFilterBar";
import { AnalyticsPipelineChart } from "@/features/workspace/analytics/AnalyticsPipelineChart";
import { AnalyticsStagesChart } from "@/features/workspace/analytics/AnalyticsStagesChart";
import { PanelState } from "@/components/common/PanelState";
import { AnalyticsStatsGrid } from "@/features/workspace/analytics/AnalyticsStatsGrid";
import {
  analyticsSearchParams,
  useGetAnalytics,
} from "@/hooks/analytics/useGetAnalytics";
import type { AnalyticsFilters } from "@/types/analytics";

export default function AnalyticsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters: AnalyticsFilters = {
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    departmentId: searchParams.get("departmentId") ?? undefined,
    projectId: searchParams.get("projectId") ?? undefined,
  };
  const { data, isPending, isError, isPlaceholderData, refetch } =
    useGetAnalytics(filters);
  const isLoading = isPending && !data;

  const setFilters = (next: AnalyticsFilters) => {
    const query = analyticsSearchParams(next).toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <header className="relative flex shrink-0 flex-col gap-4 overflow-hidden border-b border-separator px-5 pt-5 pb-[18px] lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div className="relative flex min-w-0 flex-col gap-1.5">
          <h1 className="font-sans text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
            Analytics
          </h1>
          <p className="text-[15px] leading-[22px] text-muted-foreground">
            See where products sit in the pipeline, what is due, what blocks
            submission, and who reviews wait on.
          </p>
        </div>
        <div className="relative shrink-0">
          <AnalyticsFilterBar filters={filters} onChange={setFilters} />
        </div>
      </header>

      {isError && !data ? (
        <div className="flex flex-1 p-5">
          <div className={cn(WORKSPACE_PANEL_CLASS, "flex flex-1")}>
            <PanelState
              icon={Alert02Icon}
              tone="error"
              title="Failed to load analytics"
              description="Something went wrong fetching workspace metrics."
              onRetry={() => refetch()}
            />
          </div>
        </div>
      ) : (
        <div
          aria-busy={isLoading || isPlaceholderData}
          className={cn(
            "@container flex flex-col gap-3.5 p-5 transition-opacity duration-200 ease-out",
            isPlaceholderData && "pointer-events-none opacity-60",
          )}
        >
          <AnalyticsStatsGrid data={data} filters={filters} isLoading={isLoading} />
          <AnalyticsPipelineChart
            data={data?.pipeline}
            filters={filters}
            isLoading={isLoading}
          />
          <AnalyticsDueCalendarChart
            data={data?.due_calendar}
            filters={filters}
            isLoading={isLoading}
          />
          <div className="grid grid-cols-1 gap-3.5 @4xl:grid-cols-3">
            <AnalyticsCreatedReleasedChart
              className="@4xl:col-span-2"
              data={data?.created_vs_released}
              filters={filters}
              isLoading={isLoading}
            />
            <AnalyticsBlockingTabsChart
              data={data?.incomplete_tabs}
              draftCount={data?.draft_count}
              filters={filters}
              isLoading={isLoading}
            />
          </div>
          {(data?.stages?.length ?? 0) > 1 ? (
            <AnalyticsStagesChart data={data?.stages} filters={filters} isLoading={isLoading} />
          ) : null}
          <AnalyticsDepartmentsChart
            data={data?.departments}
            isLoading={isLoading}
          />
        </div>
      )}
    </div>
  );
}
