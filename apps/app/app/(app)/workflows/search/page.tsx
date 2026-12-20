"use client";

import { useState } from "react";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import {
  Add01Icon,
  Download01Icon,
  FilterVerticalIcon,
  InformationCircleIcon,
  PlusSignIcon,
  Search01Icon,
  WorkflowIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { cn } from "@uprevit/ui/lib/utils";
import { EmptyState } from "@/components/common/EmptyState";
import {
  ErrorState,
  TABLE_BODY_STATE_MIN_HEIGHT,
} from "@/components/common/ErrorState";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import { getWorkflowSearchField } from "@/data/workflow-search-config";
import {
  PRIMARY_CTA_CLASS,
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { LoadQueryDialog } from "@/features/workspace/reports/components/LoadQueryDialog";
import { SaveQueryDialog } from "@/features/workspace/reports/components/SaveQueryDialog";
import {
  type QueryBuilderOptions,
  useQueryBuilderState,
} from "@/features/workspace/reports/hooks/useQueryBuilderState";
import {
  NO_VALUE_OPERATORS,
  WorkflowSearchConditionRow,
} from "@/features/workspace/workflows/WorkflowSearchConditionRow";
import { WorkflowsTable } from "@/features/workspace/workflows/WorkflowsTable";
import {
  type SavedQueryCodec,
  useSavedQueries,
} from "@/hooks/reports/useSavedQueries";
import {
  type WorkflowSearchRequest,
  useWorkflowSearch,
} from "@/hooks/workflow/useWorkflows";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { useConfirmWorkspaceNotPaused } from "@/hooks/billing/useWorkspacePause";
import { getErrorMessage, getResponseError } from "@/lib/api-error";
import { WORKSPACE_LIST_LIMIT } from "@/lib/workspace-list-query";
import type { SavedQuery } from "@/types/reports";
import type {
  GetWorkflowsResponse,
  Workflow,
  WorkflowSearchCondition,
} from "@/types/workflow";
import { fromLocalDayInterval, toLocalDayInterval } from "@/utils/localDayInterval";
import { pluralize } from "@/utils/pluralize";
import { WORKFLOW_STATUS_LABELS } from "@/utils/workflow/workflow-labels";

const MAX_CONDITIONS = 10;

const WORKFLOW_SEARCH_OPTIONS: QueryBuilderOptions<WorkflowSearchCondition> = {
  createCondition: () => ({ field: "", operator: "contains", value: "" }),
  isConditionComplete: (condition) =>
    !!condition.field &&
    (NO_VALUE_OPERATORS.includes(condition.operator) ||
      !!condition.value.trim()),
};

const toApiCondition = ({
  field,
  operator,
  value,
  logic,
}: WorkflowSearchCondition): WorkflowSearchRequest["conditions"][number] => {
  const apiValue = NO_VALUE_OPERATORS.includes(operator)
    ? ""
    : getWorkflowSearchField(field)?.type === "date"
      ? toLocalDayInterval(value)
      : value.trim();
  return { field, operator, value: apiValue, ...(logic ? { logic } : {}) };
};

const SAVED_SEARCH_CODEC: SavedQueryCodec<WorkflowSearchCondition> = {
  toStored: (condition) => ({ ...toApiCondition(condition), id: condition.id }),
  fromStored: (stored) => {
    const condition = stored as WorkflowSearchCondition;
    return getWorkflowSearchField(condition.field)?.type === "date"
      ? { ...condition, value: fromLocalDayInterval(condition.value) }
      : condition;
  },
};

function escapeCsvCell(value: string | number) {
  const raw = String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function exportWorkflowsCsv(workflows: Workflow[]) {
  const headers = [
    "Number",
    "Name",
    "Description",
    "Status",
    "Products",
    "Initiator",
    "Created",
  ];
  const rows = workflows.map((workflow) => [
    workflow.numberLabel,
    workflow.name,
    workflow.description,
    WORKFLOW_STATUS_LABELS[workflow.status],
    workflow.products.length,
    workflow.initiator.name,
    workflow.dates.createdAt,
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `workflows-search-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function WorkflowSearchPage() {
  const {
    conditions,
    conditionLogic,
    addCondition,
    updateCondition,
    updateConditionLogic,
    removeCondition,
    clearConditions,
    loadConditions,
    validateConditions,
    getApiConditions,
  } = useQueryBuilderState(WORKFLOW_SEARCH_OPTIONS);
  const {
    queries: savedSearches,
    loadError,
    saveQuery,
    deleteQuery,
    updateShared,
  } = useSavedQueries<WorkflowSearchCondition>("workflow", SAVED_SEARCH_CODEC);
  const auth = useAuth();
  const { canEdit, canDownload } = useWorkspaceAccess();
  const canExport = canEdit && canDownload;
  const confirmNotPaused = useConfirmWorkspaceNotPaused();
  const [request, setRequest] = useState<WorkflowSearchRequest | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [loadDialogOpen, setLoadDialogOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { data, isPending, isFetching, isError, refetch } =
    useWorkflowSearch(request);
  const workflows = data?.result.workflows ?? [];
  const totalCount = data?.result.pagination.totalCount ?? 0;
  const isSearchValid = validateConditions();
  const canAddMore = conditions.length < MAX_CONDITIONS;

  const handleSearch = () => {
    if (!isSearchValid) {
      toast.error("Fill in every condition before searching.");
      return;
    }
    const next = {
      conditions: getApiConditions().map(toApiCondition),
      page: 1,
      limit: WORKSPACE_LIST_LIMIT,
    };
    if (JSON.stringify(next) === JSON.stringify(request)) void refetch();
    else setRequest(next);
  };

  const handleSave = async (name: string, shared: boolean) => {
    if (!isSearchValid) {
      toast.error("Fill in every condition before saving.");
      return false;
    }
    const result = await saveQuery(name, conditions, conditionLogic, shared);
    if (result.success) toast.success(`"${name}" has been saved.`);
    else toast.error(result.error || "Failed to save search.");
    return result.success;
  };

  const handleLoad = (search: SavedQuery<WorkflowSearchCondition>) => {
    loadConditions(search.conditions, search.conditionLogic);
    setRequest(null);
    toast.success(`Loaded "${search.name}"`);
  };

  const handleClear = () => {
    clearConditions();
    setRequest(null);
  };

  const handleExportCsv = async () => {
    if (!request || workflows.length === 0 || isExporting) return;
    if (!(await confirmNotPaused())) return;
    const totalPages = data?.result.pagination.totalPages ?? 1;
    if (totalPages <= 1) {
      exportWorkflowsCsv(workflows);
      return;
    }

    setIsExporting(true);
    try {
      const allWorkflows: Workflow[] = [];
      for (let page = 1; page <= totalPages; page++) {
        if (page === request.page) {
          allWorkflows.push(...workflows);
          continue;
        }
        const res = await fetch("/api/workflows/query", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${auth.user?.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            conditions: request.conditions,
            pagination: { page, limit: request.limit },
          }),
        });
        if (!res.ok) {
          throw await getResponseError(res, "Failed to export workflows");
        }
        const pageData = (await res.json()) as GetWorkflowsResponse;
        allWorkflows.push(...(pageData.result.workflows ?? []));
      }
      exportWorkflowsCsv(allWorkflows);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to export workflows"));
    } finally {
      setIsExporting(false);
    }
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
            Advanced search
          </h1>
          <p className="text-[15px] leading-[22px] text-muted-foreground">
            Find workflows by any mix of status, products, people and dates.
            Save a search to reuse it.
          </p>
        </div>
        <div className="relative flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="default"
            onClick={() => setLoadDialogOpen(true)}
            className={cn(SECONDARY_ACTION_CLASS, "gap-1.5 text-body-m")}
          >
            <Icon
              icon={FilterVerticalIcon}
              size={15}
              strokeWidth={1.8}
              className="text-fg-secondary"
            />
            Saved searches
            {savedSearches.length > 0 ? (
              <span className="ml-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-tile bg-muted px-1.5 text-caption leading-none font-medium text-muted-foreground tabular-nums">
                {savedSearches.length}
              </span>
            ) : null}
          </Button>
          <Button
            type="button"
            size="default"
            disabled={conditions.length === 0}
            onClick={() => setSaveDialogOpen(true)}
            className={PRIMARY_CTA_CLASS}
          >
            <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
            Save search
          </Button>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-5">
        <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
          <div className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-separator px-[18px]">
            <div className="flex items-baseline gap-2.5">
              <h2 className="font-sans text-[15px] leading-5 font-medium text-foreground">
                Conditions
              </h2>
              <span className="text-[12.5px] leading-4 text-muted-foreground tabular-nums">
                {pluralize(conditions.length, "condition")}
              </span>
            </div>
            {!canAddMore ? (
              <span className="text-caption text-muted-foreground">
                Maximum {MAX_CONDITIONS} conditions
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-2.5 px-[18px] py-4">
            {conditions.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-stroke-strong bg-subtle/60 py-8 text-center">
                <p className="text-body-s font-medium text-foreground">
                  No conditions added yet
                </p>
                <p className="mt-1 text-label text-muted-foreground">
                  Add conditions to filter workflows by status, product, people,
                  or dates.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addCondition}
                  className="mt-3.5 h-[30px] gap-1.5 rounded-[7px] border-dashed border-stroke-strong bg-card px-3 text-[12.5px] font-medium text-foreground hover:bg-surface-hover"
                >
                  <Icon icon={Add01Icon} size={14} strokeWidth={1.8} />
                  Add condition
                </Button>
              </div>
            ) : (
              <>
                {conditions.map((condition, index) => (
                  <WorkflowSearchConditionRow
                    key={condition.id}
                    condition={condition}
                    position={index + 1}
                    logic={condition.logic || conditionLogic}
                    onLogicChange={(nextLogic) =>
                      updateConditionLogic(condition.id, nextLogic)
                    }
                    onUpdate={(updates) =>
                      updateCondition(condition.id, updates)
                    }
                    onRemove={() => removeCondition(condition.id)}
                  />
                ))}
                <div className="flex pl-[60px] pt-0.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!canAddMore}
                    onClick={addCondition}
                    className="h-[30px] gap-1.5 rounded-[7px] border-dashed border-stroke-strong bg-transparent px-2.5 text-[12.5px] font-medium text-foreground shadow-none hover:bg-surface-hover"
                  >
                    <Icon
                      icon={Add01Icon}
                      size={14}
                      strokeWidth={1.8}
                      className="text-fg-secondary"
                    />
                    Add condition
                  </Button>
                </div>
              </>
            )}
          </div>

          <div className="flex min-h-[56px] shrink-0 flex-wrap items-center justify-between gap-3 border-t border-separator bg-muted/50 px-[18px] py-3">
            <div className="flex items-center gap-1.5 text-[12.5px] leading-4 text-muted-foreground">
              <Icon
                icon={InformationCircleIcon}
                size={14}
                strokeWidth={1.75}
                className="shrink-0 text-faint-foreground"
              />
              <span>
                Searches every workflow you can access, including completed and
                cancelled.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={conditions.length === 0 && !request}
                onClick={handleClear}
                className="h-[30px] rounded-[7px] border-stroke-strong bg-card px-3 text-[12.5px] font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-surface-hover dark:border-edge-3 dark:bg-surface-2"
              >
                Clear all
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleSearch}
                disabled={!isSearchValid || (!!request && isFetching)}
                className="h-[30px] gap-1.5 rounded-[7px] border border-primary-700 px-3 text-[12.5px] font-medium shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(106_18_220/0.25)] hover:bg-primary-hover"
              >
                {request && isFetching ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <Icon icon={Search01Icon} size={14} strokeWidth={1.8} />
                )}
                Search
              </Button>
            </div>
          </div>
        </section>

        <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 pr-3 pl-4">
            {request && !isPending && !isError ? (
              <div className="flex items-baseline gap-1.5">
                <span className="font-sans text-[15px] leading-5 font-medium text-foreground tabular-nums">
                  {totalCount}
                </span>
                <span className="text-body-s leading-4 text-muted-foreground">
                  {totalCount === 1 ? "workflow matches" : "workflows match"}
                </span>
              </div>
            ) : (
              <h2 className="font-sans text-[15px] leading-5 font-medium text-foreground">
                Results
              </h2>
            )}

            {canExport && request && workflows.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isExporting || isFetching}
                onClick={handleExportCsv}
                className="h-7 gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium text-foreground hover:bg-surface-hover"
              >
                {isExporting ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <Icon
                    icon={Download01Icon}
                    size={14}
                    strokeWidth={1.75}
                    className="text-fg-secondary"
                  />
                )}
                {isExporting ? "Exporting…" : "Export CSV"}
              </Button>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            {!request ? (
              <div className="border-t border-separator">
                <EmptyState
                  embedded
                  icon={WorkflowIcon}
                  title="No search yet"
                  description="Build your conditions above and run Search to find matching workflows."
                  className={TABLE_BODY_STATE_MIN_HEIGHT}
                />
              </div>
            ) : isError && !data ? (
              <div className="border-t border-separator">
                <ErrorState
                  variant="panel"
                  embedded
                  icon={WorkflowIcon}
                  title="Failed to search workflows"
                  onRetry={() => refetch()}
                  className={TABLE_BODY_STATE_MIN_HEIGHT}
                />
              </div>
            ) : !isPending && workflows.length === 0 ? (
              <div className="border-t border-separator">
                <EmptyState
                  embedded
                  icon={WorkflowIcon}
                  title="No workflows match this search"
                  description="Try adjusting or clearing some of your conditions."
                  action={
                    <Button
                      type="button"
                      variant="outline"
                      size="default"
                      className={SECONDARY_ACTION_CLASS}
                      onClick={handleClear}
                    >
                      Clear conditions
                    </Button>
                  }
                  className={TABLE_BODY_STATE_MIN_HEIGHT}
                />
              </div>
            ) : (
              <WorkflowsTable workflows={workflows} isPending={isPending} />
            )}
          </div>

          {request && (isPending || (!isError && workflows.length > 0)) ? (
            <div className="w-full" aria-busy={isFetching}>
              {isPending ? (
                <WorkspaceListPaginationSkeleton />
              ) : (
                <WorkspaceListPagination
                  pagination={data?.result.pagination}
                  onPageChange={(page) =>
                    setRequest((current) =>
                      current ? { ...current, page } : current,
                    )
                  }
                  itemLabel={{ singular: "workflow", plural: "workflows" }}
                />
              )}
            </div>
          ) : null}
        </section>
      </div>

      <SaveQueryDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        onSave={handleSave}
        isConditionsEmpty={conditions.length === 0}
        placeholder="e.g., Quality reviews in progress"
      />
      <LoadQueryDialog
        open={loadDialogOpen}
        onOpenChange={setLoadDialogOpen}
        queries={savedSearches}
        loadError={loadError}
        onLoad={handleLoad}
        onDelete={async (id) => {
          const result = await deleteQuery(id);
          if (result.success)
            toast.success("The saved search has been deleted.");
          else toast.error(result.error || "Failed to delete saved search.");
        }}
        onToggleShared={async (id, shared) => {
          const result = await updateShared(id, shared);
          if (!result.success)
            toast.error(result.error || "Failed to update saved search.");
        }}
      />
    </div>
  );
}
