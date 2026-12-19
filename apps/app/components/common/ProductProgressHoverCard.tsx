"use client";

import Link from "next/link";
import {
  ArrowRight02Icon,
  CheckmarkCircle02Icon,
  DashedLineCircleIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import { cn } from "@uprevit/ui/lib/utils";
import type { ReactNode } from "react";
import CircularProgress from "./CircularProgressComponent";

export type ProductProgressTabItem = {
  slug: string;
  label: string;
  completed: boolean;
};

export function ProductProgressHoverCard({
  percentage,
  colorClass,
  size = 18,
  strokeWidth = 2,
  progress,
  product_name,
  tabsCompleted,
  totalTabs,
  tabs,
  updatedLabel,
  href,
  showActions = false,
  actions,
  variant = "ghost",
  trigger,
  align = "start",
}: {
  percentage: number;
  colorClass: string;
  size?: number;
  strokeWidth?: number;
  progress: number;
  product_name: string;
  tabsCompleted: number;
  totalTabs: number;
  tabs?: ProductProgressTabItem[];
  updatedLabel?: string;
  href?: string;
  showActions?: boolean;
  actions?: ReactNode;
  variant?: "ghost" | "secondary";
  trigger?: ReactNode;
  align?: "start" | "center" | "end";
}) {
  return (
    <div onClick={(e) => e.stopPropagation()}>
      <HoverCard openDelay={200} closeDelay={100}>
        <HoverCardTrigger asChild>
          {trigger ?? (
            <Button
              variant={variant}
              className={cn(
                "flex items-center gap-2",
                variant === "ghost" &&
                  "-ml-2 h-8 px-2 hover:bg-surface-hover",
              )}
            >
              <CircularProgress
                percentage={percentage}
                colorClass={colorClass}
                size={size}
                strokeWidth={strokeWidth}
              />
              <span className="text-body-s leading-4 font-medium text-foreground tabular-nums">
                {progress}%
              </span>
            </Button>
          )}
        </HoverCardTrigger>
        <HoverCardContent
          className={cn(
            "overflow-hidden rounded-xl border border-border bg-popover p-0 shadow-lg",
            tabs?.length ? "w-[360px]" : "w-72",
          )}
          align={align}
          sideOffset={6}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="flex flex-col">
            <div className="flex items-start justify-between gap-2 border-b border-separator px-3.5 py-3">
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="truncate text-body-s leading-4 font-medium text-foreground">
                  {product_name}
                </p>
                <p className="text-label leading-4 text-icon tabular-nums">
                  {tabsCompleted} of {totalTabs} tabs complete
                </p>
              </div>
              {!tabs?.length ? (
                <span className="shrink-0 rounded-sm bg-muted px-1.5 py-0.5 text-caption font-medium text-foreground tabular-nums">
                  {percentage}%
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-2.5 px-3.5 py-3">
              <div className="flex h-1.5 items-stretch gap-[3px]">
                {Array.from({ length: Math.max(totalTabs, 1) }).map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "min-w-0 flex-1 rounded-[3px] transition-colors",
                      i < tabsCompleted
                        ? "bg-primary"
                        : "bg-stroke-primary dark:bg-edge-2",
                    )}
                  />
                ))}
              </div>

              {tabs?.length ? (
                <ul className="flex flex-col gap-[7px]">
                  {tabs.map((tab) => (
                    <li
                      key={tab.slug}
                      className="flex items-center gap-2 text-label leading-4"
                    >
                      <Icon
                        icon={
                          tab.completed
                            ? CheckmarkCircle02Icon
                            : DashedLineCircleIcon
                        }
                        size={14}
                        strokeWidth={2}
                        className={cn(
                          "shrink-0",
                          tab.completed
                            ? "text-success-strong"
                            : "text-faint-foreground/60",
                        )}
                      />
                      <span
                        className={cn(
                          "truncate",
                          tab.completed
                            ? "text-fg-secondary"
                            : "font-medium text-foreground",
                        )}
                      >
                        {tab.label}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            {showActions && actions ? (
              <div className="border-t border-separator px-3.5 py-2.5">
                {actions}
              </div>
            ) : updatedLabel || href ? (
              <div className="flex h-10 items-center justify-between gap-2 border-t border-separator px-3.5">
                <span className="truncate text-label leading-4 text-faint-foreground">
                  {updatedLabel ?? ""}
                </span>
                {href ? (
                  <Link
                    href={href}
                    className="group/open inline-flex shrink-0 items-center gap-1 rounded-sm text-label leading-4 font-medium text-fg-secondary transition-colors duration-150 ease-out hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Open
                    <Icon
                      icon={ArrowRight02Icon}
                      size={12}
                      strokeWidth={2}
                      className="transition-transform duration-150 ease-out group-hover/open:translate-x-0.5"
                    />
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}
