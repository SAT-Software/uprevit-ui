"use client";

import { cn } from "@uprevit/ui/lib/utils";
import { type UIEvent, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { InfoTooltip } from "@/components/common/InfoTooltip";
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import { useAuth } from "react-oidc-context";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  FilterVerticalIcon,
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
  tooltip = "All the timeline logs for this scope. When it was created or updated. What was updated/created/deleted. The user/admin who took the action. Date and time",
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
    }, 600);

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
            Show Activity logs of this {scopeType}
          </TooltipContent>
        </Tooltip>
      )}
      <SheetContent
        className="flex flex-col gap-0 overflow-hidden p-0"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <SheetHeader className="flex flex-row items-center gap-2 border-b border-separator px-4 py-3">
          <SheetTitle className="font-sans text-body-m font-medium text-foreground">
            {title}
          </SheetTitle>
          {entityName ? (
            <span className="truncate rounded-sm bg-muted px-2 py-0.5 text-caption font-medium text-muted-foreground">
              {entityName}
            </span>
          ) : null}
          <InfoTooltip
            className="mt-0.5"
            ContentClassName="z-105"
            content={tooltip}
          />
        </SheetHeader>
        <div
          ref={setPortalContainer}
          className="flex min-h-0 flex-1 flex-col pt-10"
        >
          <div className="flex h-11 shrink-0 items-center justify-start gap-1.5 border-b border-separator bg-background px-3">
            <InputGroup size="sm" className="h-7 w-full rounded-sm bg-card">
              <InputGroupAddon>
                <Icon icon={Search02Icon} size={13} strokeWidth={2} className="text-icon" />
              </InputGroupAddon>
              <InputGroupInput
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search logs…"
                className="w-full text-label"
              />
            </InputGroup>
            <Select value={action} onValueChange={setAction}>
              <SelectTrigger className="group h-7 w-auto shrink-0 rounded-sm border-border bg-card px-2 text-label truncate">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex min-w-0 items-center gap-1">
                      <Icon
                        icon={FilterVerticalIcon}
                        size={13}
                        strokeWidth={2}
                        className="shrink-0 text-icon transition-colors duration-150 ease-out group-hover:text-foreground"
                      />
                      <SelectValue placeholder="Action" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>Filter logs by action</TooltipContent>
                </Tooltip>
              </SelectTrigger>
              <SelectContent container={portalContainer} className="z-110">
                {actionFilters.map((option) => (
                  <SelectItem key={option.value} value={option.value} className="text-label">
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
                  className="size-7 shrink-0 rounded-sm border-border bg-card text-icon hover:bg-surface-hover hover:text-foreground"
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
              className="w-auto py-3 pl-4 pr-3"
              isInitialLoading={isLoading}
              isFetchingNextPage={isFetchingNextPage}
              isError={isError && !data}
              onRetry={() => refetch()}
            />
          </div>
          {!isLoading && logs.length > 0 && (
            <div className="flex h-9 shrink-0 items-center justify-between border-t border-separator px-4 text-caption text-muted-foreground">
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
