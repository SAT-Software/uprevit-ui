"use client";

import { type UIEvent, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Cancel01Icon,
  ProfileIcon,
  Refresh04Icon,
  Search02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@uprevit/ui/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { PlatformAuditLogsTimeline } from "@/features/platform-admin/PlatformAuditLogsTimeline";
import { useGetPlatformAuditLogsInfinite } from "@/hooks/platform-admin/useGetPlatformAuditLogsInfinite";

const statusFilters = [
  { value: "all", label: "All statuses" },
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
];

type PlatformAuditLogsSheetProps = {
  workspaceId?: string;
  title?: string;
  tooltip?: string;
  trigger?: React.ReactNode;
};

export function PlatformAuditLogsSheet({
  workspaceId,
  title = "Audit logs",
  tooltip = "Track admin actions, access checks, and changes across the platform.",
  trigger,
}: PlatformAuditLogsSheetProps) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(
    null,
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [search]);

  const filters = useMemo(
    () => ({
      workspaceId,
      limit: 10,
      sort: "occurredAt",
      order: "desc" as const,
      search: debouncedSearch.trim() || undefined,
      status:
        status === "all" ? undefined : (status as "success" | "failed"),
    }),
    [debouncedSearch, status, workspaceId],
  );

  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isError,
    refetch,
  } = useGetPlatformAuditLogsInfinite(filters);

  const logs = data?.pages.flatMap((page) => page.items) ?? [];
  const totalCount = data?.pages?.[0]?.pagination?.total;

  const handleRefreshLogs = () => {
    void queryClient.invalidateQueries({
      queryKey: ["platform-admin", "audit-logs-infinite"],
    });
    void queryClient.invalidateQueries({
      queryKey: ["platform-admin", "audit-logs"],
    });
  };

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const nearBottom =
      target.scrollTop + target.clientHeight >= target.scrollHeight - 40;

    if (nearBottom && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  };

  return (
    <Sheet>
      <Tooltip>
        <TooltipTrigger asChild>
          <SheetTrigger asChild>
            {trigger ?? (
              <Button type="button" variant="outline" size="sm">
                <Icon icon={ProfileIcon} size={14} strokeWidth={1.8} />
                Logs
              </Button>
            )}
          </SheetTrigger>
        </TooltipTrigger>
        <TooltipContent>{tooltip}</TooltipContent>
      </Tooltip>
      <SheetContent
        className="flex flex-col gap-0 overflow-hidden bg-card p-0 sm:max-w-[460px] dark:border-edge-2"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <SheetHeader className="static flex h-auto w-full shrink-0 flex-row items-center gap-2 border-b border-separator bg-card px-5 py-3.5 pr-12">
          <SheetTitle className="font-sans text-[15px] leading-5 font-semibold text-foreground">
            {title}
          </SheetTitle>
        </SheetHeader>
        <div ref={setPortalContainer} className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center gap-1.5 border-b border-separator bg-subtle px-5 py-2.5 dark:bg-surface-2">
            <div className="flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-sm border border-border bg-card px-2 transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 dark:border-edge-3 dark:bg-surface-3">
              <Icon
                icon={Search02Icon}
                size={13}
                strokeWidth={2}
                className="shrink-0 text-icon"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search logs…"
                aria-label="Search logs"
                className="min-w-0 flex-1 bg-transparent text-label leading-4 text-foreground placeholder:text-faint-foreground focus:outline-none"
              />
              {search ? (
                <button
                  type="button"
                  aria-label="Clear log search"
                  onClick={() => setSearch("")}
                  className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-xs text-icon transition-colors hover:bg-surface-hover hover:text-foreground"
                >
                  <Icon icon={Cancel01Icon} size={11} strokeWidth={2.25} />
                </button>
              ) : null}
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger
                aria-label="Filter logs by status"
                className="h-7 w-auto shrink-0 gap-1.5 rounded-sm border-border bg-card px-2.5 text-label font-medium text-foreground shadow-none dark:border-edge-3 dark:bg-surface-3"
              >
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent container={portalContainer} className="z-110">
                {statusFilters.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    className="text-label"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-xs"
                  className="size-7 shrink-0 rounded-sm border-border bg-card text-icon shadow-none hover:bg-surface-hover hover:text-foreground dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-4"
                  onClick={handleRefreshLogs}
                  disabled={isFetching}
                  aria-label="Refresh logs"
                >
                  <Icon
                    icon={Refresh04Icon}
                    size={13}
                    strokeWidth={2}
                    className={cn(isFetching && "animate-spin")}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Refresh logs</TooltipContent>
            </Tooltip>
          </div>
          <div
            className="min-h-0 flex-1 overflow-y-auto"
            onScroll={handleScroll}
          >
            <PlatformAuditLogsTimeline
              logs={logs}
              isInitialLoading={isLoading}
              isFetchingNextPage={isFetchingNextPage}
              isError={isError && !data}
              onRetry={() => refetch()}
            />
          </div>
          {!isLoading && logs.length > 0 ? (
            <div className="flex h-10 shrink-0 items-center justify-between border-t border-separator bg-subtle px-5 text-[11.5px] leading-[14px] text-faint-foreground dark:bg-surface-2">
              <span className="tabular-nums">
                Showing {logs.length}
                {typeof totalCount === "number" ? ` of ${totalCount}` : ""} events
              </span>
              {hasNextPage ? <span>Scroll to load more</span> : null}
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
