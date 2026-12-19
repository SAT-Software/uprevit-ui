"use client";

import {
  AlertCircleIcon,
  Clock01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Avatar, AvatarFallback } from "@uprevit/ui/components/ui/avatar";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { ActivityLogsTimelineSkeleton } from "@/features/workspace/logs/ActivityLogsTimelineSkeleton";
import {
  SettingsDotChip,
  getInitials,
} from "@/features/workspace/settings/SettingsPrimitives";
import type { PlatformAuditLogItem } from "@/types/platform-admin";
import { formatToLocalDateTime } from "@/utils/formatDateAndTimeLocal";

type PlatformAuditLogsTimelineProps = {
  logs: PlatformAuditLogItem[];
  className?: string;
  isInitialLoading?: boolean;
  isFetchingNextPage?: boolean;
  isError?: boolean;
  onRetry?: () => void;
};

const formatShortRelativeTime = (isoDate: string): string => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(date);
  }
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w`;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
};

export function PlatformAuditLogsTimeline({
  logs,
  className,
  isInitialLoading = false,
  isFetchingNextPage = false,
  isError = false,
  onRetry,
}: PlatformAuditLogsTimelineProps) {
  if (isInitialLoading) {
    return <ActivityLogsTimelineSkeleton className={className} />;
  }

  if (isError) {
    return (
      <ErrorState
        variant="panel"
        embedded
        icon={Clock01Icon}
        title="Failed to load audit logs"
        onRetry={onRetry}
        className={cn("min-h-48", className)}
      />
    );
  }

  if (!logs.length) {
    return (
      <EmptyState
        embedded
        icon={Clock01Icon}
        title="No audit events found"
        className={cn("min-h-48", className)}
      />
    );
  }

  return (
    <div className={cn("divide-y divide-separator", className)}>
      {logs.map((log) => {
        const actorName =
          log.actor.name || log.actor.email || "Unknown operator";
        const isFailed = log.status === "failed";

        return (
          <div key={log.id} className="flex flex-col gap-2 px-5 py-3.5">
            <div className="flex items-start gap-3">
              <div className="relative size-8 shrink-0">
                <Avatar className="size-8 border border-stroke-primary dark:border-edge-2">
                  <AvatarFallback className="bg-muted text-caption font-semibold text-muted-foreground dark:bg-surface-3">
                    {getInitials(actorName) || "?"}
                  </AvatarFallback>
                </Avatar>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -right-[3px] -bottom-[3px] flex size-[16px] items-center justify-center rounded-full border border-stroke-strong bg-card shadow-[0_1px_2px_rgb(0_0_0/0.06)] dark:border-edge-3 dark:bg-surface-3",
                    isFailed ? "text-destructive" : "text-fg-secondary",
                  )}
                >
                  <Icon
                    icon={isFailed ? AlertCircleIcon : Tick02Icon}
                    size={9}
                    strokeWidth={2.4}
                  />
                </span>
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 text-body-s leading-[18px] text-foreground">
                    <span className="font-semibold">{actorName}</span>{" "}
                    <span className="text-muted-foreground">{log.summary}</span>
                  </p>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="shrink-0 pt-0.5 text-[11.5px] leading-[14px] text-faint-foreground tabular-nums">
                        {formatShortRelativeTime(log.occurredAt)}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="left">
                      {formatToLocalDateTime(log.occurredAt)}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-label leading-4 text-muted-foreground tabular-nums">
                    {formatToLocalDateTime(log.occurredAt)}
                  </span>
                  {isFailed ? (
                    <SettingsDotChip
                      tone="destructive"
                      className="h-5 px-1.5 text-caption"
                    >
                      Failed
                    </SettingsDotChip>
                  ) : null}
                </div>
                {isFailed && log.errorMessage ? (
                  <p className="mt-1 rounded-md border border-destructive/25 bg-destructive-soft px-2.5 py-1.5 text-label leading-4 text-destructive-strong dark:bg-destructive/10">
                    {log.errorMessage}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
      {isFetchingNextPage ? (
        <div className="flex items-center justify-center py-4 text-muted-foreground">
          <Spinner className="size-4" />
        </div>
      ) : null}
    </div>
  );
}
