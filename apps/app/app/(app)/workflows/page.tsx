"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "react-oidc-context";
import {
  Blockchain03Icon,
  FilterVerticalIcon,
  PlusSignIcon,
  TaskDaily01Icon,
  UserIcon,
  WorkflowIcon,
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
  ToggleGroup,
  ToggleGroupItem,
} from "@uprevit/ui/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { EmptyState } from "@/components/common/EmptyState";
import {
  ErrorState,
  TABLE_BODY_STATE_MIN_HEIGHT,
} from "@/components/common/ErrorState";
import { ProductCombobox } from "@/components/common/ProductCombobox";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import {
  PRIMARY_CTA_CLASS,
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
  WorkspaceTableSearchInput,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { CreateWorkflowDialog } from "@/features/workspace/workflows/WorkflowDetailsDialog";
import { WorkflowsTable } from "@/features/workspace/workflows/WorkflowsTable";
import { useGetDashboardStats } from "@/hooks/dashboard/useGetDashboardStats";
import { useWorkflows } from "@/hooks/workflow/useWorkflows";
import { WORKSPACE_LIST_LIMIT } from "@/lib/workspace-list-query";
import type { WorkflowStatus, WorkflowView } from "@/types/workflow";
import { WORKFLOW_STATUS_LABELS } from "@/utils/workflow/workflow-labels";

const WORKFLOW_VIEWS: WorkflowView[] = ["all", "created-by-me", "my-tasks"];
const ALL_STATUSES = "all";

function WorkflowsList() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const userId = auth.user?.profile?.userId as string | undefined;
  const { data: statsData } = useGetDashboardStats();
  const pendingReviews = statsData?.data?.my_todos?.pending_reviews ?? 0;

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<WorkflowStatus | undefined>();
  const [product, setProduct] = useState<{ id: string; lineageId: string }>();

  const tabParam = searchParams.get("tab");
  const view: WorkflowView = WORKFLOW_VIEWS.includes(tabParam as WorkflowView)
    ? (tabParam as WorkflowView)
    : "all";

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const { data, isPending, isFetching, isError, refetch } = useWorkflows({
    view,
    page,
    limit: WORKSPACE_LIST_LIMIT,
    search: debouncedSearch || undefined,
    status,
    productLineageId: product?.lineageId,
  });

  const workflows = data?.result.workflows ?? [];
  const totalCount = data?.result.pagination.totalCount ?? 0;
  const hasFilters = !!debouncedSearch || !!status || !!product;
  const isMyTasks = view === "my-tasks";

  const handleViewChange = (nextView: string) => {
    if (!nextView) return;
    setPage(1);
    router.replace(nextView === "all" ? pathname : `${pathname}?tab=${nextView}`);
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus(undefined);
    setProduct(undefined);
    setPage(1);
  };

  return (
    <div className="flex min-w-0 flex-col">
      <header className="relative flex shrink-0 flex-col gap-4 overflow-hidden border-b border-separator px-5 pt-5 pb-4 md:flex-row md:items-end md:justify-between md:gap-8">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div className="relative flex min-w-0 flex-col gap-1.5">
          <h1 className="font-sans text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
            Workflows
          </h1>
          <p className="text-[15px] leading-[22px] text-muted-foreground">
            Group the latest version of one or more products and send them
            through review, approval, and release.
          </p>
        </div>
        <div className="relative flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            size="default"
            asChild
            className={cn(SECONDARY_ACTION_CLASS, "gap-1.5 text-body-m")}
          >
            <Link href="/workflows/search">
              <Icon
                icon={FilterVerticalIcon}
                size={15}
                strokeWidth={1.8}
                className="text-fg-secondary"
              />
              Advanced search
            </Link>
          </Button>
          <CreateWorkflowDialog
            trigger={
              <Button size="default" className={PRIMARY_CTA_CLASS}>
                <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
                New workflow
              </Button>
            }
          />
        </div>
      </header>

      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
          <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 px-3 py-2">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <ToggleGroup
                type="single"
                value={view}
                onValueChange={handleViewChange}
                aria-label="Workflow view"
                className="h-7 shrink-0 gap-0.5 rounded-sm border border-stroke-primary bg-muted p-0.5 dark:border-edge-2 dark:bg-surface-2"
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem
                      value="all"
                      aria-label="All workflows"
                      className={cn(
                        "h-[22px] w-7 min-w-0 rounded-tile border border-transparent p-0 text-icon hover:bg-transparent hover:text-foreground",
                        view === "all" &&
                          "border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-card dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-3",
                      )}
                    >
                      <Icon icon={WorkflowIcon} size={14} strokeWidth={1.8} />
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>All workflows</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem
                      value="created-by-me"
                      aria-label="Created by me"
                      className={cn(
                        "h-[22px] w-7 min-w-0 rounded-tile border border-transparent p-0 text-icon hover:bg-transparent hover:text-foreground",
                        view === "created-by-me" &&
                          "border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-card dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-3",
                      )}
                    >
                      <Icon icon={UserIcon} size={14} strokeWidth={1.8} />
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>Created by me</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem
                      value="my-tasks"
                      aria-label="My tasks"
                      className={cn(
                        "relative h-[22px] w-7 min-w-0 rounded-tile border border-transparent p-0 text-icon hover:bg-transparent hover:text-foreground",
                        view === "my-tasks" &&
                          "border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-card dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-3",
                      )}
                    >
                      <Icon icon={TaskDaily01Icon} size={14} strokeWidth={1.8} />
                      {pendingReviews > 0 ? (
                        <span
                          aria-hidden="true"
                          className="absolute top-[2px] right-[3px] size-[5.5px] rounded-full bg-primary ring-[1.5px] ring-muted dark:ring-surface-2"
                        />
                      ) : null}
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>
                    {pendingReviews > 0
                      ? `My tasks (${pendingReviews} pending)`
                      : "My tasks"}
                  </TooltipContent>
                </Tooltip>
              </ToggleGroup>

              <div aria-hidden className="h-4 w-px shrink-0 bg-separator" />

              <WorkspaceTableSearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search number or name"
                matchCount={
                  debouncedSearch && !isPending ? totalCount : undefined
                }
                className="w-[220px]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={status ?? ALL_STATUSES}
                onValueChange={(value) => {
                  setPage(1);
                  setStatus(
                    value === ALL_STATUSES
                      ? undefined
                      : (value as WorkflowStatus),
                  );
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="h-7 w-[144px] rounded-sm border-border bg-card px-2 text-label shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-edge-3 dark:bg-surface-2"
                  aria-label="Status"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_STATUSES}>All statuses</SelectItem>
                  {Object.entries(WORKFLOW_STATUS_LABELS).map(
                    ([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>

              <div className="w-[176px]">
                <ProductCombobox
                  value={product?.id ?? ""}
                  allowNone
                  noneLabel="All products"
                  icon={Blockchain03Icon}
                  className="h-7 rounded-sm px-2 py-1 text-label has-[>svg]:px-2"
                  onValueChange={(productId, item) => {
                    setPage(1);
                    setProduct(
                      productId
                        ? {
                            id: productId,
                            lineageId: item?.product_lineage_id ?? productId,
                          }
                        : undefined,
                    );
                  }}
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            {isError && !data ? (
              <div className="border-t border-separator">
                <ErrorState
                  variant="panel"
                  embedded
                  icon={WorkflowIcon}
                  title="Failed to load workflows"
                  onRetry={() => refetch()}
                  className={TABLE_BODY_STATE_MIN_HEIGHT}
                />
              </div>
            ) : !isPending && workflows.length === 0 ? (
              <div className="border-t border-separator">
                <EmptyState
                  embedded
                  icon={WorkflowIcon}
                  title={
                    hasFilters
                      ? "No matching workflows"
                      : isMyTasks
                        ? "No pending tasks"
                        : "No workflows yet"
                  }
                  description={
                    hasFilters
                      ? "Try adjusting your search or filter selections."
                      : isMyTasks
                        ? "Workflows you are asked to approve will appear here."
                        : "Create a workflow to send products through review, approval, and release."
                  }
                  action={
                    hasFilters ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="default"
                        className={SECONDARY_ACTION_CLASS}
                        onClick={clearFilters}
                      >
                        Clear filters
                      </Button>
                    ) : !isMyTasks ? (
                      <CreateWorkflowDialog
                        trigger={
                          <Button size="default" className={PRIMARY_CTA_CLASS}>
                            <Icon
                              icon={PlusSignIcon}
                              size={15}
                              strokeWidth={2.25}
                            />
                            New workflow
                          </Button>
                        }
                      />
                    ) : undefined
                  }
                  className={TABLE_BODY_STATE_MIN_HEIGHT}
                />
              </div>
            ) : (
              <WorkflowsTable
                workflows={workflows}
                isPending={isPending}
                showMyDecision={isMyTasks}
                userId={userId}
              />
            )}
          </div>

          {(isPending || (!isError && workflows.length > 0)) && (
            <div className="w-full" aria-busy={isFetching}>
              {isPending ? (
                <WorkspaceListPaginationSkeleton />
              ) : (
                <WorkspaceListPagination
                  pagination={data?.result.pagination}
                  onPageChange={setPage}
                  itemLabel={{ singular: "workflow", plural: "workflows" }}
                />
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function WorkflowsPage() {
  return <WorkflowsList />;
}
