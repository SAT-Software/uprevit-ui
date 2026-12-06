"use client";

import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  Clock01Icon,
  Delete02Icon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { ErrorState } from "@/components/common/ErrorState";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@uprevit/ui/components/ui/avatar";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";

import { AuditLogV2, AuditLogV2Change } from "@/types/audit-log";
import { formatToLocalDateTime } from "@/utils/formatDateAndTimeLocal";
import {
  formatAuditChangePath,
  getVisibleAuditChanges,
  hasAuditChangeValue,
} from "./auditLogChanges";

import { ActivityLogsTimelineSkeleton } from "./ActivityLogsTimelineSkeleton";

type ActivityLogsTimelineProps = {
  logs: AuditLogV2[];
  className?: string;
  isInitialLoading?: boolean;
  isFetchingNextPage?: boolean;
  isError?: boolean;
  onRetry?: () => void;
};

const formatChangeValue = (value: unknown): string => {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (Array.isArray(value)) {
    if (!value.length) return "—";
    if (value.every((item) => typeof item !== "object" || item === null)) {
      return value.map(formatChangeValue).join(", ");
    }
    const labels = value
      .slice(0, 3)
      .map((item) => {
        if (item && typeof item === "object") {
          const rec = item as Record<string, unknown>;
          const picked =
            rec.label ??
            rec.name ??
            rec.standard ??
            rec.component_number ??
            rec.text ??
            rec.code;
          if (typeof picked === "string" && picked.trim()) return picked;
        }
        return null;
      })
      .filter((v): v is string => Boolean(v));
    if (labels.length > 0) {
      const extra = value.length > labels.length ? ` (+${value.length - labels.length} more)` : "";
      return `${value.length} items: ${labels.join(", ")}${extra}`;
    }
    return `${value.length} ${value.length === 1 ? "item" : "items"}`;
  }

  if (typeof value === "object" && "label" in value) {
    const { label, value: fieldValue } = value as {
      label: unknown;
      value?: unknown;
    };
    return `${formatChangeValue(label)}: ${formatChangeValue(fieldValue)}`;
  }

  try {
    const serialized = JSON.stringify(value);
    return serialized.length > 180 ? `${serialized.slice(0, 177)}…` : serialized;
  } catch {
    return String(value);
  }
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

const hasChangeValue = hasAuditChangeValue;

type ChangeValueVariant = "old" | "new" | "added" | "deleted";

const changeValueStyles: Record<
  ChangeValueVariant,
  { dot: string; text: string }
> = {
  old: {
    dot: "border-diff-previous bg-diff-previous-soft",
    text: "text-diff-previous",
  },
  new: {
    dot: "border-diff-updated bg-diff-updated-soft",
    text: "text-diff-updated",
  },
  added: {
    dot: "border-diff-added bg-diff-added-soft",
    text: "text-diff-added",
  },
  deleted: {
    dot: "border-diff-removed bg-diff-removed-soft",
    text: "text-diff-removed",
  },
};

function ChangeDot({ variant }: { variant: ChangeValueVariant }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-1 size-[7px] shrink-0 rounded-full border-[1.5px]",
        changeValueStyles[variant].dot,
      )}
    />
  );
}

function ChangeLine({
  variant,
  prefix,
  value,
  raw,
}: {
  variant: ChangeValueVariant;
  prefix?: string;
  value: unknown;
  raw?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-start gap-[7px]">
      <ChangeDot variant={variant} />
      <p
        className={cn(
          "min-w-0 flex-1 text-label leading-4 break-words",
          changeValueStyles[variant].text,
        )}
      >
        {prefix ? `${prefix} ` : ""}
        {raw ? JSON.stringify(value) : formatChangeValue(value)}
      </p>
    </div>
  );
}

function ActivityLogChangeItem({ change }: { change: AuditLogV2Change }) {
  const hasFrom = hasChangeValue(change.from);
  const hasTo = hasChangeValue(change.to);

  if (!hasFrom && !hasTo) return null;

  const raw =
    hasFrom &&
    hasTo &&
    formatChangeValue(change.from) === formatChangeValue(change.to);

  return (
    <div className="flex flex-col gap-[5px] py-2.5 first:pt-0 last:pb-0">
      <p className="text-caption leading-[14px] font-semibold text-muted-foreground">
        {formatAuditChangePath(change.path)}
      </p>
      {hasFrom && hasTo ? (
        <div className="flex flex-col gap-1">
          <ChangeLine variant="old" value={change.from} raw={raw} />
          <ChangeLine variant="new" value={change.to} raw={raw} />
        </div>
      ) : hasTo ? (
        <ChangeLine variant="added" prefix="Added" value={change.to} />
      ) : hasFrom ? (
        <ChangeLine variant="deleted" prefix="Removed" value={change.from} />
      ) : null}
    </div>
  );
}

