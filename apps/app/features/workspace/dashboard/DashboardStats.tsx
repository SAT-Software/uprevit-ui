"use client";

import { ErrorState } from "@/components/common/ErrorState";
import {
  useGetDashboardActivityStats,
  type DashboardActivityBreakdown,
} from "@/hooks/dashboard/useGetDashboardActivityStats";
import type { DashboardStats as DashboardStatsData } from "@/hooks/dashboard/useGetDashboardStats";
import {
  Alert02Icon,
  ArrowRight02Icon,
  Blockchain03Icon,
  ChartIncreaseIcon,
  KanbanIcon,
  NewOfficeIcon,
  SearchSquareIcon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconProps } from "@uprevit/ui/components/common/Icon";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import Link from "next/link";
import { DASHBOARD_PANEL_CLASS } from "./DashboardPanel";

type StatHoverBreakdown = {
  title: string;
  windowLabel: string;
  rows: Array<{ label: string; value: number; tone?: "warning" }>;
  total: { value: string; tone?: "success" };
  footerLink?: { label: string; href: string };
};

type StatItem = {
  id: string;
  title: string;
  href: string;
  icon: IconProps["icon"];
  value?: number;
  note?: { label: string; icon: IconProps["icon"]; tone: "success" | "warning" };
  hover?: StatHoverBreakdown;
};

function activityHover(
  title: string,
  breakdown?: DashboardActivityBreakdown,
  windowDays = 30,
): StatHoverBreakdown | undefined {
  if (!breakdown) return undefined;
  return {
    title,
    windowLabel: `Last ${windowDays} days`,
    rows: [
      { label: "Created", value: breakdown.created_only },
      { label: "Updated", value: breakdown.updated_only },
      { label: "Created and updated", value: breakdown.both },
    ],
    total: {
      value: breakdown.total > 0 ? `+${breakdown.total}` : "0",
      tone: breakdown.total > 0 ? "success" : undefined,
    },
  };
}

function getStatItems(
  stats?: DashboardStatsData,
  activity?: {
    window_days?: number;
    departments?: DashboardActivityBreakdown;
    projects?: DashboardActivityBreakdown;
    products?: DashboardActivityBreakdown;
  },
): StatItem[] {
  const growth = (count?: number): StatItem["note"] =>
    count
      ? { label: `+${count} this month`, icon: ChartIncreaseIcon, tone: "success" }
      : undefined;
  const needsYou = stats?.in_review?.needs_you ?? 0;
  const inReviewTotal = stats?.in_review?.products ?? 0;
  const windowDays = activity?.window_days ?? 30;

  return [
    {
      id: "departments",
      title: "Departments",
      href: "/departments",
      icon: NewOfficeIcon,
      value: stats?.total_departments,
      note: growth(stats?.new_this_month?.departments),
      hover: activityHover(
        "Active departments",
        activity?.departments,
        windowDays,
      ),
    },
    {
      id: "projects",
      title: "Projects",
      href: "/projects",
      icon: KanbanIcon,
      value: stats?.total_projects,
      note: growth(stats?.new_this_month?.projects),
      hover: activityHover("Active projects", activity?.projects, windowDays),
    },
    {
      id: "products",
      title: "Products",
      href: "/products",
      icon: Blockchain03Icon,
      value: stats?.total_products,
      note: growth(stats?.new_this_month?.products),
      hover: activityHover("Active products", activity?.products, windowDays),
    },
    {
      id: "in-review",
      title: "In review",
      href: "/workflows",
      icon: SearchSquareIcon,
      value: stats?.in_review?.products,
      note: needsYou
        ? { label: `${needsYou} need you`, icon: UserCheck01Icon, tone: "warning" }
        : undefined,
      hover: stats
        ? {
            title: "Open reviews",
            windowLabel: "Right now",
            rows: [
              {
                label: "Waiting for you",
                value: needsYou,
                tone: needsYou > 0 ? "warning" : undefined,
              },
              {
                label: "Waiting for others",
                value: Math.max(0, inReviewTotal - needsYou),
              },
            ],
            total: { value: String(inReviewTotal) },
            footerLink: {
              label: "Open my reviews",
              href: "/workflows?tab=my-tasks",
            },
          }
        : undefined,
    },
  ];
}

