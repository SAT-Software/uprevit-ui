"use client";

import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "react-oidc-context";
import {
  ArrowDown01Icon,
  Calendar03Icon,
  Cancel01Icon,
  Clock01Icon,
  Download04Icon,
  FilterIcon,
} from "@hugeicons/core-free-icons";
import { endOfDay, format, startOfDay, subDays } from "date-fns";
import type { DateRange } from "react-day-picker";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@uprevit/ui/components/ui/avatar";
import { Button } from "@uprevit/ui/components/ui/button";
import { FileType } from "@uprevit/ui/components/ui/file-type";
import { Calendar } from "@uprevit/ui/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import {
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
  WorkspaceTableSearchInput,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  SettingsDotChip,
  type SettingsDotTone,
  getInitials,
} from "@/features/workspace/settings/SettingsPrimitives";
import { useEnqueueAuditLogExport } from "@/hooks/audit-logs/useAuditLogExport";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { useConfirmWorkspaceNotPaused } from "@/hooks/billing/useWorkspacePause";
import { useGetAuditLogs } from "@/hooks/audit-logs/useGetAuditLogs";
import { useGetExportJobs } from "@/hooks/exports/useExportJobs";
import { useGetAllUsersByWorkspace } from "@/hooks/user/useGetAllUsersByWorkspace";
import type { AuditLogV2, AuditScopeType } from "@/types/audit-log";
import type { ExportJobSummary } from "@/types/export-job";
import { ActivityLogChangeItem } from "./ActivityLogsTimeline";
import { getVisibleAuditChanges } from "./auditLogChanges";

type ActivityLogsPanelProps = {
  scopeType: AuditScopeType;
  scopeId?: string;
};

const PAGE_LIMIT = 10;

const ACTIONS: Record<
  AuditLogV2["action"],
  { filter: string; label: string; tone: SettingsDotTone }
> = {
  create: { filter: "Create", label: "Created", tone: "success" },
  update: { filter: "Update", label: "Updated", tone: "info" },
  delete: { filter: "Delete", label: "Deleted", tone: "destructive" },
  move: { filter: "Move", label: "Moved", tone: "neutral" },
  archive: { filter: "Archive", label: "Archived", tone: "destructive" },
  restore: { filter: "Restore", label: "Restored", tone: "success" },
  submit: { filter: "Submit", label: "Submitted", tone: "info" },
  link: { filter: "Link", label: "Linked", tone: "neutral" },
  unlink: { filter: "Unlink", label: "Unlinked", tone: "neutral" },
};

const actionFilters = [
  { value: "all", label: "All actions" },
  ...Object.entries(ACTIONS).map(([value, { filter }]) => ({ value, label: filter })),
];

const ENTITY_LABELS: Record<string, string> = {
  product: "Product",
  project: "Project",
  department: "Department",
  source_file: "Source file",
  source_folder: "Source folder",
  workflow: "Workflow",
  user: "Member",
  workspace: "Workspace",
};

const entityFilters = [
  { value: "all", label: "All records" },
  ...Object.entries(ENTITY_LABELS).map(([value, label]) => ({ value, label })),
];

const exportStatus: Record<
  ExportJobSummary["status"],
  { label: string; tone: SettingsDotTone }
> = {
  queued: { label: "Queued", tone: "neutral" },
  processing: { label: "Preparing", tone: "info" },
  completed: { label: "Export ready", tone: "success" },
  failed: { label: "Export failed", tone: "destructive" },
};

const FILTER_SELECT_CLASS =
  "h-8 w-full gap-2 rounded-sm border-border bg-card px-2.5 text-label font-medium shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-edge-2 dark:bg-surface-2";

const DISMISSED_EXPORT_KEY = "uprevit:audit-export-dismissed";

const DATE_PRESETS = [
  { label: "Today", days: 0 },
  { label: "Last 7 days", days: 6 },
  { label: "Last 30 days", days: 29 },
  { label: "Last 90 days", days: 89 },
];

const TOOLBAR_ICON_BUTTON_CLASS =
  "size-7 rounded-sm border-border bg-card p-0 shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3";

const formatRange = (range?: DateRange) => {
  if (!range?.from) return "All dates";
  const to = range.to ?? range.from;
  if (to.getTime() === range.from.getTime()) return format(range.from, "MMM d, yyyy");
  return range.from.getFullYear() === to.getFullYear()
    ? `${format(range.from, "MMM d")} – ${format(to, "MMM d, yyyy")}`
    : `${format(range.from, "MMM d, yyyy")} – ${format(to, "MMM d, yyyy")}`;
};

