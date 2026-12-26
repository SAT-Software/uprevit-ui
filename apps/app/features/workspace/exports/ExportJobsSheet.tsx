"use client";

import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircleIcon,
  Download04Icon,
  File01Icon,
  FilterIcon,
  Refresh04Icon,
} from "@hugeicons/core-free-icons";
import { ErrorState } from "@/components/common/ErrorState";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import {
  formatAuditDateTime,
  SECONDARY_ACTION_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  countActiveExportJobs,
  exportJobsQueryKey,
  isActiveExportJob,
  useDownloadExportJob,
  useGetExportJobs,
} from "@/hooks/exports/useExportJobs";
import {
  ExportJobFormat,
  ExportJobStatus,
  ExportJobSummary,
} from "@/types/export-job";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Badge } from "@uprevit/ui/components/ui/badge";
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
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@uprevit/ui/components/ui/sheet";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { toast } from "sonner";

const STATUS_FILTERS: Array<{ label: string; value: "all" | ExportJobStatus }> =
  [
    { label: "All statuses", value: "all" },
    { label: "Queued", value: "queued" },
    { label: "Processing", value: "processing" },
    { label: "Completed", value: "completed" },
    { label: "Failed", value: "failed" },
  ];

type ExportJobsSheetResource = "products" | "reports";

type ExportJobsSheetProps = {
  resource: ExportJobsSheetResource;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;
  triggerClassName?: string;
};

const TARGET_LABELS: Record<string, string> = {
  product_specifications: "Specifications",
  operational_parameters: "Operational parameters",
};

const SHEET_COPY: Record<
  ExportJobsSheetResource,
  { title: string; subtitle: string; tooltip: string; filePrefix: string }
> = {
  products: {
    title: "Product Exports",
    subtitle: "Exports stay available for 24 hours.",
    tooltip: "View product export jobs",
    filePrefix: "product-export",
  },
  reports: {
    title: "Report Exports",
    subtitle: "Exports stay available for 24 hours.",
    tooltip: "View report export jobs",
    filePrefix: "report-export",
  },
};

function getJobLabel(job: ExportJobSummary) {
  if (job.fileName) return job.fileName;
  if (job.target === "report") return `${job.format.toUpperCase()} report export`;
  const target = TARGET_LABELS[job.target];
  return `${job.format.toUpperCase()} export${target ? ` (${target})` : ""}`;
}

export function ExportFormatIcon({
  format,
  size = "md",
}: {
  format: ExportJobFormat;
  size?: "md" | "lg";
}) {
  const badge =
    format === "pdf"
      ? { label: "PDF", className: "bg-[#EA580C]" }
      : format === "csv"
        ? { label: "CSV", className: "bg-[#2563EB]" }
        : { label: "XLSX", className: "bg-[#16A34A]" };

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center",
        size === "lg" ? "size-10" : "size-[38px]",
      )}
    >
      <Icon
        icon={File01Icon}
        size={size === "lg" ? 34 : 32}
        strokeWidth={1.15}
        className="text-muted-foreground/45 dark:text-muted-foreground/40"
      />
      <span
        className={cn(
          "absolute bottom-1.5 left-0 flex items-center justify-center rounded-[3.5px] font-bold tracking-[0.02em] text-white uppercase",
          size === "lg"
            ? "h-[14px] px-[5px] text-[9px] leading-[10px]"
            : "h-[13.5px] px-[4.5px] text-[8px] leading-[10px]",
          badge.className,
        )}
      >
        {badge.label}
      </span>
    </div>
  );
}

const EXPORT_BADGE_SURFACE =
  "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] dark:bg-surface-3 dark:text-foreground dark:shadow-[inset_0_0_0_1px_var(--edge-3)]";

const EXPORT_STATUS_STYLES: Record<
  ExportJobStatus,
  { label: string; badge: string; dot: string }
> = {
  completed: {
    label: "Ready",
    badge: EXPORT_BADGE_SURFACE,
    dot: "bg-stage-released",
  },
  processing: {
    label: "Processing",
    badge: EXPORT_BADGE_SURFACE,
    dot: "bg-stage-review animate-pulse",
  },
  failed: {
    label: "Failed",
    badge: EXPORT_BADGE_SURFACE,
    dot: "bg-destructive",
  },
  queued: {
    label: "Queued",
    badge: EXPORT_BADGE_SURFACE,
    dot: "bg-stage-draft",
  },
};

function ExportStatusBadge({ status }: { status: ExportJobStatus }) {
  const style = EXPORT_STATUS_STYLES[status];

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 rounded-sm border-0 px-[9px] py-[3px] font-ui text-label leading-4 font-medium",
        style.badge,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 shrink-0 rounded-full", style.dot)}
      />
      {style.label}
    </Badge>
  );
}

