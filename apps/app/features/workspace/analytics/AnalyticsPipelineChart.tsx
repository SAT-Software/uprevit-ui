"use client";

import { PanelState } from "@/components/common/PanelState";
import Link from "next/link";
import { Blockchain03Icon } from "@hugeicons/core-free-icons";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import { PIPELINE_STATUSES, STAGE_META } from "@/data/analytics-config";
import {
  ANALYTICS_BAR_LINK_CLASS,
  AnalyticsHoverCard,
  AnalyticsLegendItem,
  AnalyticsPanel,
  AnalyticsSwatch,
  axisTicks,
} from "@/features/workspace/analytics/AnalyticsPrimitives";
import { analyticsDrillHref } from "@/features/workspace/analytics/analyticsLinks";
import type { AnalyticsData, AnalyticsFilters } from "@/types/analytics";

const LOADING_WEIGHTS = [78, 32, 54, 48];

export function AnalyticsPipelineChart({
  data,
  filters,
  isLoading,
}: {
  data?: AnalyticsData["pipeline"];
  filters: AnalyticsFilters;
  isLoading: boolean;
}) {
  const total = data
    ? PIPELINE_STATUSES.reduce((sum, status) => sum + data[status], 0)
    : 0;
  const ticks = axisTicks(total, 5).filter((tick) => tick < total * 0.94);

  return (
    <AnalyticsPanel
      title="Products by status"
      info="How many products are in each status right now. Click a status to see its products."
      aside={
        isLoading ? (
          <Skeleton className="h-3.5 w-24" />
        ) : (
          <span>
            <span className="font-medium text-foreground">{total}</span>{" "}
            {total === 1 ? "product" : "products"}
          </span>
        )
      }
    >
      {!isLoading && !total ? (
        <PanelState
          icon={Blockchain03Icon}
          title="No products yet"
          description="Products appear here once they are created in this scope."
          className="min-h-[124px] py-4"
        />
      ) : (
        <div className="flex flex-col gap-3.5 px-[18px] pt-4 pb-[18px]">
          <div className="flex h-4 flex-wrap items-center gap-x-5 gap-y-1">
            {PIPELINE_STATUSES.map((status) =>
              isLoading ? (
                <Skeleton key={status} className="h-3 w-[74px]" />
              ) : (
                <AnalyticsLegendItem
                  key={status}
                  label={STAGE_META[status].label}
                  swatch={STAGE_META[status].swatch}
                  value={data?.[status] ?? 0}
                />
              ),
            )}
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex h-[34px] w-full items-center gap-[3px]">
              {isLoading
                ? LOADING_WEIGHTS.map((weight, index) => (
                    <Skeleton
                      key={index}
                      className="h-full rounded-sm"
                      style={{ flexGrow: weight, flexBasis: 0 }}
                    />
                  ))
                : PIPELINE_STATUSES.filter((status) => data?.[status]).map(
                    (status) => {
                      const count = data?.[status] ?? 0;
                      return (
                        <AnalyticsHoverCard
                          key={status}
                          footer="Click to list products"
                          trigger={
                            <Link
                              href={analyticsDrillHref(filters, "status", status)}
                              aria-label={`${STAGE_META[status].label}: ${count} products`}
                              className={cn(
                                ANALYTICS_BAR_LINK_CLASS,
                                "h-full min-w-1.5 rounded-sm",
                                STAGE_META[status].swatch,
                              )}
                              style={{ flexGrow: count, flexBasis: 0 }}
                            />
                          }
                        >
                          <div className="flex items-center justify-between gap-4">
                            <span className="flex items-center gap-[7px] text-body-s leading-4 font-semibold text-foreground">
                              <AnalyticsSwatch className={STAGE_META[status].swatch} />
                              {STAGE_META[status].label}
                            </span>
                            <span className="text-label leading-4 font-medium text-muted-foreground tabular-nums">
                              {((count / total) * 100).toFixed(1)}%
                            </span>
                          </div>
                          <p className="font-sans text-h4 leading-6 font-medium text-foreground tabular-nums">
                            {count}{" "}
                            <span className="font-ui text-[12.5px] font-normal text-muted-foreground">
                              {count === 1 ? "product" : "products"}
                            </span>
                          </p>
                        </AnalyticsHoverCard>
                      );
                    },
                  )}
            </div>
            <div
              aria-hidden
              className={cn(
                "relative h-[14px] text-caption leading-[14px] text-faint-foreground tabular-nums",
                isLoading && "invisible",
              )}
            >
              {[...ticks, total].map((tick, index, all) => (
                <span
                  key={tick}
                  className={cn(
                    "absolute top-0",
                    index === all.length - 1
                      ? "right-0"
                      : index > 0 && "-translate-x-1/2",
                  )}
                  style={
                    index === all.length - 1
                      ? undefined
                      : { left: `${(tick / Math.max(total, 1)) * 100}%` }
                  }
                >
                  {tick}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </AnalyticsPanel>
  );
}
