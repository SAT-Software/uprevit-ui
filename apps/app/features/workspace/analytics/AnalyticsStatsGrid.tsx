"use client";

import Link from "next/link";
import {
  AlertCircleIcon,
  ArrowUpRight01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  PencilEdit02Icon,
  Target02Icon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { AnalyticsInfo } from "@/features/workspace/analytics/AnalyticsPrimitives";
import { analyticsDrillHref } from "@/features/workspace/analytics/analyticsLinks";
import type { AnalyticsData, AnalyticsFilters } from "@/types/analytics";

type Tone = "success" | "warning" | "destructive";

type Stat = {
  key: string;
  title: string;
  info: string;
  icon: IconSvgElement;
  metric?: string;
  value: (data: AnalyticsData) => string | null;
  meta: (data: AnalyticsData) => { label: string; tone?: Tone } | null;
};

const TONE_CLASS: Record<Tone, string> = {
  success: "font-medium text-success-strong",
  warning: "font-medium text-warning-strong",
  destructive: "font-medium text-destructive-strong",
};

function releasedChange({ tiles }: AnalyticsData) {
  const previous = tiles.released_previous;
  if (!previous) return { label: "this period" };
  const change = Math.round(((tiles.released - previous) / previous) * 100);
  return {
    label: `${change > 0 ? "+" : ""}${change}%`,
    tone: change > 0 ? "success" : change < 0 ? "destructive" : undefined,
  } as const;
}

const STATS: Stat[] = [
  {
    key: "in_progress",
    title: "In progress",
    info: "Products in draft, submitted or in review",
    icon: PencilEdit02Icon,
    metric: "in_progress",
    value: ({ tiles }) => String(tiles.in_progress),
    meta: () => ({ label: "active" }),
  },
  {
    key: "released",
    title: "Released",
    info: "Versions released in the selected period, compared with the period before it",
    icon: CheckmarkCircle02Icon,
    metric: "released",
    value: ({ tiles }) => String(tiles.released),
    meta: releasedChange,
  },
  {
    key: "on_time_rate",
    title: "On-time rate",
    info: "Products released on or before their target date in the selected period",
    icon: Target02Icon,
    value: ({ tiles }) =>
      tiles.on_time_rate == null
        ? null
        : `${Math.round(tiles.on_time_rate * 100)}%`,
    meta: ({ tiles }) =>
      tiles.on_time_total
        ? { label: `${tiles.on_time_count ?? 0} / ${tiles.on_time_total}` }
        : null,
  },
  {
    key: "median_days_to_release",
    title: "Median release",
    info: "Median days from creating a version to releasing it, for versions released in the selected period",
    icon: Clock01Icon,
    value: ({ tiles }) =>
      tiles.median_days_to_release == null
        ? null
        : `${Math.round(tiles.median_days_to_release)} d`,
    meta: () => ({ label: "cycle time" }),
  },
  {
    key: "pending_approvals",
    title: "Pending approvals",
    info: "Products waiting on approvers in active reviews, counted once per approver",
    icon: UserCheck01Icon,
    value: ({ tiles }) => String(tiles.pending_approvals),
    meta: ({ pending_by_approver }) =>
      pending_by_approver.length
        ? {
            label: `${pending_by_approver.length} ${pending_by_approver.length === 1 ? "approver" : "approvers"}`,
            tone: "warning",
          }
        : null,
  },
  {
    key: "overdue",
    title: "Overdue",
    info: "Unreleased products past their target date",
    icon: AlertCircleIcon,
    metric: "overdue",
    value: ({ tiles }) => String(tiles.overdue),
    meta: () => ({ label: "past due" }),
  },
];

export function AnalyticsStatsGrid({
  data,
  filters,
  isLoading,
}: {
  data?: AnalyticsData;
  filters: AnalyticsFilters;
  isLoading: boolean;
}) {
  return (
    <div
      className={cn(
        WORKSPACE_PANEL_CLASS,
        "grid grid-cols-2 gap-px bg-separator md:grid-cols-3 min-[1280px]:grid-cols-6",
      )}
    >
      {STATS.map((stat) => {
        const value = data ? stat.value(data) : null;
        const meta = data ? stat.meta(data) : null;
        const content = (
          <>
            <span className="flex h-4 items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5 text-[12.5px] leading-4 text-muted-foreground transition-colors duration-150 ease-out group-hover:text-foreground">
                <Icon
                  icon={stat.icon}
                  size={14}
                  strokeWidth={1.8}
                  className="shrink-0 text-icon"
                />
                <span className="truncate">{stat.title}</span>
              </span>
              {stat.metric ? (
                <span className="relative flex h-[18px] shrink-0 items-center justify-end">
                  <Icon
                    icon={ArrowUpRight01Icon}
                    size={13}
                    strokeWidth={1.75}
                    className="text-faint-foreground transition-[opacity,transform] duration-150 ease-out group-hover:scale-75 group-hover:opacity-0 group-focus-visible:scale-75 group-focus-visible:opacity-0"
                  />
                  <span className="absolute top-0 right-0 flex h-[18px] origin-right scale-90 items-center gap-0.5 rounded-[5px] border border-stroke-primary bg-card px-1.5 text-caption leading-[14px] font-medium text-foreground opacity-0 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-reduce:scale-100">
                    View
                    <Icon icon={ArrowUpRight01Icon} size={11} strokeWidth={2} />
                  </span>
                </span>
              ) : (
                <AnalyticsInfo content={stat.info} />
              )}
            </span>
            <span className="flex h-[30px] items-baseline justify-between gap-1.5">
              {isLoading ? (
                <>
                  <Skeleton className="h-[26px] w-12 self-center rounded-md" />
                  <Skeleton className="h-3 w-12 self-center" />
                </>
              ) : (
                <>
                  <span
                    className={cn(
                      "font-sans text-[26px] leading-[30px] font-medium tracking-[-0.02em] tabular-nums",
                      value === null ? "text-faint-foreground" : "text-foreground",
                    )}
                  >
                    {value ?? "—"}
                  </span>
                  {meta ? (
                    <span
                      className={cn(
                        "truncate text-[11.5px] leading-[14px] text-muted-foreground tabular-nums",
                        meta.tone && TONE_CLASS[meta.tone],
                      )}
                    >
                      {meta.label}
                    </span>
                  ) : null}
                </>
              )}
            </span>
          </>
        );
        const className =
          "group flex min-w-0 flex-col gap-2.5 bg-card px-4 py-3.5";

        return stat.metric ? (
          <Link
            key={stat.key}
            href={analyticsDrillHref(filters, stat.metric)}
            className={cn(
              className,
              "outline-none transition-colors duration-200 ease-out hover:bg-subtle focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            )}
          >
            {content}
          </Link>
        ) : (
          <div key={stat.key} className={className}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
