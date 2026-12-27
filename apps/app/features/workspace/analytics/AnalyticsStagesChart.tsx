"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { ProductStageMark } from "@/components/common/ProductStageBadge";
import { AnalyticsPanel } from "@/features/workspace/analytics/AnalyticsPrimitives";
import { analyticsDrillHref } from "@/features/workspace/analytics/analyticsLinks";
import type { AnalyticsData, AnalyticsFilters } from "@/types/analytics";
import { resolveProductStageColor } from "@/utils/product/product-stage";

export function AnalyticsStagesChart({
  data = [],
  filters,
  isLoading,
}: {
  data?: AnalyticsData["stages"];
  filters: AnalyticsFilters;
  isLoading: boolean;
}) {
  const { resolvedTheme } = useTheme();
  const max = Math.max(1, ...data.map((item) => item.count));

  return (
    <AnalyticsPanel
      title="Products by stage"
      info="How many products carry each of your workspace's stages right now. Stage is separate from status. Click a stage to see its products."
    >
      <ul className="grid grid-cols-1 gap-x-6 gap-y-0.5 px-3 py-3 @2xl:grid-cols-2">
        {isLoading
          ? Array.from({ length: 4 }, (_, index) => (
              <li key={index} className="flex h-8 items-center gap-3 px-1.5">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-1.5 flex-1" />
              </li>
            ))
          : data.map((item) => (
              <li key={item.stage_id} className="min-w-0">
                <Link
                  href={analyticsDrillHref(filters, "stage", item.stage_id)}
                  className="group grid h-8 grid-cols-[minmax(0,10rem)_1fr_auto_11px] items-center gap-3 rounded-sm px-1.5 outline-none transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.color ? (
                    <ProductStageMark name={item.name} color={item.color} />
                  ) : (
                    <span className="truncate text-label font-medium text-muted-foreground">{item.name}</span>
                  )}
                  <span className="h-1.5 overflow-hidden rounded-xs bg-foreground/[0.06]">
                    <span
                      className="block h-full rounded-xs bg-muted-foreground"
                      style={{
                        width: `${(item.count / max) * 100}%`,
                        ...(item.color && { backgroundColor: resolveProductStageColor(item.color, resolvedTheme) }),
                      }}
                    />
                  </span>
                  <span className="text-[11.5px] leading-3.5 font-medium text-foreground tabular-nums">
                    {item.count}
                  </span>
                  <Icon
                    icon={ArrowRight02Icon}
                    size={11}
                    strokeWidth={2}
                    className="invisible shrink-0 text-foreground group-hover:visible"
                  />
                </Link>
              </li>
            ))}
      </ul>
    </AnalyticsPanel>
  );
}