const dayKey = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toDateString();
};

const formatDay = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));

const formatTime = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));

const humanize = (value: string) =>
  value.replace(/[-_]/g, " ").replace(/^\w/, (char) => char.toUpperCase());

function FilterSelect({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  label: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={FILTER_SELECT_CLASS}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-caption leading-4 font-medium text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}

function ActorFilterSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { data } = useGetAllUsersByWorkspace({ limit: 100, includeInactive: true });
  const options = [
    { value: "all", label: "All people" },
    ...(data?.result.users ?? [])
      .filter((user) => user.cognitoSub)
      .map((user) => ({ value: user.cognitoSub, label: user.name })),
  ];

  return (
    <FilterSelect value={value} onChange={onChange} options={options} label="Person" />
  );
}

function DateRangeFilter({
  value,
  onChange,
}: {
  value?: DateRange;
  onChange: (value?: DateRange) => void;
}) {
  const [open, setOpen] = useState(false);
  const today = new Date();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          data-empty={!value?.from}
          className="h-8 w-full justify-between gap-2 rounded-sm border-border bg-card px-2.5 text-label font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Icon icon={Calendar03Icon} size={14} strokeWidth={1.8} className="shrink-0 text-fg-secondary" />
            <span className="truncate tabular-nums">{formatRange(value)}</span>
          </span>
          <Icon
            icon={ArrowDown01Icon}
            size={12}
            strokeWidth={1.8}
            className="shrink-0 text-faint-foreground"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-auto p-0">
        <div className="flex w-[132px] flex-col gap-0.5 border-r border-separator p-2">
          {DATE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                onChange({ from: subDays(today, preset.days), to: today });
                setOpen(false);
              }}
              className="h-7 cursor-pointer rounded-sm px-2 text-left text-label text-fg-secondary transition-colors hover:bg-surface-hover hover:text-foreground"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            disabled={!value?.from}
            onClick={() => {
              onChange(undefined);
              setOpen(false);
            }}
            className="mt-auto h-7 cursor-pointer rounded-sm px-2 text-left text-label text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
          >
            Clear dates
          </button>
        </div>
        <Calendar
          mode="range"
          numberOfMonths={2}
          defaultMonth={value?.from ?? subDays(today, 30)}
          selected={value}
          onSelect={onChange}
          disabled={{ after: today }}
        />
      </PopoverContent>
    </Popover>
  );
}