function ExportJobCard({
  job,
  now,
  isDownloading,
  onDownload,
}: {
  job: ExportJobSummary;
  now: number;
  isDownloading: boolean;
  onDownload: (jobId: string) => void;
}) {
  const { canDownload } = useWorkspaceAccess();
  const createdAt = formatAuditDateTime(job.createdAt);
  const isExpired =
    job.status === "completed" &&
    Boolean(job.expiresAt) &&
    Date.parse(job.expiresAt!) <= now;
  const downloadLabel = isExpired
    ? "Export expired after 24 hours"
    : job.format === "pdf"
      ? "Download PDF"
      : job.format === "csv"
        ? "Download CSV"
        : "Download XLSX";

  return (
    <div className="flex items-center gap-3 rounded-lg border border-stroke-primary bg-subtle px-3 py-2.5 dark:border-edge-2 dark:bg-surface-2">
      <ExportFormatIcon format={job.format} />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="truncate text-body-s leading-4 font-medium text-foreground">
          {getJobLabel(job)}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {isExpired ? (
            <Badge
              variant="outline"
              className={cn(
                "gap-1.5 rounded-sm border-0 px-[9px] py-[3px] font-ui text-label leading-4 font-medium",
                EXPORT_BADGE_SURFACE,
              )}
            >
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-muted-foreground"
              />
              Expired
            </Badge>
          ) : (
            <ExportStatusBadge status={job.status} />
          )}
          {createdAt ? (
            <span className="text-[11.5px] leading-[14px] text-muted-foreground tabular-nums">
              {createdAt}
            </span>
          ) : null}
        </div>
        {job.status === "failed" && job.errorMessage ? (
          <p className="line-clamp-2 text-[11.5px] leading-[14px] text-destructive-strong dark:text-destructive">
            {job.errorMessage}
          </p>
        ) : null}
      </div>
      <div className="shrink-0">
        {job.status === "completed" ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-xs"
                  disabled={isDownloading || isExpired || !canDownload}
                  aria-label={downloadLabel}
                  className="size-7 rounded-sm border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-4"
                  onClick={() => onDownload(job.jobId)}
                >
                  {isDownloading ? (
                    <Spinner className="size-3.5" />
                  ) : (
                    <Icon icon={Download04Icon} size={13} strokeWidth={2} />
                  )}
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>{downloadLabel}</TooltipContent>
          </Tooltip>
        ) : isActiveExportJob(job.status) ? (
          <Spinner className="size-4 text-muted-foreground" />
        ) : null}
      </div>
    </div>
  );
}

