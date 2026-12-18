"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@uprevit/ui/lib/utils";
import { NEUTRAL_BADGE_SURFACE } from "@/components/common/ProductStatusBadge";
import {
  AnalyticsHoverCard,
  AnalyticsPanel,
  AnalyticsSwatch,
  useElementSize,
} from "@/features/workspace/analytics/AnalyticsPrimitives";
import { analyticsDrillHref } from "@/features/workspace/analytics/analyticsLinks";
import type { AnalyticsData, AnalyticsFilters } from "@/types/analytics";

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_CELL = 12;
const MAX_CELL_HEIGHT = 28;
const COMPACT_DAY_LABELS = ["Mon", "Wed", "Fri", "Sun"];
const DEFAULT_PERIOD_DAYS = 90;
const WEEKS_AHEAD = 8;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const RAMPS = {
  overdue: [
    "bg-[#FCA5A5] dark:bg-[#991B1B]",
    "bg-[#F87171] dark:bg-[#EF4444]",
    "bg-[#DC2626] dark:bg-[#FCA5A5]",
  ],
  due: [
    "bg-[#A5B4FC] dark:bg-[#3730A3]",
    "bg-[#6366F1] dark:bg-[#6366F1]",
    "bg-[#4338CA] dark:bg-[#A5B4FC]",
  ],
};

const EMPTY_CELL = "bg-foreground/[0.055] dark:bg-foreground/[0.07]";
const TODAY_CELL = "bg-foreground/40";

const toIsoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const dayMs = (day: string) => new Date(`${day}T00:00:00Z`).getTime();

const formatDay = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    ...options,
  });

function calendarStart(from: string) {
  const date = new Date(`${from}T00:00:00Z`);
  const nextMonth = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
  return nextMonth - date.getTime() < 7 * DAY_MS ? `${from.slice(0, 8)}01` : from;
}

function buildWeeks(from: string, to: string) {
  const start = dayMs(from);
  const end = dayMs(to);
  const monday = start - ((new Date(start).getUTCDay() + 6) % 7) * DAY_MS;
  const weeks: { day: string; inRange: boolean }[][] = [];
  for (let weekStart = monday; weekStart <= end; weekStart += 7 * DAY_MS) {
    weeks.push(
      Array.from({ length: 7 }, (_, index) => {
        const ms = weekStart + index * DAY_MS;
        return { day: toIsoDay(ms), inRange: ms >= start && ms <= end };
      }),
    );
  }
  return weeks;
}

