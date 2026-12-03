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
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
  note?: {
    label: string;
    icon: IconProps["icon"];
    tone: "success" | "warning";
  };
  hover?: StatHoverBreakdown;
};

type StatHoverState = {
  id: string;
  alignRight: boolean;
  x: number;
  y: number;
};

const STAT_HOVER_WIDTH = 260;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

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
  const activityNote = (count?: number): StatItem["note"] =>
    count
      ? {
          label: `${count} active`,
          icon: ChartIncreaseIcon,
          tone: "success",
        }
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
      note: activityNote(activity?.departments?.total),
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
      note: activityNote(activity?.projects?.total),
      hover: activityHover("Active projects", activity?.projects, windowDays),
    },
    {
      id: "products",
      title: "Products",
      href: "/products",
      icon: Blockchain03Icon,
      value: stats?.total_products,
      note: activityNote(activity?.products?.total),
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

function StatHoverCard({
  statId,
  hover,
  position,
  reduceMotion,
  onMouseEnter,
  onMouseLeave,
}: {
  statId: string;
  hover: StatHoverBreakdown;
  position: StatHoverState;
  reduceMotion: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  const contentMeasureRef = useRef<HTMLDivElement>(null);
  const lastHeightRef = useRef<number | null>(null);
  const heightAnimationRef = useRef<ReturnType<typeof animate> | null>(null);
  const height = useMotionValue<number | string>("auto");

  const move = useMemo(
    () =>
      reduceMotion
        ? { duration: 0 }
        : { type: "spring" as const, duration: 0.32, bounce: 0 },
    [reduceMotion],
  );
  const fade = reduceMotion
    ? { duration: 0.01 }
    : { duration: 0.16, ease: EASE_OUT };

  const syncHeight = useCallback(
    (shouldAnimate: boolean) => {
      const element = contentMeasureRef.current;
      if (!element) return;
      const nextHeight = element.offsetHeight;
      if (nextHeight <= 0) return;

      if (lastHeightRef.current === null || !shouldAnimate || reduceMotion) {
        heightAnimationRef.current?.stop();
        heightAnimationRef.current = null;
        lastHeightRef.current = nextHeight;
        height.set(nextHeight);
        return;
      }

      if (nextHeight === lastHeightRef.current) return;
      lastHeightRef.current = nextHeight;
      heightAnimationRef.current = animate(height, nextHeight, move);
    },
    [height, move, reduceMotion],
  );

  useLayoutEffect(() => {
    syncHeight(lastHeightRef.current !== null);
  }, [statId, hover, syncHeight]);

  useEffect(() => {
    const element = contentMeasureRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      syncHeight(true);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      heightAnimationRef.current?.stop();
    };
  }, [syncHeight]);

  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: reduceMotion ? 1 : 0.97,
        x: position.x,
        y: position.y,
      }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y }}
      exit={{
        opacity: 0,
        scale: reduceMotion ? 1 : 0.98,
        transition: { duration: reduceMotion ? 0.01 : 0.12, ease: EASE_OUT },
      }}
      transition={{ default: fade, x: move, y: move }}
      style={{
        width: STAT_HOVER_WIDTH,
        transformOrigin: position.alignRight ? "top right" : "top left",
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="absolute left-0 top-0 z-50 rounded-xl bg-popover text-popover-foreground shadow-[0_0_0_1px_var(--stroke-primary),0_12px_32px_rgb(0_0_0/0.1)] before:absolute before:inset-x-0 before:-top-2.5 before:h-2.5 before:content-[''] dark:shadow-[0_0_0_1px_var(--edge-2),0_12px_32px_rgb(0_0_0/0.5)]"
    >
      <motion.div style={{ height }} className="overflow-hidden rounded-xl">
        <div ref={contentMeasureRef} className="relative">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={statId}
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, filter: "blur(2px)" }
              }
              animate={
                reduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, filter: "blur(0px)" }
              }
              exit={{
                opacity: 0,
                transition: {
                  duration: reduceMotion ? 0.01 : 0.1,
                  ease: EASE_OUT,
                },
              }}
              transition={fade}
            >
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
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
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
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hoverState, setHoverState] = useState<StatHoverState | null>(null);

  const statItems = useMemo(
    () => getStatItems(stats, activityResponse?.data),
    [stats, activityResponse?.data],
  );

  const cancelClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => {
      setHoverState(null);
    }, 120);
  }, [cancelClose]);

  const openHover = useCallback(
    (stat: StatItem, cell: HTMLElement) => {
      cancelClose();
      if (isLoading || !stat.hover) {
        setHoverState(null);
        return;
      }
      const container = containerRef.current;
      if (!container) return;
      const containerRect = container.getBoundingClientRect();
      const cellRect = cell.getBoundingClientRect();
      const leftInContainer = cellRect.left - containerRect.left;
      const rightInContainer = cellRect.right - containerRect.left;
      const alignRight = leftInContainer + STAT_HOVER_WIDTH > containerRect.width;
      const x = alignRight
        ? Math.max(0, rightInContainer - STAT_HOVER_WIDTH)
        : Math.max(0, leftInContainer);
      const y = cellRect.bottom - containerRect.top + 8;

      setHoverState({ id: stat.id, alignRight, x, y });
    },
    [cancelClose, isLoading],
  );

  useEffect(() => {
    return () => cancelClose();
  }, [cancelClose]);

  useEffect(() => {
    if (!hoverState) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setHoverState(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [hoverState]);

  const activeStat = hoverState
    ? statItems.find((item) => item.id === hoverState.id)
    : undefined;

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
      ref={containerRef}
      className="relative"
      onMouseEnter={cancelClose}
      onMouseLeave={scheduleClose}
      onBlur={(event) => {
        if (!containerRef.current?.contains(event.relatedTarget as Node | null)) {
          setHoverState(null);
        }
      }}
    >
      <div
        className={cn(
          DASHBOARD_PANEL_CLASS,
          "grid grid-cols-2 min-[1200px]:grid-cols-4 [&>*]:border-separator",
        )}
      >
        {statItems.map((stat, index) => (
          <Link
            key={stat.id}
            href={stat.href}
            onMouseEnter={(event) => openHover(stat, event.currentTarget)}
            onFocus={(event) => openHover(stat, event.currentTarget)}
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
        ))}
      </div>

      <AnimatePresence>
        {!isLoading && hoverState && activeStat?.hover && (
          <StatHoverCard
            key="dashboard-stat-hover-card"
            statId={activeStat.id}
            hover={activeStat.hover}
            position={hoverState}
            reduceMotion={Boolean(reduceMotion)}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
