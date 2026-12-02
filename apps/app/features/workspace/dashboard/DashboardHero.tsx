"use client";

import CreateProductDialog from "@/features/workspace/products/CreateProductDialog";
import type { DashboardStats } from "@/hooks/dashboard/useGetDashboardStats";
import { useGetUser } from "@/hooks/user/useGetUser";
import { isAdminProfile } from "@/utils/isAdmin";
import {
  AlertCircleIcon,
  PlusSignIcon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useAuth } from "react-oidc-context";

const CHIP_CLASS =
  "flex h-7 items-center gap-1.5 rounded-sm border border-border bg-card px-2.5 text-body-s leading-4 text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring";

const noopSubscribe = () => () => {};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function TodoChips({
  todos,
  isLoading,
  isError,
  onRetry,
}: {
  todos?: DashboardStats["my_todos"];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  if (isLoading) {
    return (
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Skeleton className="h-7 w-44 rounded-pill" />
        <Skeleton className="h-7 w-36 rounded-pill" />
        <Skeleton className="h-7 w-40 rounded-pill" />
      </div>
    );
  }

  if (isError || !todos) {
    return (
      <div
        role="alert"
        className="flex items-center gap-2 pt-1 text-body-s text-muted-foreground"
      >
        <Icon
          icon={AlertCircleIcon}
          size={14}
          strokeWidth={2}
          className="text-destructive"
        />
        Couldn&apos;t load your to-dos.
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-sm font-medium text-foreground underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Try again
        </button>
      </div>
    );
  }

  const chips = [
    {
      count: todos.pending_reviews,
      label: "waiting for your review",
      dot: "bg-stage-review",
      href: "/workflows?tab=my-tasks",
    },
    {
      count: todos.ready_to_complete,
      label: "ready to complete",
      dot: "bg-stage-released",
      href: "/workflows?tab=created-by-me",
    },
    {
      count: todos.open_change_requests,
      label:
        todos.open_change_requests === 1
          ? "change request to address"
          : "change requests to address",
      dot: "bg-stage-submitted",
      href: "/workflows?tab=created-by-me",
    },
  ].filter((chip) => chip.count > 0);

  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      {chips.length === 0 ? (
        <span className={CHIP_CLASS}>
          <span className="size-1.5 shrink-0 rounded-pill bg-faint-foreground" />
          Nothing needs you yet
        </span>
      ) : (
        chips.map((chip) => (
          <Link
            key={chip.label}
            href={chip.href}
            className={cn(CHIP_CLASS, "hover:bg-surface-hover")}
          >
            <span
              className={cn("size-1.5 shrink-0 rounded-pill", chip.dot)}
            />
            <span className="tabular-nums">{chip.count}</span> {chip.label}
          </Link>
        ))
      )}
    </div>
  );
}

export function DashboardHero({
  stats,
  isLoading,
  isError,
  onRetry,
}: {
  stats?: DashboardStats;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  const auth = useAuth();
  const { data: userData } = useGetUser();
  const firstName = userData?.user?.name?.split(" ")[0];
  const isNewWorkspace =
    stats?.total_departments === 0 &&
    stats?.total_projects === 0 &&
    stats?.total_products === 0;
  const timeGreeting = useSyncExternalStore(
    noopSubscribe,
    getGreeting,
    () => "Welcome back",
  );
  const greeting = isNewWorkspace ? "Welcome to Uprevit" : timeGreeting;

  return (
    <header className="relative flex flex-col gap-4 overflow-hidden border-b border-separator px-5 pt-5 pb-4 md:flex-row md:items-end md:justify-between md:gap-8">
      <div
        aria-hidden
        className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
      />
      <div className="relative flex min-w-0 flex-col gap-1.5">
        <h1 className="font-sans text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
          {firstName ? `${greeting}, ${firstName}` : greeting}
        </h1>
        <p className="text-[15px] leading-[22px] text-muted-foreground">
          {isNewWorkspace
            ? "Your workspace is ready. Start by creating a department."
            : "Here is what needs you this week."}
        </p>
        <TodoChips
          todos={stats?.my_todos}
          isLoading={isLoading}
          isError={isError}
          onRetry={onRetry}
        />
      </div>
      <div className="relative flex shrink-0 items-center gap-2">
        {isAdminProfile(auth.user?.profile) && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                asChild
                variant="outline"
                size="default"
                className="h-9 rounded-md bg-card px-3.5 text-body-m shadow-[0_1px_2px_rgb(0_0_0/0.05)] transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] has-[>svg]:px-3"
              >
                <Link href="/products/import">
                  <Icon icon={Upload04Icon} size={15} strokeWidth={2} />
                  Import
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Import products</TooltipContent>
          </Tooltip>
        )}
        <CreateProductDialog
          trigger={
            <Button
              size="default"
              className="h-9 rounded-md border border-primary-700 px-3.5 text-body-m shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(106_18_220/0.25)] transition-[color,background-color,transform] duration-150 ease-out hover:bg-primary-hover active:scale-[0.97] has-[>svg]:px-3 dark:[&_svg]:text-primary-foreground"
            >
              <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
              New product
            </Button>
          }
        />
      </div>
    </header>
  );
}
