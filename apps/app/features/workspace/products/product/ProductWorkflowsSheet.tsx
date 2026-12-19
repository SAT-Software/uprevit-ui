"use client";

import { cn } from "@uprevit/ui/lib/utils";
import { SECONDARY_ACTION_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { useEffect, useState } from "react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  Search02Icon,
  WorkflowIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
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
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { GuardedLink } from "@/components/common/GuardedLink";
import { ErrorState } from "@/components/common/ErrorState";
import { useWorkflows } from "@/hooks/workflow/useWorkflows";
import { WORKSPACE_LIST_LIMIT } from "@/lib/workspace-list-query";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";
import type { WorkflowStatus } from "@/types/workflow";
import { WORKFLOW_STATUS_LABELS } from "@/utils/workflow/workflow-labels";

type StatusFilterKey = "all" | "in_progress" | "completed" | "rejected";

const STATUS_FILTER_PILLS: Array<{ key: StatusFilterKey; label: string }> = [
  { key: "all", label: "All" },
  { key: "in_progress", label: "In progress" },
  { key: "completed", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

const WORKFLOW_DOT_CLASS: Record<WorkflowStatus, string> = {
  draft: "bg-stage-draft",
  in_review: "bg-stage-review",
  ready_to_complete: "bg-stage-submitted",
  completed: "bg-stage-released",
  rejected: "bg-destructive",
  cancelled: "bg-faint-foreground",
};

export function ProductWorkflowsSheet({
  lineageId,
  productName,
}: {
  lineageId: string;
  productName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterKey>("all");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  const { data, isPending, isFetching, isError, refetch } = useWorkflows(
    {
      view: "all",
      page,
      limit: WORKSPACE_LIST_LIMIT,
      productLineageId: lineageId,
      search: debouncedSearch || undefined,
      status: statusFilter === "all" ? undefined : statusFilter,
    },
    open,
  );
  const workflows = data?.result.workflows ?? [];
  const pagination = data?.result.pagination;
  const totalCount = pagination?.totalCount ?? workflows.length;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const hasFilters = Boolean(debouncedSearch || statusFilter !== "all");

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className={cn(SECONDARY_ACTION_CLASS, "h-[34px] gap-1.5")}
            >
              <Icon
                icon={WorkflowIcon}
                size={14}
                strokeWidth={1.9}
                className="text-fg-secondary"
              />
              Workflows
            </Button>
          </SheetTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          View approval workflows for this product
        </TooltipContent>
      </Tooltip>
      <SheetContent
        className="flex flex-col gap-0 overflow-hidden bg-card p-0 sm:max-w-[480px] dark:border-edge-2"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
      >
        <SheetHeader className="static flex h-auto w-full shrink-0 flex-row items-center gap-2 border-b border-separator bg-card px-5 py-3.5 pr-12">
          <SheetTitle className="font-sans text-[15px] leading-5 font-semibold text-foreground">
            Workflows
          </SheetTitle>
          {productName ? (
            <span className="max-w-[220px] truncate rounded-[4px] border border-stroke-primary bg-muted px-2 py-0.5 text-caption leading-[14px] font-medium text-muted-foreground dark:border-edge-2 dark:bg-surface-3">
              {productName}
            </span>
          ) : null}
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center gap-2 border-b border-separator bg-card px-5 py-2.5">
            <Icon
              icon={Search02Icon}
              size={15}
              strokeWidth={1.9}
              className="shrink-0 text-icon"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search workflows…"
              aria-label="Search workflows"
              className="min-w-0 flex-1 bg-transparent text-[13.5px] leading-[18px] text-foreground placeholder:text-faint-foreground focus:outline-none"
            />
            {search ? (
              <button
                type="button"
                aria-label="Clear workflow search"
                onClick={() => setSearch("")}
                className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-xs text-icon transition-colors hover:bg-surface-hover hover:text-foreground"
              >
                <Icon icon={Cancel01Icon} size={12} strokeWidth={2.2} />
              </button>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-separator bg-subtle px-5 py-2.5 dark:bg-surface-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_FILTER_PILLS.map((pill) => {
                const isActive = statusFilter === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => {
                      setStatusFilter(pill.key);
                      setPage(1);
                    }}
                    className={cn(
                      "inline-flex h-6 cursor-pointer items-center rounded-sm px-2.5 text-[11.5px] leading-[14px] font-medium transition-colors duration-150 ease-out",
                      isActive
                        ? "bg-foreground text-background"
                        : "border border-stroke-primary bg-card text-muted-foreground hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-3",
                    )}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
            <span className="shrink-0 text-[11.5px] leading-[14px] text-faint-foreground tabular-nums">
              {isPending
                ? "…"
                : `${totalCount} ${totalCount === 1 ? "result" : "results"}`}
            </span>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {isError && !data ? (
              <ErrorState
                variant="panel"
                icon={WorkflowIcon}
                title="Failed to load workflows"
                onRetry={() => refetch()}
                className="m-5 w-auto"
              />
            ) : isPending ? (
              <ul className="divide-y divide-separator">
                {Array.from({ length: 4 }, (_, index) => (
                  <li key={index} className="flex items-start gap-3.5 px-5 py-4">
                    <Skeleton className="size-8 shrink-0 rounded-md" />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <Skeleton className="h-3.5 w-28" />
                        <Skeleton className="h-[22px] w-20 rounded-sm" />
                      </div>
                      <Skeleton className="h-4 w-52" />
                      <Skeleton className="h-3.5 w-44" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : workflows.length === 0 ? (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-2.5 px-7 py-10 text-center">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-stroke-primary bg-muted dark:border-edge-2 dark:bg-surface-3">
                  <Icon
                    icon={WorkflowIcon}
                    size={18}
                    strokeWidth={1.8}
                    className="text-icon"
                  />
                </div>
                <p className="text-[13.5px] leading-[18px] font-semibold text-foreground">
                  {hasFilters ? "No matching workflows" : "No workflows yet"}
                </p>
                <p className="max-w-[260px] text-label leading-[17px] text-muted-foreground">
                  {hasFilters
                    ? "Try adjusting your search query or clearing the status filter."
                    : "This product has not been submitted to an approval workflow yet. Complete all sections and click Submit in the top bar."}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-separator">
                {workflows.map((workflow) => {
                  const version = workflow.products.find(
                    (product) => product.lineageId === lineageId,
                  )?.version;
                  const statusDot =
                    WORKFLOW_DOT_CLASS[workflow.status] ?? "bg-stage-draft";
                  const statusLabel =
                    WORKFLOW_STATUS_LABELS[workflow.status] ?? workflow.status;

                  return (
                    <li key={workflow._id}>
                      <GuardedLink
                        href={`/workflows/${workflow._id}`}
                        className="group flex items-start gap-3.5 px-5 py-4 transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none"
                      >
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-stroke-primary bg-subtle text-icon transition-colors group-hover:bg-card group-hover:text-foreground dark:border-edge-2 dark:bg-surface-2 dark:group-hover:bg-surface-3">
                          <Icon icon={WorkflowIcon} size={15} strokeWidth={1.85} />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <div className="flex items-center justify-between gap-2.5">
                            <div className="flex min-w-0 items-center gap-1.5 text-caption leading-[14px] text-muted-foreground tabular-nums">
                              <span className="truncate font-ui tabular-nums">
                                {workflow.numberLabel}
                              </span>
                              {version !== undefined ? (
                                <>
                                  <span
                                    aria-hidden="true"
                                    className="text-faint-foreground"
                                  >
                                    ›
                                  </span>
                                  <span className="font-ui tabular-nums">v{version}</span>
                                </>
                              ) : null}
                            </div>
                            <span className="inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-sm border border-border bg-card px-2 text-caption leading-[14px] font-medium text-foreground dark:border-edge-2 dark:bg-surface-3">
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "size-1.5 shrink-0 rounded-full",
                                  statusDot,
                                )}
                              />
                              {statusLabel}
                            </span>
                          </div>
                          <p className="truncate text-[13.5px] leading-[19px] font-semibold text-foreground">
                            {workflow.name}
                          </p>
                          <p className="line-clamp-2 text-label leading-[17px] text-muted-foreground">
                            Created {formatToLocalDate(workflow.dates.createdAt)}{" "}
                            by {workflow.initiator.name}
                          </p>
                        </div>
                      </GuardedLink>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {!isPending && workflows.length > 0 ? (
            <div
              className="flex h-10 shrink-0 items-center justify-between border-t border-separator bg-subtle px-5 text-[11.5px] leading-[14px] text-faint-foreground dark:bg-surface-2"
              aria-busy={isFetching}
            >
              <span>Click any workflow to open its review</span>
              <div className="flex items-center gap-1.5 tabular-nums">
                {totalPages > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-2xs"
                    disabled={page <= 1 || isFetching}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                  >
                    <Icon icon={ArrowLeft01Icon} size={12} strokeWidth={2} />
                  </Button>
                ) : null}
                <span>
                  Page {page} of {totalPages}
                </span>
                {totalPages > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-2xs"
                    disabled={page >= totalPages || isFetching}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next page"
                  >
                    <Icon icon={ArrowRight01Icon} size={12} strokeWidth={2} />
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