function ActivityFilters({
  action,
  onActionChange,
  entity,
  onEntityChange,
  actor,
  onActorChange,
  dateRange,
  onDateRangeChange,
  showRecordFilters,
  onClear,
}: {
  action: string;
  onActionChange: (value: string) => void;
  entity: string;
  onEntityChange: (value: string) => void;
  actor: string;
  onActorChange: (value: string) => void;
  dateRange?: DateRange;
  onDateRangeChange: (value?: DateRange) => void;
  showRecordFilters: boolean;
  onClear: () => void;
}) {
  const activeCount = [
    action !== "all",
    entity !== "all",
    actor !== "all",
    Boolean(dateRange?.from),
  ].filter(Boolean).length;

  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size={activeCount > 0 ? "sm" : "icon-xs"}
              aria-label={
                activeCount > 0 ? `Filters, ${activeCount} active` : "Filters"
              }
              className={cn(
                activeCount > 0
                  ? "h-7 gap-1.5 rounded-sm border-stroke-strong bg-muted px-2 text-label font-medium text-foreground hover:bg-surface-selected dark:border-edge-4 dark:bg-surface-3 dark:hover:bg-surface-4"
                  : "size-7 rounded-sm border-border bg-card text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3",
              )}
            >
              <Icon icon={FilterIcon} size={13} strokeWidth={2} />
              {activeCount > 0 ? (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-tile bg-invert px-1 text-[10px] font-semibold text-invert-foreground tabular-nums">
                  {activeCount}
                </span>
              ) : null}
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>Filters</TooltipContent>
      </Tooltip>
      <PopoverContent
        align="end"
        className="w-[300px] max-w-[calc(100vw-2rem)] p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b border-separator px-3 py-2.5">
          <span className="text-body-s font-medium text-foreground">Filters</span>
          {activeCount > 0 ? (
            <button
              type="button"
              onClick={onClear}
              className="cursor-pointer text-label font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Clear all
            </button>
          ) : null}
        </div>
        <div className="flex flex-col gap-3 p-3">
          <FilterField label="Action">
            <FilterSelect
              value={action}
              onChange={onActionChange}
              options={actionFilters}
              label="Action"
            />
          </FilterField>
          {showRecordFilters ? (
            <>
              <FilterField label="Record">
                <FilterSelect
                  value={entity}
                  onChange={onEntityChange}
                  options={entityFilters}
                  label="Record type"
                />
              </FilterField>
              <FilterField label="Person">
                <ActorFilterSelect value={actor} onChange={onActorChange} />
              </FilterField>
              <FilterField label="Date">
                <DateRangeFilter value={dateRange} onChange={onDateRangeChange} />
              </FilterField>
            </>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function getDismissedExportId() {
  try {
    return window.localStorage.getItem(DISMISSED_EXPORT_KEY);
  } catch {
    return null;
  }
}

function AuditLogExportBanner({
  job,
  onDismiss,
}: {
  job: ExportJobSummary;
  onDismiss: () => void;
}) {
  const { canDownload } = useWorkspaceAccess();
  const confirmNotPaused = useConfirmWorkspaceNotPaused();
  const status = exportStatus[job.status];

  const download = async () => {
    if (!job.downloadUrl || !(await confirmNotPaused())) return;
    const link = document.createElement("a");
    link.href = job.downloadUrl;
    link.download = job.fileName || "audit-log.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div
      className={cn(
        WORKSPACE_PANEL_CLASS,
        "flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3",
      )}
    >
      <SettingsDotChip tone={status.tone}>{status.label}</SettingsDotChip>
      {job.fileName ? (
        <span className="min-w-0 truncate text-body-s font-medium text-foreground">
          {job.fileName}
        </span>
      ) : null}
      <span
        className={cn(
          "min-w-0 truncate text-label",
          job.status === "failed" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {job.status === "failed"
          ? (job.errorMessage ?? "Try exporting again.")
          : "Includes up to 10,000 recent events matching your filters."}
      </span>
      {canDownload && job.status === "completed" && job.downloadUrl ? (
        <Button
          type="button"
          variant="outline"
          onClick={download}
          className={cn(SECONDARY_ACTION_CLASS, "ml-auto h-8 gap-1.5")}
        >
          <Icon icon={Download04Icon} size={14} strokeWidth={1.8} />
          Download
        </Button>
      ) : null}
      <Button
        type="button"
        variant="ghost"
        aria-label="Dismiss export"
        onClick={onDismiss}
        className={cn(
          "size-8 shrink-0 rounded-md p-0 text-icon hover:bg-surface-hover hover:text-foreground",
          !(canDownload && job.status === "completed" && job.downloadUrl) && "ml-auto",
        )}
      >
        <Icon icon={Cancel01Icon} size={14} strokeWidth={1.8} />
      </Button>
    </div>
  );
}

function ActivityLogRow({ log }: { log: AuditLogV2 }) {
  const [expanded, setExpanded] = useState(false);
  const changes = getVisibleAuditChanges(log.changes ?? []);
  const action = ACTIONS[log.action];
  const actorName = log.actor?.name || "Unknown";
  const actorEmail = log.actor?.email === actorName ? undefined : log.actor?.email;
  const entityLabel = log.entity ? ENTITY_LABELS[log.entity.type] : undefined;

  return (
    <>
      <div
        className={cn(
          "grid min-h-[58px] grid-cols-[50px_230px_96px_108px_minmax(0,1fr)_24px] items-center gap-2.5 border-b border-separator px-4 py-2 transition-colors duration-150 ease-out hover:bg-subtle dark:hover:bg-surface-2",
          changes.length > 0 && "cursor-pointer",
          expanded && "bg-subtle dark:bg-surface-2",
        )}
        onClick={changes.length > 0 ? () => setExpanded((value) => !value) : undefined}
      >
        <span className="text-label leading-4 text-muted-foreground tabular-nums">
          {formatTime(log.occurredAt)}
        </span>
        <span className="flex min-w-0 items-center gap-2">
          <Avatar className="size-6 shrink-0">
            {log.actor?.profileAvatar ? (
              <AvatarImage src={log.actor.profileAvatar} alt={actorName} />
            ) : null}
            <AvatarFallback className="bg-muted text-[11.5px] font-medium text-foreground dark:bg-surface-3">
              {getInitials(actorName)}
            </AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-label leading-4 font-medium text-foreground">
              {actorName}
            </span>
            {actorEmail ? (
              <span
                className="truncate text-caption leading-[14px] text-muted-foreground"
                title={actorEmail}
              >
                {actorEmail}
              </span>
            ) : null}
          </span>
        </span>
        <span>
          {action ? (
            <SettingsDotChip tone={action.tone}>{action.label}</SettingsDotChip>
          ) : null}
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-label leading-4 font-medium text-foreground">
            {humanize(log.where.tab || log.where.module)}
          </span>
          <span className="truncate text-caption leading-[14px] text-muted-foreground">
            {entityLabel ?? humanize(log.where.module)}
          </span>
        </span>
        <span className="line-clamp-2 text-label leading-[18px] text-fg-secondary">
          {log.summary}
        </span>
        {changes.length > 0 ? (
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={expanded ? "Hide changes" : "Show changes"}
            onClick={(event) => {
              event.stopPropagation();
              setExpanded((value) => !value);
            }}
            className="flex size-6 cursor-pointer items-center justify-center rounded-sm text-icon transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <Icon
              icon={ArrowDown01Icon}
              size={13}
              strokeWidth={2}
              className={cn(
                "transition-transform duration-150 ease-out",
                expanded && "rotate-180",
              )}
            />
          </button>
        ) : (
          <span />
        )}
      </div>
      {expanded ? (
        <div className="border-b border-separator bg-subtle px-4 py-3 dark:bg-surface-2">
          <div className="max-h-[360px] divide-y divide-separator overflow-y-auto rounded-md border border-stroke-primary bg-card px-3 py-2.5 sm:ml-[76px] dark:border-edge-2 dark:bg-surface-3">
            {changes.map((change, index) => (
              <ActivityLogChangeItem key={`${change.path}-${index}`} change={change} />
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}

function ActivityLogRowsSkeleton() {
  return (
    <div className="flex flex-col">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex h-[58px] items-center gap-6 border-b border-separator px-4"
        >
          <Skeleton className="h-3.5 w-12" />
          <Skeleton className="h-5 w-32 rounded-full" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="h-3.5 flex-1" />
        </div>
      ))}
    </div>
  );
}

export function ActivityLogsPanel({ scopeType, scopeId }: ActivityLogsPanelProps) {
  const auth = useAuth();
  const { canManageWorkspace } = useWorkspaceAccess();
  const workspaceId = auth.user?.profile?.workspaceId as string | undefined;
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [action, setAction] = useState("all");
  const [entity, setEntity] = useState("all");
  const [actor, setActor] = useState("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [dismissedExportId, setDismissedExportId] = useState(getDismissedExportId);
  const [page, setPage] = useState(1);
  const isWorkspaceScope = scopeType === "workspace";
  const { mutate: enqueueExport, isPending: isEnqueuePending } =
    useEnqueueAuditLogExport();
  const { data: exportJobsData } = useGetExportJobs(
    "audit-logs",
    {},
    { enabled: isWorkspaceScope },
  );
  const exportJob = exportJobsData?.result.jobs[0];

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 600);
    return () => window.clearTimeout(timer);
  }, [search]);

  const exportFilters = useMemo(
    () => ({
      search: debouncedSearch.trim() || undefined,
      actions: action === "all" ? undefined : [action],
      entityType: entity === "all" ? undefined : entity,
      actorUserId: actor === "all" ? undefined : actor,
      from: dateRange?.from ? startOfDay(dateRange.from).toISOString() : undefined,
      to: dateRange?.from
        ? endOfDay(dateRange.to ?? dateRange.from).toISOString()
        : undefined,
    }),
    [action, actor, dateRange, debouncedSearch, entity],
  );

  const filters = useMemo(
    () => ({
      workspaceId: workspaceId ?? "",
      scopeType,
      scopeId,
      page,
      limit: PAGE_LIMIT,
      ...exportFilters,
    }),
    [exportFilters, page, scopeId, scopeType, workspaceId],
  );

  const withPageReset =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setPage(1);
    };

  const clearFilters = () => {
    setAction("all");
    setEntity("all");
    setActor("all");
    setDateRange(undefined);
    setPage(1);
  };

  const handleExport = () =>
    enqueueExport(exportFilters, {
      onSuccess: () =>
        toast.success("Audit log export queued. It appears here when ready."),
      onError: (error) =>
        toast.error(
          error instanceof Error ? error.message : "Failed to queue audit log export",
        ),
    });

  const { data, isLoading, isFetching, isError, refetch } = useGetAuditLogs(filters);
  const logs = useMemo(() => data?.result?.logs ?? [], [data]);
  const pagination = data?.result?.pagination;

  const groups = useMemo(() => {
    const byDay = new Map<string, AuditLogV2[]>();
    for (const log of logs) {
      const key = dayKey(log.occurredAt);
      byDay.set(key, [...(byDay.get(key) ?? []), log]);
    }
    return [...byDay.values()];
  }, [logs]);

  const dismissExport = () => {
    if (!exportJob) return;
    setDismissedExportId(exportJob.jobId);
    try {
      window.localStorage.setItem(DISMISSED_EXPORT_KEY, exportJob.jobId);
    } catch {}
  };

  const exportBusy =
    isEnqueuePending ||
    exportJob?.status === "queued" ||
    exportJob?.status === "processing";

  return (
    <div className="flex flex-col gap-4">
      {isWorkspaceScope && exportJob && exportJob.jobId !== dismissedExportId ? (
        <AuditLogExportBanner job={exportJob} onDismiss={dismissExport} />
      ) : null}

      <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
        <div className="flex min-h-[52px] flex-wrap items-center justify-between gap-2 border-b border-separator px-3 py-2">
          <WorkspaceTableSearchInput
            value={search}
            onChange={withPageReset(setSearch)}
            placeholder="Search logs by record or person…"
            className="w-full max-w-[260px] min-w-0"
          />
          <div className="flex flex-wrap items-center gap-2">
            <ActivityFilters
              action={action}
              onActionChange={withPageReset(setAction)}
              entity={entity}
              onEntityChange={withPageReset(setEntity)}
              actor={actor}
              onActorChange={withPageReset(setActor)}
              dateRange={dateRange}
              onDateRangeChange={withPageReset(setDateRange)}
              showRecordFilters={isWorkspaceScope}
              onClear={clearFilters}
            />
            {isWorkspaceScope ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    aria-label="Export CSV"
                    disabled={!canManageWorkspace || exportBusy}
                    onClick={handleExport}
                    className={TOOLBAR_ICON_BUTTON_CLASS}
                  >
                    <FileType type="csv" size="mini" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {exportBusy ? "Preparing export…" : "Export CSV"}
                </TooltipContent>
              </Tooltip>
            ) : null}
          </div>
        </div>

        {isError && !data ? (
          <ErrorState
            variant="panel"
            embedded
            icon={Clock01Icon}
            title="Failed to load logs"
            onRetry={() => refetch()}
            className="border-t border-separator"
          />
        ) : (
          <div
            aria-busy={isFetching}
            className={cn(
              "overflow-x-auto transition-opacity",
              isFetching && !isLoading && "opacity-60",
            )}
          >
            <div className="min-w-[860px]">
              {isLoading ? (
                <ActivityLogRowsSkeleton />
              ) : logs.length === 0 ? (
                <EmptyState
                  embedded
                  icon={Clock01Icon}
                  title="No activity found"
                  description="Try changing your search or filters"
                />
              ) : (
                groups.map((group) => (
                  <Fragment key={dayKey(group[0].occurredAt)}>
                    <div className="flex h-8 items-center justify-between border-b border-separator bg-muted/60 px-4 text-caption leading-4">
                      <span className="font-semibold tracking-[0.04em] text-muted-foreground uppercase tabular-nums">
                        {formatDay(group[0].occurredAt)}
                      </span>
                      <span className="text-faint-foreground tabular-nums">
                        {group.length} {group.length === 1 ? "event" : "events"}
                      </span>
                    </div>
                    {group.map((log) => (
                      <ActivityLogRow key={log._id} log={log} />
                    ))}
                  </Fragment>
                ))
              )}
            </div>
          </div>
        )}

        {pagination && pagination.totalCount > 0 ? (
          <WorkspaceListPagination
            pagination={{
              currentPage: pagination.page,
              totalPages: pagination.totalPages,
              totalCount: pagination.totalCount,
              limit: pagination.limit,
              hasNextPage: pagination.hasNextPage,
              hasPrevPage: pagination.hasPrevPage,
            }}
            onPageChange={setPage}
            itemLabel={{ singular: "event", plural: "events" }}
            className="-mt-px border-t border-separator"
            compact
          />
        ) : null}
      </section>
    </div>
  );
}
