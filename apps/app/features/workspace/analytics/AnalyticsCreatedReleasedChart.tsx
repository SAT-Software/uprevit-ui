"use client";

import { PanelState } from "@/components/common/PanelState";
import Link from "next/link";
import { useId, useState } from "react";
import { ArrowRight02Icon, ChartLineData02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import {
  AnalyticsLegendItem,
  AnalyticsPanel,
  AnalyticsSwatch,
  axisTicks,
  useElementSize,
} from "@/features/workspace/analytics/AnalyticsPrimitives";
import { analyticsDrillHref } from "@/features/workspace/analytics/analyticsLinks";
import type { AnalyticsData, AnalyticsFilters } from "@/types/analytics";

const MIN_HEIGHT = 220;
const PAD_X = 10;
const PAD_Y = 10;
const SERIES = [
  { key: "created", label: "Created", color: "var(--stage-submitted)", swatch: "bg-stage-submitted" },
  { key: "released", label: "Released", color: "var(--stage-released)", swatch: "bg-stage-released" },
] as const;
const LOADING_POINTS = [0.5, 0.68, 0.58, 0.82, 0.7, 0.88];

const monthDate = (month: string) => new Date(`${month}-01T00:00:00Z`);
const monthLabel = (month: string, long = false) =>
  monthDate(month).toLocaleString("en-US", {
    month: long ? "long" : "short",
    ...(long && { year: "numeric" }),
    timeZone: "UTC",
  });

function smoothPath(points: { x: number; y: number }[]) {
  return points
    .map((point, index) => {
      if (index === 0) return `M ${point.x} ${point.y}`;
      const previous = points[index - 1];
      const control = (point.x - previous.x) / 2.3;
      return `C ${previous.x + control} ${previous.y}, ${point.x - control} ${point.y}, ${point.x} ${point.y}`;
    })
    .join(" ");
}

export function AnalyticsCreatedReleasedChart({
  data = [],
  filters,
  isLoading,
  className,
}: {
  data?: AnalyticsData["created_vs_released"];
  filters: AnalyticsFilters;
  isLoading: boolean;
  className?: string;
}) {
  const gradientId = useId();
  const [chartRef, size] = useElementSize<HTMLDivElement>();
  const { width } = size;
  const height = Math.max(size.height, MIN_HEIGHT);
  const [active, setActive] = useState<number | null>(null);
  const ticks = axisTicks(
    Math.max(0, ...data.flatMap((row) => [row.created, row.released])),
    4,
  );
  const max = ticks[ticks.length - 1];
  const baseline = height - PAD_Y;
  const pointCount = isLoading ? LOADING_POINTS.length : data.length;
  const xAt = (index: number) =>
    pointCount <= 1
      ? width / 2
      : PAD_X + (index * (width - PAD_X * 2)) / (pointCount - 1);
  const yAt = (value: number) =>
    baseline - (value / max) * (baseline - PAD_Y);
  const columnWidth = pointCount ? width / pointCount : 0;

  const series = SERIES.map((item) => {
    const points = data.map((row, index) => ({ x: xAt(index), y: yAt(row[item.key]) }));
    const line = smoothPath(points);
    const last = points[points.length - 1];
    return {
      ...item,
      points,
      line,
      area: last ? `${line} L ${last.x} ${baseline} L ${points[0].x} ${baseline} Z` : "",
    };
  });
  const loadingLine = smoothPath(
    LOADING_POINTS.map((value, index) => ({ x: xAt(index), y: yAt(value * max) })),
  );

  return (
    <AnalyticsPanel
      title="Created vs released"
      info="Products created and versions released each month. Hover a month and pick a series to list its products."
      aside={SERIES.map((item) => (
        <AnalyticsLegendItem key={item.key} label={item.label} swatch={item.swatch} />
      ))}
      className={cn("h-full", className)}
    >
      {!isLoading && !data.length ? (
        <PanelState
          icon={ChartLineData02Icon}
          title="No activity in this period"
          description="Pick a longer period to compare created and released products."
        />
      ) : (
        <div className="flex flex-1 gap-2.5 px-[18px] pt-[18px] pb-4">
          <div
            aria-hidden
            className="relative w-[22px] shrink-0 text-right text-caption leading-[14px] text-faint-foreground tabular-nums"
            style={{ height }}
          >
            {ticks.map((tick) => (
              <span
                key={tick}
                className={cn("absolute right-0 -translate-y-1/2", isLoading && "invisible")}
                style={{ top: yAt(tick) }}
              >
                {tick}
              </span>
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div ref={chartRef} className="relative min-h-[220px] flex-1">
              {width > 0 ? (
                <svg
                  width={width}
                  height={height}
                  viewBox={`0 0 ${width} ${height}`}
                  className="absolute inset-0 overflow-visible"
                  aria-hidden
                >
                  <defs>
                    {SERIES.map((item) => (
                      <linearGradient
                        key={item.key}
                        id={`${gradientId}-${item.key}`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor={item.color} stopOpacity="0.22" />
                        <stop offset="100%" stopColor={item.color} stopOpacity="0.01" />
                      </linearGradient>
                    ))}
                  </defs>
                  {ticks.map((tick) => (
                    <line
                      key={tick}
                      x1={0}
                      x2={width}
                      y1={yAt(tick)}
                      y2={yAt(tick)}
                      className="stroke-foreground/[0.07]"
                      strokeDasharray={tick === 0 ? undefined : "3 4"}
                    />
                  ))}
                  {isLoading ? (
                    <path
                      d={`${loadingLine} L ${xAt(LOADING_POINTS.length - 1)} ${baseline} L ${xAt(0)} ${baseline} Z`}
                      className="animate-pulse fill-foreground/[0.06]"
                    />
                  ) : (
                    <>
                      {active !== null ? (
                        <line
                          x1={xAt(active)}
                          x2={xAt(active)}
                          y1={PAD_Y}
                          y2={baseline}
                          className="stroke-foreground/15"
                        />
                      ) : null}
                      {series.map((item) => (
                        <g key={item.key}>
                          <path d={item.area} fill={`url(#${gradientId}-${item.key})`} />
                          <path
                            d={item.line}
                            fill="none"
                            stroke={item.color}
                            strokeWidth={2.25}
                            strokeLinecap="round"
                          />
                          {item.points.map((point, index) => (
                            <circle
                              key={index}
                              cx={point.x}
                              cy={point.y}
                              r={active === index ? 5.5 : 4.5}
                              fill={item.color}
                              strokeWidth={2}
                              className="stroke-card transition-[r] duration-150 ease-out"
                            />
                          ))}
                        </g>
                      ))}
                    </>
                  )}
                </svg>
              ) : null}
              {!isLoading &&
                data.map((row, index) => (
                  <HoverCard
                    key={row.month}
                    openDelay={60}
                    closeDelay={80}
                    onOpenChange={(open) =>
                      setActive((current) => (open ? index : current === index ? null : current))
                    }
                  >
                    <HoverCardTrigger asChild>
                      <button
                        type="button"
                        aria-label={`${monthLabel(row.month, true)}: ${row.created} created, ${row.released} released`}
                        className="absolute inset-y-0 cursor-default outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-ring"
                        style={{ left: xAt(index) - columnWidth / 2, width: columnWidth }}
                      />
                    </HoverCardTrigger>
                    <HoverCardContent
                      side="top"
                      sideOffset={-40}
                      className="flex w-[200px] flex-col gap-2 rounded-lg px-3.5 py-3 shadow-[0_0_0_1px_var(--stroke-primary),0_12px_28px_-8px_rgb(23_23_23/0.14)]"
                    >
                      <p className="text-[12.5px] leading-4 font-semibold text-foreground">
                        {monthLabel(row.month, true)}
                      </p>
                      <div className="flex flex-col gap-0.5">
                        {SERIES.map((item) => (
                          <Link
                            key={item.key}
                            href={analyticsDrillHref(filters, item.key, row.month)}
                            className="group/row -mx-1.5 flex items-center justify-between gap-4 rounded-sm px-1.5 py-[3px] outline-none transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span className="flex items-center gap-1.5 text-label leading-4 text-muted-foreground group-hover/row:text-foreground">
                              <AnalyticsSwatch className={cn("size-[7px]", item.swatch)} />
                              {item.label}
                            </span>
                            <span className="flex items-center gap-1 text-[12.5px] leading-4 font-semibold text-foreground tabular-nums">
                              {row[item.key]}
                              <Icon
                                icon={ArrowRight02Icon}
                                size={11}
                                strokeWidth={2}
                                className="text-icon opacity-0 transition-opacity duration-150 ease-out group-hover/row:opacity-100"
                              />
                            </span>
                          </Link>
                        ))}
                      </div>
                      <p className="border-t border-separator pt-1.5 text-[11.5px] leading-[14px] font-medium text-muted-foreground">
                        Pick a series to drill down
                      </p>
                    </HoverCardContent>
                  </HoverCard>
                ))}
            </div>
            <div
              aria-hidden
              className="relative h-[14px] text-[11.5px] leading-[14px] text-muted-foreground"
            >
              {(isLoading ? LOADING_POINTS : data).map((row, index) => (
                <span
                  key={index}
                  className="absolute top-0 -translate-x-1/2 whitespace-nowrap"
                  style={{ left: xAt(index) }}
                >
                  {isLoading || typeof row === "number" ? (
                    <Skeleton className="h-3 w-6" />
                  ) : (
                    monthLabel(row.month)
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </AnalyticsPanel>
  );
}