export function ExportJobsSheet({
  resource,
  trigger,
  open,
  onOpenChange,
  showTrigger = true,
  triggerClassName,
}: ExportJobsSheetProps) {
  const copy = SHEET_COPY[resource];
  const queryClient = useQueryClient();
  const [internalOpen, setInternalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | ExportJobStatus>(
    "all",
  );
  const [page, setPage] = useState(1);
  const [clockNow, setClockNow] = useState(0);
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(
    null,
  );
  const [downloadingJobIds, setDownloadingJobIds] = useState<Set<string>>(
    new Set(),
  );

  const isControlled = open !== undefined;
  const sheetOpen = isControlled ? open : internalOpen;

  useEffect(() => {
    if (!sheetOpen) return;
    const id = window.setInterval(() => {
      setClockNow(Date.now());
    }, 30000);
    return () => window.clearInterval(id);
  }, [sheetOpen]);

  const setSheetOpen = (nextOpen: boolean) => {
    if (!isControlled) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const statuses = useMemo(
    () => (statusFilter === "all" ? undefined : [statusFilter]),
    [statusFilter],
  );

  const { data: badgeData } = useGetExportJobs(resource);

  const {
    data,
    dataUpdatedAt,
    isPending: isLoading,
    isFetching,
    error,
    refetch,
  } = useGetExportJobs(
    resource,
    { status: statuses, page },
    { enabled: sheetOpen },
  );

  const { mutate: requestDownload } = useDownloadExportJob(resource);

  const jobs = data?.result.jobs ?? [];
  const totalPages = data?.result.pagination?.totalPages ?? 1;
  const now = Math.max(clockNow, dataUpdatedAt);
  const activeCount = countActiveExportJobs(badgeData);
  const latestJob = badgeData?.result.jobs[0];

  const handleRefresh = () => {
    void queryClient.invalidateQueries({
      queryKey: exportJobsQueryKey(resource),
    });
  };

  const handleDownload = useCallback(
    (jobId: string) => {
      setDownloadingJobIds((prev) => new Set(prev).add(jobId));

      requestDownload(
        { jobId },
        {
          onSuccess: (response) => {
            const link = document.createElement("a");
            link.href = response.result.downloadUrl;
            link.download =
              response.result.fileName ||
              `${copy.filePrefix}-${response.result.jobId}`;
            document.body.appendChild(link);
            link.click();
            link.remove();
          },
          onError: (downloadError) => {
            toast.error(
              downloadError instanceof Error
                ? downloadError.message
                : "Failed to prepare download",
            );
          },
          onSettled: () => {
            setDownloadingJobIds((prev) => {
              const next = new Set(prev);
              next.delete(jobId);
              return next;
            });
          },
        },
      );
    },
    [copy.filePrefix, requestDownload],
  );

  const renderIndicator = () => {
    if (activeCount > 0) {
      return (
        <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-tile bg-warning-soft px-[5px] text-[10.5px] leading-[14px] font-semibold text-warning-foreground tabular-nums">
          {activeCount}
        </span>
      );
    }

    if (latestJob?.status === "failed") {
      return <span className="size-[7px] shrink-0 rounded-full bg-destructive" />;
    }

    if (latestJob?.status === "completed") {
      return <span className="size-[7px] shrink-0 rounded-full bg-success" />;
    }

    return null;
  };

  const defaultTrigger = (
    <Button
      type="button"
      variant="outline"
      size="default"
      className={cn(
        SECONDARY_ACTION_CLASS,
        "gap-1.5 text-body-m leading-[18px]",
        triggerClassName,
      )}
    >
      <Icon
        icon={Download04Icon}
        size={15}
        strokeWidth={2}
        className="text-fg-secondary"
      />
      Exports
      {renderIndicator()}
    </Button>
  );

  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      {showTrigger ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <SheetTrigger asChild>{trigger ?? defaultTrigger}</SheetTrigger>
          </TooltipTrigger>
          <TooltipContent>{copy.tooltip}</TooltipContent>
        </Tooltip>
      ) : null}
      <SheetContent
        className="flex flex-col gap-0 overflow-hidden bg-card p-0 sm:max-w-[420px] dark:border-edge-2"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <SheetHeader className="static flex h-auto w-full shrink-0 flex-col items-start gap-0.5 border-b border-separator bg-card px-4 py-3.5 pr-11">
          <SheetTitle className="font-sans text-[15px] leading-5 font-medium text-foreground">
            {copy.title}
          </SheetTitle>
          <SheetDescription className="text-label leading-4 text-muted-foreground">
            {copy.subtitle}
          </SheetDescription>
        </SheetHeader>
        <div
          ref={setPortalContainer}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex h-[42px] shrink-0 items-center justify-start gap-2 border-b border-separator bg-subtle px-3 dark:bg-surface-2">
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value as "all" | ExportJobStatus);
                setPage(1);
              }}
            >
              <SelectTrigger className="group h-7 w-auto shrink-0 rounded-sm border-border bg-card px-2.5 text-label truncate dark:border-edge-3 dark:bg-surface-3">
                <div className="flex min-w-0 items-center gap-1.5">
                  <Icon
                    icon={FilterIcon}
                    size={12}
                    strokeWidth={2}
                    className="shrink-0 text-icon transition-colors duration-150 ease-out group-hover:text-foreground"
                  />
                  <SelectValue placeholder="All statuses" />
                </div>
              </SelectTrigger>
              <SelectContent container={portalContainer} className="z-110">
                {STATUS_FILTERS.map((option) => (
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
                  className="size-7 shrink-0 rounded-sm border-border bg-card text-icon hover:bg-surface-hover hover:text-foreground dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-4"
                  onClick={handleRefresh}
                  disabled={isFetching}
                  aria-label="Refresh exports"
                >
                  <Icon
                    icon={Refresh04Icon}
                    size={13}
                    strokeWidth={2}
                    className={cn(isFetching && "animate-spin")}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Refresh exports</TooltipContent>
            </Tooltip>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {isLoading ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} className="h-[66px] w-full rounded-lg" />
                ))}
              </div>
            ) : error && !data ? (
              <ErrorState
                variant="panel"
                embedded
                icon={AlertCircleIcon}
                title="Failed to load exports"
                onRetry={() => refetch()}
                className="min-h-48"
              />
            ) : jobs.length ? (
              <div className="flex flex-col gap-2">
                {jobs.map((job) => (
                  <ExportJobCard
                    key={job.jobId}
                    job={job}
                    now={now}
                    isDownloading={downloadingJobIds.has(job.jobId)}
                    onDownload={handleDownload}
                  />
                ))}
              </div>
            ) : page > 1 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <p className="text-body-s text-muted-foreground">
                  No exports on page {page}.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(Math.max(1, totalPages))}
                  className="h-7 px-2.5 text-label"
                >
                  Go to page {Math.max(1, totalPages)}
                </Button>
              </div>
            ) : (
              <EmptyState
                embedded
                icon={Download04Icon}
                title="No export jobs yet"
                description="Exports you start will show up here."
                className="min-h-48"
              />
            )}
          </div>
          {totalPages > 1 || page > 1 ? (
            <div className="flex shrink-0 items-center justify-between border-t border-separator bg-card px-3 py-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || isFetching}
                onClick={() =>
                  setPage((prev) => Math.max(1, Math.min(prev - 1, totalPages)))
                }
                className="h-7 px-2.5 text-label"
              >
                Previous
              </Button>
              <span className="text-[11.5px] text-muted-foreground tabular-nums">
                Page {page} of {Math.max(1, totalPages)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isFetching}
                onClick={() =>
                  setPage((prev) => Math.min(totalPages, prev + 1))
                }
                className="h-7 px-2.5 text-label"
              >
                Next
              </Button>
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default ExportJobsSheet;
