"use client";

import { PanelState } from "@/components/common/PanelState";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight02Icon, TaskDone01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { TAB_COLORS, TAB_LABELS } from "@/data/analytics-config";
import {
  AnalyticsHoverCard,
  AnalyticsPanel,
  AnalyticsSwatch,
} from "@/features/workspace/analytics/AnalyticsPrimitives";
import { analyticsDrillHref } from "@/features/workspace/analytics/analyticsLinks";
import type { AnalyticsData, AnalyticsFilters } from "@/types/analytics";

const SIZE = 170;
const RADIUS = 64;
const STROKE = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 4;

export function AnalyticsBlockingTabsChart({
  data = [],
  draftCount = 0,
  filters,
  isLoading,
}: {
  data?: AnalyticsData["incomplete_tabs"];
  draftCount?: number;
  filters: AnalyticsFilters;
  isLoading: boolean;
}) {
  const router = useRouter();
  const sectors = data
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
  const total = sectors.reduce((sum, item) => sum + item.count, 0);
  const gap = sectors.length > 1 ? GAP : 0;
  let offset = 0;
  const arcs = sectors.map((item) => {
    const length = (item.count / total) * CIRCUMFERENCE;
    const arc = { ...item, offset, length: Math.max(length - gap, 1) };
    offset += length;
    return arc;
  });

  const hoverContent = (item: (typeof sectors)[number]) => (
    <>
      <span className="flex items-center gap-[7px] text-body-s leading-4 font-semibold text-foreground">
        <AnalyticsSwatch color={TAB_COLORS[item.tab]} />
        {TAB_LABELS[item.tab]}
      </span>
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-sans text-h4 leading-6 font-medium text-foreground tabular-nums">
          {item.count}{" "}
          <span className="font-ui text-label font-normal text-muted-foreground">
            incomplete
          </span>
        </span>
        {draftCount ? (
          <span className="text-[11.5px] leading-[14px] text-muted-foreground tabular-nums">
            {Math.round((item.count / draftCount) * 100)}% of drafts
          </span>
        ) : null}
      </div>
    </>
  );

  return (
    <AnalyticsPanel
      title="What blocks submission"
      info="How many drafts still have each tab incomplete. A draft can count under several tabs. Click a tab to list those drafts."
      className="h-full"
    >
      {!isLoading && !sectors.length ? (
        <PanelState
          icon={TaskDone01Icon}
          title="Nothing blocks submission"
          description="Every draft has all of its tabs complete."
        />
      ) : (
        <div className="flex flex-1 flex-col items-center gap-3.5 px-4 pt-3.5 pb-4">
          <div className="relative flex size-[170px] shrink-0 items-center justify-center">
            <svg
              width={SIZE}
              height={SIZE}
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="-rotate-90"
              role={isLoading ? undefined : "img"}
              aria-label={isLoading ? undefined : "Incomplete tabs across drafts"}
            >
              {isLoading ? (
                <circle
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  strokeWidth={STROKE}
                  className="animate-pulse stroke-foreground/[0.06]"
                />
              ) : (
                arcs.map((arc) => (
                  <AnalyticsHoverCard
                    key={arc.tab}
                    side="left"
                    footer="Click slice to inspect drafts"
                    trigger={
                      <circle
                        cx={SIZE / 2}
                        cy={SIZE / 2}
                        r={RADIUS}
                        fill="none"
                        stroke={TAB_COLORS[arc.tab]}
                        strokeWidth={STROKE}
                        strokeDasharray={`${arc.length} ${CIRCUMFERENCE}`}
                        strokeDashoffset={-arc.offset}
                        className="cursor-pointer transition-[stroke-width] duration-150 ease-out hover:[stroke-width:24px]"
                        onClick={() =>
                          router.push(analyticsDrillHref(filters, "tab", arc.tab))
                        }
                      />
                    }
                  >
                    {hoverContent(arc)}
                  </AnalyticsHoverCard>
                ))
              )}
            </svg>
            <div className="pointer-events-none absolute flex flex-col items-center gap-px">
              {isLoading ? (
                <Skeleton className="mb-1 h-6 w-10 rounded-md" />
              ) : (
                <span className="font-sans text-[26px] leading-7 font-medium tracking-[-0.02em] text-foreground tabular-nums">
                  {draftCount}
                </span>
              )}
              <span className="text-[11.5px] leading-[14px] text-muted-foreground">
                {draftCount === 1 && !isLoading ? "draft" : "drafts"}
              </span>
            </div>
          </div>
          <ul className="grid w-full grid-flow-col grid-rows-4 gap-x-3.5 gap-y-0.5">
            {isLoading
              ? Array.from({ length: 7 }, (_, index) => (
                  <li key={index} className="flex h-[26px] items-center gap-[7px] px-1.5">
                    <Skeleton className="size-2 rounded-[2px]" />
                    <Skeleton className="h-2.5 flex-1" />
                  </li>
                ))
              : sectors.map((item) => (
                  <li key={item.tab} className="min-w-0">
                    <Link
                      href={analyticsDrillHref(filters, "tab", item.tab)}
                      className="group flex h-[26px] items-center gap-[7px] rounded-sm px-1.5 outline-none transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <AnalyticsSwatch color={TAB_COLORS[item.tab]} />
                      <span className="min-w-0 flex-1 truncate text-[11.5px] leading-[14px] text-muted-foreground group-hover:font-medium group-hover:text-foreground">
                        {TAB_LABELS[item.tab]}
                      </span>
                      <span className="text-[11.5px] leading-[14px] font-medium text-foreground tabular-nums">
                        {item.count}
                      </span>
                      <Icon
                        icon={ArrowRight02Icon}
                        size={11}
                        strokeWidth={2}
                        className="-ml-1 hidden shrink-0 text-foreground group-hover:block"
                      />
                    </Link>
                  </li>
                ))}
          </ul>
        </div>
      )}
    </AnalyticsPanel>
  );
}
