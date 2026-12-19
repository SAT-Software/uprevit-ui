"use client";

import { cn } from "@uprevit/ui/lib/utils";
import { type UIEvent, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ActivityLogsTimeline } from "@/features/workspace/logs/ActivityLogsTimeline";
import { useGetAuditLogsInfinite } from "@/hooks/audit-logs/useGetAuditLogs";
import { AuditScopeType } from "@/types/audit-log";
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
import { useAuth } from "react-oidc-context";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Cancel01Icon,
  Refresh04Icon,
  Search02Icon,
} from "@hugeicons/core-free-icons";

const actionFilters = [
  { value: "all", label: "All actions" },
  { value: "create", label: "Create" },
  { value: "update", label: "Update" },
  { value: "delete", label: "Delete" },
  { value: "move", label: "Move" },
  { value: "archive", label: "Archive" },
  { value: "restore", label: "Restore" },
  { value: "submit", label: "Submit" },
  { value: "link", label: "Link" },
  { value: "unlink", label: "Unlink" },
];

type ActivityLogsSheetProps = {
  scopeType: AuditScopeType;
  scopeId: string;
  title?: string;
  entityName?: string;
  tooltip?: string;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ActivityLogsSheet({
  scopeType,
  scopeId,
  title = "Activity Logs",
  entityName,
  tooltip,
  trigger,
  open,
  onOpenChange,
}: ActivityLogsSheetProps) {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const workspaceId = auth.user?.profile?.workspaceId as string | undefined;
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [action, setAction] = useState("all");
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
      workspaceId: workspaceId ?? "",
      scopeType,
      scopeId,
      limit: 10,
      search: debouncedSearch.trim() || undefined,
      actions: action === "all" ? undefined : [action],
    }),
    [action, debouncedSearch, scopeId, scopeType, workspaceId],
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
  } = useGetAuditLogsInfinite(filters);

  const logs = data?.pages.flatMap((page) => page.result.logs) ?? [];

  const handleRefreshLogs = () => {
    void queryClient.invalidateQueries({ queryKey: ["audit-logs-infinite"] });
    void queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
  };

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const nearBottom =
      target.scrollTop + target.clientHeight >= target.scrollHeight - 40;

    if (nearBottom && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  };

  const isControlled = open !== undefined;
  const totalCount = data?.pages?.[0]?.result?.pagination?.totalCount;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {!isControlled && (
        <Tooltip>
          <TooltipTrigger asChild>
            <SheetTrigger asChild>
              {trigger ?? <Button variant="outline">Open</Button>}
            </SheetTrigger>
          </TooltipTrigger>
          <TooltipContent>
            {tooltip ?? `Show activity logs for this ${scopeType}`}
          </TooltipContent>
        </Tooltip>
      )}
      <SheetContent
        className="flex flex-col gap-0 overflow-hidden bg-card p-0 sm:max-w-[460px] dark:border-edge-2"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <SheetHeader className="static flex h-auto w-full shrink-0 flex-row items-center gap-2 border-b border-separator bg-card px-5 py-3.5 pr-12">
          <SheetTitle className="font-sans text-[15px] leading-5 font-semibold text-foreground">
            {title}
          </SheetTitle>
          {entityName ? (
            <span className="max-w-[200px] truncate rounded-[4px] border border-stroke-primary bg-muted px-2 py-0.5 text-caption leading-[14px] font-medium text-muted-foreground dark:border-edge-2 dark:bg-surface-3">
              {entityName}
            </span>
          ) : null}
        </SheetHeader>
        <div
          ref={setPortalContainer}
          className="flex min-h-0 flex-1 flex-col"
        >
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
            <Select value={action} onValueChange={setAction}>
              <SelectTrigger
                aria-label="Filter logs by action"
                className="h-7 w-auto shrink-0 gap-1.5 rounded-sm border-border bg-card px-2.5 text-label font-medium text-foreground shadow-none dark:border-edge-3 dark:bg-surface-3"
              >
                <SelectValue placeholder="All actions" />
              </SelectTrigger>
              <SelectContent container={portalContainer} className="z-110">
                {actionFilters.map((option) => (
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
            <ActivityLogsTimeline
              logs={logs}
              isInitialLoading={isLoading}
              isFetchingNextPage={isFetchingNextPage}
              isError={isError && !data}
              onRetry={() => refetch()}
            />
          </div>
          {!isLoading && logs.length > 0 && (
            <div className="flex h-10 shrink-0 items-center justify-between border-t border-separator bg-subtle px-5 text-[11.5px] leading-[14px] text-faint-foreground dark:bg-surface-2">
              <span className="tabular-nums">
                Showing {logs.length}
                {typeof totalCount === "number" ? ` of ${totalCount}` : ""} events
              </span>
              {hasNextPage ? <span>Scroll to load more</span> : null}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default ActivityLogsSheet;