function StatHoverCardContent({ hover }: { hover: StatHoverBreakdown }) {
  return (
    <HoverCardContent align="start" sideOffset={8} className="w-[260px] p-0">
      <div className="flex items-center justify-between gap-2 border-b border-separator px-3.5 py-2.5">
        <span className="text-body-s leading-4 font-medium text-foreground">
          {hover.title}
        </span>
        <span className="text-caption leading-4 text-muted-foreground">
          {hover.windowLabel}
        </span>
      </div>
      <div className="flex flex-col gap-2 px-3.5 py-2.5">
        {hover.rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-2 text-label leading-4"
          >
            <span className="text-muted-foreground">{row.label}</span>
            <span
              className={cn(
                "font-medium tabular-nums",
                row.tone === "warning"
                  ? "text-warning-strong"
                  : row.value > 0
                    ? "text-foreground"
                    : "text-faint-foreground",
              )}
            >
              {row.value}
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-separator px-3.5 py-2.5 text-label leading-4">
        <span className="font-medium text-foreground">Total</span>
        <span
          className={cn(
            "font-semibold tabular-nums",
            hover.total.tone === "success"
              ? "text-success-strong"
              : "text-foreground",
          )}
        >
          {hover.total.value}
        </span>
      </div>
      {hover.footerLink && (
        <div className="border-t border-separator px-3.5 py-2">
          <Link
            href={hover.footerLink.href}
            className="group/link inline-flex items-center gap-1 text-label leading-4 font-medium text-foreground transition-colors duration-150 ease-out hover:text-primary"
          >
            {hover.footerLink.label}
            <Icon
              icon={ArrowRight02Icon}
              size={12}
              strokeWidth={2}
              className="transition-transform duration-150 ease-out group-hover/link:translate-x-0.5"
            />
          </Link>
        </div>
      )}
    </HoverCardContent>
  );
}

export function DashboardStats({
  stats,
  isLoading,
  isError,
  onRetry,
}: {
  stats?: DashboardStatsData;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  const { data: activityResponse } = useGetDashboardActivityStats();

  if (isError && !stats) {
    return (
      <div className={DASHBOARD_PANEL_CLASS}>
        <ErrorState
          embedded
          icon={Alert02Icon}
          title="Couldn't load dashboard stats"
          description="Something went wrong while fetching your stats. Please try again."
          onRetry={onRetry}
          className="min-h-[88px] bg-transparent"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        DASHBOARD_PANEL_CLASS,
        "grid grid-cols-2 min-[1200px]:grid-cols-4 [&>*]:border-separator",
      )}
    >
      {getStatItems(stats, activityResponse?.data).map((stat, index) => {
        const cell = (
          <Link
            href={stat.href}
            className={cn(
              "group flex flex-col gap-3 px-4 py-3.5 outline-none transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              index % 2 === 0 && "border-r",
              index < 2 && "border-b min-[1200px]:border-b-0",
              index === 1 && "min-[1200px]:border-r",
            )}
          >
            <span className="flex h-4 items-center gap-[7px] text-body-s leading-4 text-muted-foreground transition-colors duration-150 ease-out group-hover:text-foreground">
              <Icon
                icon={stat.icon}
                size={16}
                strokeWidth={2}
                className="text-muted-foreground transition-colors duration-150 ease-out group-hover:text-foreground"
              />
              {stat.title}
            </span>
            <span className="flex items-baseline justify-between gap-2">
              {isLoading ? (
                <>
                  <Skeleton className="h-8 w-10 rounded-md" />
                  <Skeleton className="h-4 w-16" />
                </>
              ) : (
                <>
                  <span
                    className={cn(
                      "font-sans text-h3 leading-8 font-medium tracking-[-0.02em] tabular-nums",
                      stat.value ? "text-foreground" : "text-faint-foreground",
                    )}
                  >
                    {stat.value ?? 0}
                  </span>
                  {stat.note && (
                    <span
                      className={cn(
                        "flex shrink-0 items-center gap-1 whitespace-nowrap text-label leading-4 font-medium",
                        stat.note.tone === "success"
                          ? "text-success-strong"
                          : "text-warning-strong",
                      )}
                    >
                      <Icon icon={stat.note.icon} size={12} strokeWidth={2.2} />
                      {stat.note.label}
                    </span>
                  )}
                </>
              )}
            </span>
          </Link>
        );

        if (isLoading || !stat.hover) {
          return <div key={stat.id} className="contents">{cell}</div>;
        }

        return (
          <HoverCard key={stat.id} openDelay={200} closeDelay={100}>
            <HoverCardTrigger asChild>{cell}</HoverCardTrigger>
            <StatHoverCardContent hover={stat.hover} />
          </HoverCard>
        );
      })}
    </div>
  );
}
