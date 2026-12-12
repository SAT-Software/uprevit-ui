"use client";

import Link from "next/link";
import {
  ArrowLeft02Icon,
  Moon02Icon,
  SidebarLeftIcon,
  Sun01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { buttonVariants } from "@uprevit/ui/components/ui/button";
import { cn } from "@uprevit/ui/lib/utils";
import { useDocsLayout } from "fumadocs-ui/layouts/docs";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const THEME_OPTIONS: {
  value: "light" | "dark";
  label: string;
  icon: IconSvgElement;
}[] = [
  { value: "light", label: "Light theme", icon: Sun01Icon },
  { value: "dark", label: "Dark theme", icon: Moon02Icon },
];

const subscribe = () => () => {};

function DocsThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className="flex h-8 items-center gap-0.5 rounded-md border border-stroke-strong bg-card p-[3px] shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-edge-3 dark:bg-surface-2"
    >
      {THEME_OPTIONS.map((option) => {
        const active = mounted && resolvedTheme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={option.label}
            onClick={() => setTheme(option.value)}
            className={cn(
              "flex size-6 cursor-pointer items-center justify-center rounded-sm transition-colors duration-150 ease-out",
              active
                ? "bg-surface-selected text-foreground"
                : "text-faint-foreground hover:text-foreground",
            )}
          >
            <Icon icon={option.icon} size={14} strokeWidth={1.8} />
          </button>
        );
      })}
    </div>
  );
}

export function DocsHeader() {
  const { slots } = useDocsLayout();
  const SearchTrigger = slots.searchTrigger ? slots.searchTrigger.sm : null;
  const SidebarTrigger = slots.sidebar?.trigger;

  return (
    <header
      id="nd-subnav"
      className="[grid-row:1] [grid-column:3/5] md:[grid-column:3/-1] md:in-data-[sidebar-collapsed=true]:[grid-column:1/-1] min-w-0 [contain:inline-size] sticky top-(--fd-docs-row-1) z-30 h-(--fd-header-height) border-b border-separator bg-background/85 backdrop-blur-sm layout:[--fd-header-height:52px]"
    >
      <div className="flex size-full items-center gap-2.5 px-3 sm:px-5">
        {SidebarTrigger ? (
          <SidebarTrigger
            aria-label="Open sidebar"
            className={buttonVariants({
              variant: "ghost",
              size: "icon-sm",
              className: "text-icon md:hidden",
            })}
          >
            <Icon icon={SidebarLeftIcon} size={16} strokeWidth={2} />
          </SidebarTrigger>
        ) : null}
        <span aria-hidden className="h-4 w-px shrink-0 bg-border md:hidden" />
        <p className="truncate text-body-s leading-4 font-medium text-fg-secondary">
          Documentation
        </p>
        <div className="flex-1" />
        {SearchTrigger ? (
          <SearchTrigger
            hideIfDisabled
            className="text-icon hover:text-foreground md:hidden"
          />
        ) : null}
        <DocsThemeSwitch />
        <Link
          href="/dashboard"
          aria-label="Back to app"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-body-s font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors duration-150 ease-out hover:bg-surface-hover dark:bg-surface-2"
        >
          <Icon icon={ArrowLeft02Icon} size={14} strokeWidth={2} />
          <span className="hidden sm:inline">Back to app</span>
        </Link>
      </div>
    </header>
  );
}