function ActionBadge({ action }: { action: AuditLogV2["action"] }) {
  if (action === "create" || action === "restore" || action === "link") {
    return (
      <span
        aria-hidden="true"
        className="absolute -right-0.5 -bottom-0.5 flex size-[15px] items-center justify-center rounded-full border border-success/25 bg-success-soft text-success ring-2 ring-card"
      >
        <Icon icon={Add01Icon} size={8} strokeWidth={3} />
      </span>
    );
  }
  if (action === "delete" || action === "archive" || action === "unlink") {
    return (
      <span
        aria-hidden="true"
        className="absolute -right-0.5 -bottom-0.5 flex size-[15px] items-center justify-center rounded-full border border-destructive/25 bg-destructive-soft text-destructive ring-2 ring-card"
      >
        <Icon icon={Delete02Icon} size={8} strokeWidth={2.5} />
      </span>
    );
  }
  if (action === "submit" || action === "move") {
    return (
      <span
        aria-hidden="true"
        className="absolute -right-0.5 -bottom-0.5 flex size-[15px] items-center justify-center rounded-full border border-warning/25 bg-warning-soft text-warning ring-2 ring-card"
      >
        <Icon icon={PencilEdit02Icon} size={8} strokeWidth={2.5} />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="absolute -right-0.5 -bottom-0.5 flex size-[15px] items-center justify-center rounded-full border border-info/25 bg-info-soft text-info ring-2 ring-card"
    >
      <Icon icon={PencilEdit02Icon} size={8} strokeWidth={2.5} />
    </span>
  );
}

function getActorInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

function ActivityLogRow({
  log,
  defaultExpanded,
}: {
  log: AuditLogV2;
  defaultExpanded: boolean;
}) {
  const visibleChanges = getVisibleAuditChanges(log.changes ?? []);
  const hasChanges = visibleChanges.length > 0;
  const [expanded, setExpanded] = useState(defaultExpanded && hasChanges);
  const actorName = log.actor?.name || "Unknown";

  const changePreview = hasChanges
    ? `${visibleChanges.length} ${visibleChanges.length === 1 ? "change" : "changes"} — ${visibleChanges
        .slice(0, 2)
        .map((c) => formatAuditChangePath(c.path))
        .join(", ")}${visibleChanges.length > 2 ? ` +${visibleChanges.length - 2}` : ""}`
    : null;

  return (
    <div className="flex flex-col gap-2.5 px-5 py-3.5">
      <div className="flex items-start gap-3">
        <div className="relative size-8 shrink-0">
          <Avatar className="size-8 border border-stroke-primary dark:border-edge-2">
            {log.actor?.profileAvatar ? (
              <AvatarImage src={log.actor.profileAvatar} alt={actorName} />
            ) : null}
            <AvatarFallback className="bg-muted text-caption font-semibold text-muted-foreground dark:bg-surface-3">
              {getActorInitials(actorName)}
            </AvatarFallback>
          </Avatar>
          <ActionBadge action={log.action} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 text-body-s leading-[18px] text-foreground">
              <span className="font-semibold">{actorName}</span>{" "}
              <span className="text-muted-foreground">{log.summary}</span>
            </p>
            <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="text-[11.5px] leading-[14px] text-faint-foreground tabular-nums">
                    {formatShortRelativeTime(log.occurredAt)}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="left">
                  {formatToLocalDateTime(log.occurredAt)}
                </TooltipContent>
              </Tooltip>
              {hasChanges ? (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  aria-expanded={expanded}
                  aria-label={expanded ? "Collapse changes" : "Expand changes"}
                  className={cn(
                    "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-icon transition-colors duration-150 ease-out hover:bg-muted hover:text-foreground",
                    expanded && "bg-muted text-foreground",
                  )}
                >
                  <Icon
                    icon={expanded ? ArrowUp01Icon : ArrowDown01Icon}
                    size={11}
                    strokeWidth={2.2}
                  />
                </button>
              ) : null}
            </div>
          </div>
          {changePreview ? (
            <p className="truncate text-label leading-4 text-muted-foreground">
              {changePreview}
            </p>
          ) : (
            <p className="text-label leading-4 text-muted-foreground">
              {formatToLocalDateTime(log.occurredAt)}
            </p>
          )}
        </div>
      </div>

      {hasChanges && expanded ? (
        <div className="divide-y divide-separator rounded-md border border-stroke-primary bg-subtle px-3 py-2.5 dark:border-edge-2 dark:bg-surface-2">
          {visibleChanges.map((change, index) => (
            <ActivityLogChangeItem
              key={`${log._id}-${change.path}-${index}`}
              change={change}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ActivityLogsTimeline({
  logs,
  className,
  isInitialLoading = false,
  isFetchingNextPage = false,
  isError = false,
  onRetry,
}: ActivityLogsTimelineProps) {
  if (isInitialLoading) {
    return <ActivityLogsTimelineSkeleton className={className} />;
  }

  if (isError) {
    return (
      <ErrorState
        variant="panel"
        embedded
        icon={Clock01Icon}
        title="Failed to load activity logs"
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
        title="No activity logs found"
        className={cn("min-h-48", className)}
      />
    );
  }

  return (
    <div className={cn("divide-y divide-separator", className)}>
      {logs.map((log, index) => (
        <ActivityLogRow
          key={log._id}
          log={log}
          defaultExpanded={index === 0}
        />
      ))}
      {isFetchingNextPage ? (
        <div className="flex items-center justify-center py-4 text-muted-foreground">
          <Spinner className="size-4" />
        </div>
      ) : null}
    </div>
  );
}
