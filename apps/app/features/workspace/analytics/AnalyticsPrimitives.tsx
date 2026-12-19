"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight02Icon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import {
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";

export function AnalyticsInfo({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label="More info"
          className={cn(
            "inline-flex shrink-0 cursor-help rounded-full text-faint-foreground outline-none transition-colors duration-150 ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
            className,
          )}
        >
          <Icon icon={InformationCircleIcon} size={14} strokeWidth={1.75} />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-[300px] text-label leading-[17px]">
        {content}
      </TooltipContent>
    </Tooltip>
  );
}

export function AnalyticsPanel({
  title,
  info,
  aside,
  footer,
  className,
  children,
}: {
  title: string;
  info: string;
  aside?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex min-w-0 flex-col", className)}>
      <div className="flex h-[46px] shrink-0 items-center justify-between gap-3 border-b border-separator px-[18px]">
        <div className="flex min-w-0 items-center gap-[7px]">
          <h2 className="truncate font-sans text-[15px] leading-[18px] font-medium text-foreground">
            {title}
          </h2>
          <AnalyticsInfo content={info} />
        </div>
        {aside ? (
          <div className="flex shrink-0 items-center gap-4 text-label leading-4 text-muted-foreground tabular-nums">
            {aside}
          </div>
        ) : null}
      </div>
      {children}
      {footer}
    </section>
  );
}

export function AnalyticsSwatch({
  className,
  color,
}: {
  className?: string;
  color?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("size-2 shrink-0 rounded-[2px]", className)}
      style={color ? { background: color } : undefined}
    />
  );
}

export function AnalyticsLegendItem({
  label,
  swatch,
  color,
  value,
}: {
  label: string;
  swatch?: string;
  color?: string;
  value?: number;
}) {
  return (
    <span className="flex items-center gap-1.5 text-label leading-4 text-muted-foreground">
      <AnalyticsSwatch className={swatch} color={color} />
      {label}
      {value !== undefined ? (
        <span className="font-medium text-foreground tabular-nums">{value}</span>
      ) : null}
    </span>
  );
}

export function AnalyticsHoverCard({
  trigger,
  footer,
  side = "top",
  align = "center",
  children,
}: {
  trigger: ReactNode;
  footer?: string;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  children: ReactNode;
}) {
  return (
    <HoverCard openDelay={80} closeDelay={60}>
      <HoverCardTrigger asChild>{trigger}</HoverCardTrigger>
      <HoverCardContent
        side={side}
        align={align}
        sideOffset={8}
        className="flex w-auto min-w-[208px] max-w-[280px] flex-col gap-2 rounded-lg px-3.5 py-3 shadow-[0_0_0_1px_var(--stroke-primary),0_12px_28px_-8px_rgb(23_23_23/0.14)]"
      >
        {children}
        {footer ? (
          <div className="flex items-center gap-1 border-t border-separator pt-1.5 text-[11.5px] leading-[14px] font-medium text-foreground">
            {footer}
            <Icon icon={ArrowRight02Icon} size={12} strokeWidth={2} />
          </div>
        ) : null}
      </HoverCardContent>
    </HoverCard>
  );
}

export function AnalyticsHoverRow({
  label,
  value,
  swatch,
  color,
}: {
  label: string;
  value: ReactNode;
  swatch?: string;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="flex items-center gap-1.5 text-label leading-4 text-muted-foreground">
        {swatch || color ? (
          <AnalyticsSwatch className={cn("size-[7px]", swatch)} color={color} />
        ) : null}
        {label}
      </span>
      <span className="text-[12.5px] leading-4 font-semibold text-foreground tabular-nums">
        {value}
      </span>
    </div>
  );
}

export function AnalyticsShowMore({
  total,
  visible,
  step,
  noun,
  onChange,
}: {
  total: number;
  visible: number;
  step: number;
  noun: string;
  onChange: (visible: number) => void;
}) {
  if (total <= step) return null;
  const remaining = total - visible;

  return (
    <div className="mt-auto flex h-[42px] shrink-0 items-center justify-between gap-2 border-t border-separator px-[14px]">
      <span className="text-label leading-4 text-muted-foreground tabular-nums">
        Showing {Math.min(visible, total)} of {total} {noun}
      </span>
      <div className="flex items-center gap-1.5">
        {remaining > step ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange(total)}
            className="h-[26px] rounded-sm px-2.5 text-label font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground"
          >
            Show all
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange(remaining > 0 ? visible + step : step)}
          className="h-[26px] rounded-sm border-border bg-subtle px-2.5 text-label font-medium shadow-none hover:bg-surface-hover"
        >
          {remaining > 0 ? `Show ${Math.min(step, remaining)} more` : "Show fewer"}
        </Button>
      </div>
    </div>
  );
}

export function AnalyticsAxis({
  ticks,
  className,
}: {
  ticks: number[];
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn("border-t border-dashed border-separator pt-2.5", className)}
    >
      <div className="relative h-[14px] text-caption leading-[14px] text-faint-foreground tabular-nums">
        {ticks.map((tick, index) => (
          <span
            key={tick}
            className="absolute top-0 -translate-x-1/2 whitespace-nowrap first:translate-x-0 last:-translate-x-full"
            style={{ left: `${(index / Math.max(ticks.length - 1, 1)) * 100}%` }}
          >
            {tick}
          </span>
        ))}
      </div>
    </div>
  );
}

export function axisTicks(max: number, intervals = 3) {
  const raw = Math.max(max, 1) / intervals;
  const power = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / power;
  const step = Math.max(
    1,
    (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10) * power,
  );
  const count = Math.max(1, Math.ceil(max / step));
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}

export function percentOf(value: number, max: number) {
  return max > 0 ? `${(value / max) * 100}%` : "0%";
}

export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [element, setElement] = useState<T | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const setRef = useCallback((node: T | null) => {
    ref.current = node;
    setElement(node);
  }, []);

  useEffect(() => {
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return [setRef, size, ref] as const;
}

export const ANALYTICS_BAR_LINK_CLASS =
  "rounded-[5px] outline-none transition-[filter,opacity] duration-150 ease-out hover:brightness-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card dark:hover:brightness-110";

export const ANALYTICS_FILTER_TRIGGER_CLASS = cn(
  SECONDARY_ACTION_CLASS,
  "h-[34px] w-auto max-w-56 gap-[7px] px-[11px] font-medium [&_svg]:text-faint-foreground",
);