export function AnalyticsDueCalendarChart({
  data,
  filters,
  isLoading,
  className,
}: {
  data?: AnalyticsData["due_calendar"];
  filters: AnalyticsFilters;
  isLoading: boolean;
  className?: string;
}) {
  const [containerRef, { width }, scrollRef] = useElementSize<HTMLDivElement>();
  const [now] = useState(() => Date.now());
  const filterFrom = filters.from?.match(ISO_DAY) ? filters.from : undefined;
  const from = calendarStart(
    data?.from ?? filterFrom ?? toIsoDay(now - DEFAULT_PERIOD_DAYS * DAY_MS),
  );
  const to = data?.to ?? toIsoDay(now + (WEEKS_AHEAD * 7 - 1) * DAY_MS);
  const today = data?.today ?? toIsoDay(now);
  const weeks = buildWeeks(from, to);
  const slot = width / weeks.length;
  const gap = Math.min(6, Math.max(3, Math.round(slot * 0.12)));
  const fittedWidth = (width - gap * (weeks.length - 1)) / weeks.length;
  const overflows = width > 0 && fittedWidth < MIN_CELL;
  const cellWidth = Math.max(MIN_CELL, fittedWidth);
  const cellHeight = Math.min(MAX_CELL_HEIGHT, Math.max(MIN_CELL, cellWidth));
  const radius = cellHeight >= 18 ? "rounded-[4px]" : "rounded-[3px]";
  const counts = new Map(data?.days.map((day) => [day.date, day.count]));
  const max = Math.max(1, ...counts.values());
  const level = (count: number) =>
    Math.min(2, Math.floor(((count - 1) / max) * 3));

  const months = weeks.flatMap((week, index) => {
    const first = week.find((day) => day.inRange && day.day.endsWith("-01"));
    const label = first ?? (index === 0 ? week.find((day) => day.inRange) : undefined);
    return label ? [{ index, label: formatDay(label.day, { month: "short" }) }] : [];
  });

  useEffect(() => {
    const element = scrollRef.current;
    if (element && overflows) element.scrollLeft = element.scrollWidth;
  }, [overflows, weeks.length, scrollRef]);

  return (
    <AnalyticsPanel
      title="Due-date calendar"
      info="Unreleased products by target date, from the start of the selected period to 8 weeks ahead. Days before today are overdue. Click a day to see its products."
      aside={`${formatDay(from, { month: "short", year: "numeric" })} – ${formatDay(to, { month: "short", year: "numeric" })}`}
      className={className}
    >
      <div className="flex flex-col gap-3.5 px-[18px] pt-3.5 pb-[18px]">
        <div className="flex items-center gap-[18px] text-label leading-4 text-muted-foreground">
          {(["overdue", "due"] as const).map((kind) => (
            <span key={kind} className="flex items-center gap-1.5">
              <span className="flex gap-0.5">
                {RAMPS[kind].map((swatch) => (
                  <AnalyticsSwatch key={swatch} className={swatch} />
                ))}
              </span>
              {kind === "overdue" ? "Overdue" : "Due"}
            </span>
          ))}
          <span className="flex items-center gap-1.5">
            <AnalyticsSwatch className={TODAY_CELL} />
            Today
          </span>
        </div>

        <div className="flex items-start gap-2.5">
          <div
            aria-hidden
            className="flex w-7 shrink-0 flex-col pt-[22px] text-caption leading-[14px] text-faint-foreground"
            style={{ gap }}
          >
            {DAY_LABELS.map((label) => (
              <span key={label} className="flex items-center" style={{ height: cellHeight }}>
                {cellHeight >= 18 || COMPACT_DAY_LABELS.includes(label) ? label : null}
              </span>
            ))}
          </div>

          <div
            ref={containerRef}
            className={cn("min-w-0 flex-1 pb-1", overflows ? "overflow-x-auto" : "overflow-hidden")}
          >
            <div
              className="flex w-max flex-col gap-1.5"
              aria-busy={isLoading}
            >
              <div aria-hidden className="relative h-4 text-[11.5px] leading-[14px] text-muted-foreground">
                {months.map((month) => (
                  <span
                    key={`${month.index}-${month.label}`}
                    className="absolute top-0"
                    style={
                      (weeks.length - month.index) * (cellWidth + gap) < 28
                        ? { right: 0 }
                        : { left: month.index * (cellWidth + gap) }
                    }
                  >
                    {month.label}
                  </span>
                ))}
              </div>
              <div
                className={cn("flex", isLoading && "animate-pulse")}
                style={{ gap }}
              >
                {weeks.map((week) => (
                  <div
                    key={week[0].day}
                    className="flex flex-col"
                    style={{ gap }}
                  >
                    {week.map(({ day, inRange }) => {
                      const count = isLoading ? 0 : (counts.get(day) ?? 0);
                      const style = { width: cellWidth, height: cellHeight };
                      if (!inRange) {
                        return (
                          <span
                            key={day}
                            style={style}
                            className={cn(radius, EMPTY_CELL, "opacity-50")}
                          />
                        );
                      }
                      if (!count) {
                        return (
                          <span
                            key={day}
                            style={style}
                            className={cn(
                              radius,
                              day === today && !isLoading ? TODAY_CELL : EMPTY_CELL,
                            )}
                          />
                        );
                      }
                      const isOverdue = day < today;
                      const label = formatDay(day, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });
                      return (
                        <AnalyticsHoverCard
                          key={day}
                          footer="Click day to view products"
                          trigger={
                            <Link
                              href={analyticsDrillHref(filters, "due", day)}
                              aria-label={`${label}: ${count} ${isOverdue ? "overdue" : "due"}`}
                              style={style}
                              className={cn(
                                radius,
                                "block outline-none transition-[filter] duration-150 ease-out hover:brightness-90 focus-visible:ring-2 focus-visible:ring-ring dark:hover:brightness-125",
                                RAMPS[isOverdue ? "overdue" : "due"][level(count)],
                                day === today &&
                                  "ring-[1.5px] ring-foreground/50 ring-offset-1 ring-offset-card",
                              )}
                            />
                          }
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-[12.5px] leading-4 font-semibold text-foreground">
                              {label}
                            </span>
                            <span
                              className={cn(
                                NEUTRAL_BADGE_SURFACE,
                                "inline-flex h-[22px] items-center gap-[5px] rounded-sm px-2 text-caption leading-[14px] font-medium",
                              )}
                            >
                              <span
                                className={cn(
                                  "size-1.5 rounded-full",
                                  isOverdue ? "bg-destructive" : "bg-[#6366F1]",
                                )}
                              />
                              {isOverdue ? "Overdue" : day === today ? "Due today" : "Due"}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[12.5px] leading-4 text-muted-foreground">
                              Unreleased target
                            </span>
                            <span className="text-body-s leading-4 font-semibold text-foreground tabular-nums">
                              {count} {count === 1 ? "product" : "products"}
                            </span>
                          </div>
                        </AnalyticsHoverCard>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AnalyticsPanel>
  );
}
