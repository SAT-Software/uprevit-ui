"use client";

import { PanelState } from "@/components/common/PanelState";
import { useState } from "react";
import { toast } from "sonner";
import {
  Alert02Icon,
  Delete02Icon,
  Download04Icon,
  SaveIcon,
  Search01Icon,
  SearchList01Icon,
} from "@hugeicons/core-free-icons";
import {
  PRIMARY_CTA_CLASS,
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { ExportButtons } from "@/features/workspace/reports/components/ExportButtons";
import {
  ExportFormat,
  ExportReportDialog,
} from "@/features/workspace/reports/components/ExportReportDialog";
import { LoadQueryDialog } from "@/features/workspace/reports/components/LoadQueryDialog";
import { ConditionRow } from "@/features/workspace/reports/components/QueryBuilder/ConditionRow";
import { QueryBuilder } from "@/features/workspace/reports/components/QueryBuilder/QueryBuilder";
import ExportJobsSheet from "@/features/workspace/exports/ExportJobsSheet";
import { ResultsTable } from "@/features/workspace/reports/components/ResultsTable";
import { SaveQueryDialog } from "@/features/workspace/reports/components/SaveQueryDialog";
import {
  REPORTS_QUERY_BUILDER_OPTIONS,
  useQueryBuilderState,
} from "@/features/workspace/reports/hooks/useQueryBuilderState";
import { useExportExcel, useExportPDF } from "@/hooks/reports/useExportReports";
import { useReportsQuery } from "@/hooks/reports/useReportsQuery";
import {
  type SavedQueryCodec,
  useSavedQueries,
} from "@/hooks/reports/useSavedQueries";
import { QueryCondition, ReportsProduct, SavedQuery } from "@/types/reports";
import {
  FIELD_OPERATORS,
  NO_VALUE_OPERATORS,
  getFieldOptions,
  getQueryableField,
} from "@/data/reports-config";
import {
  fromLocalDayInterval,
  toLocalDayInterval,
} from "@/utils/localDayInterval";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { cn } from "@uprevit/ui/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";

const isDateValue = (condition: QueryCondition) =>
  getQueryableField(condition.tab, condition.field)?.type === "date" &&
  !NO_VALUE_OPERATORS.includes(condition.operator) &&
  typeof condition.value === "string";

const toApiCondition = (condition: QueryCondition): QueryCondition =>
  isDateValue(condition)
    ? { ...condition, value: toLocalDayInterval(condition.value as string) }
    : condition;

const MAX_REPORT_CONDITIONS = 50;

const describeCondition = (condition: QueryCondition) => {
  const field = getQueryableField(condition.tab, condition.field);
  if (!field) return "Incomplete condition";
  const operator =
    FIELD_OPERATORS[field.type]
      .find((item) => item.value === condition.operator)
      ?.label.toLowerCase() ?? condition.operator;
  if (field.type === "tab" || NO_VALUE_OPERATORS.includes(condition.operator)) {
    return `${field.label} ${operator}`;
  }
  const options = getFieldOptions(field);
  const values = (Array.isArray(condition.value) ? condition.value : [condition.value ?? ""])
    .map((value) => options?.find((option) => option.value === value)?.label ?? value)
    .join(", ");
  return `${field.label} ${operator} ${values}`;
};

const HEADER_ICON_BUTTON_CLASS = cn(SECONDARY_ACTION_CLASS, "w-9 px-0");

const REPORT_QUERY_CODEC: SavedQueryCodec<QueryCondition> = {
  toStored: toApiCondition,
  fromStored: (stored) => {
    const condition = stored as QueryCondition;
    return isDateValue(condition)
      ? { ...condition, value: fromLocalDayInterval(condition.value as string) }
      : condition;
  },
};

export default function Page() {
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
  } = useQueryBuilderState(REPORTS_QUERY_BUILDER_OPTIONS);

  const reportsQuery = useReportsQuery();
  const exportPDF = useExportPDF();
  const { canEdit: canExport } = useWorkspaceAccess();
  const exportExcel = useExportExcel();
  const { queries: savedQueries, loadError, saveQuery, deleteQuery, updateShared } =
    useSavedQueries("report", REPORT_QUERY_CODEC);

  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [loadDialogOpen, setLoadDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportsSheetOpen, setExportsSheetOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("pdf");
  const [loadedQueryName, setLoadedQueryName] = useState<string | null>(null);
  const [conditionsCollapsed, setConditionsCollapsed] = useState(false);
  const [results, setResults] = useState<{
    products: ReportsProduct[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  } | null>(null);

  const handleExecuteQuery = async (page: number = 1) => {
    if (!validateConditions()) {
      toast.error("Please fill in all required fields for each condition.");
      return;
    }

    try {
      const response = await reportsQuery.mutateAsync({
        conditions: getApiConditions().map(toApiCondition),
        conditionLogic,
        pagination: { page, limit: 10 },
      });

      setResults(response.result);
      setConditionsCollapsed(true);
    } catch (error) {
      if (!results) return;
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to execute the query. Please try again.",
      );
    }
  };

  const handleSaveQuery = async (name: string, shared: boolean) => {
    if (!validateConditions()) {
      toast.error("Please fill in all required fields for each condition.");
      return false;
    }
    const result = await saveQuery(name, conditions, conditionLogic, shared);
    if (result.success) {
      setLoadedQueryName(name);
      toast.success(`"${name}" has been saved.`);
    } else {
      toast.error(result.error || "Failed to save query.");
    }
    return result.success;
  };

  const handleLoadQuery = (query: SavedQuery) => {
    loadConditions(query.conditions, query.conditionLogic);
    setLoadedQueryName(query.name);
    setConditionsCollapsed(false);
    setResults(null);
    reportsQuery.reset();
    toast.success(`Loaded "${query.name}"`);
  };

  const handleDeleteQuery = async (id: string) => {
    const result = await deleteQuery(id);
    if (result.success) toast.success("The saved query has been deleted.");
    else toast.error(result.error || "Failed to delete query.");
  };

  const handleToggleShared = async (id: string, shared: boolean) => {
    const result = await updateShared(id, shared);
    if (!result.success) toast.error(result.error || "Failed to update query.");
  };

  const handleOpenExportDialog = (format: ExportFormat) => {
    setExportFormat(format);
    setExportDialogOpen(true);
  };

  const handleExport = async (format: ExportFormat) => {
    if (!validateConditions()) {
      toast.error("Please fill in all required fields for each condition.");
      return;
    }

    try {
      if (format === "pdf") {
        await exportPDF.mutateAsync({
          conditions: getApiConditions().map(toApiCondition),
          conditionLogic,
        });
        toast.success("PDF export started.");
      } else {
        await exportExcel.mutateAsync({
          conditions: getApiConditions().map(toApiCondition),
          conditionLogic,
        });
        toast.success("Excel export started.");
      }

      setExportDialogOpen(false);
      setExportsSheetOpen(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : `Failed to start ${format.toUpperCase()} export.`,
      );
    }
  };

  const handleClear = () => {
    clearConditions();
    setLoadedQueryName(null);
    setConditionsCollapsed(false);
    setResults(null);
    reportsQuery.reset();
  };

  const isQueryValid = validateConditions();
  const hasExecutedResults = Boolean(results);
  const hasResultProducts = Boolean(results?.products.length);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <header className="relative flex shrink-0 flex-col gap-4 overflow-hidden border-b border-separator px-5 pt-5 pb-[18px] lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div className="relative flex min-w-0 flex-col gap-1.5">
          <h1 className="font-sans text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
            Reports
          </h1>
          <p className="text-[15px] leading-[22px] text-muted-foreground">
            Build custom queries across product data, run searches, and export
            results as PDF or Excel.
          </p>
        </div>

        <div className="relative flex shrink-0 flex-wrap items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                aria-label="Load saved query"
                onClick={() => setLoadDialogOpen(true)}
                className={HEADER_ICON_BUTTON_CLASS}
              >
                <Icon icon={Download04Icon} size={16} strokeWidth={1.75} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Load saved query</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  aria-label="Save query"
                  onClick={() => setSaveDialogOpen(true)}
                  disabled={conditions.length === 0}
                  className={HEADER_ICON_BUTTON_CLASS}
                >
                  <Icon icon={SaveIcon} size={16} strokeWidth={1.75} />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {conditions.length === 0 ? "Add a condition to save this query" : "Save query"}
            </TooltipContent>
          </Tooltip>
          {conditions.length > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  aria-label="Clear all conditions"
                  type="button"
                  variant="destructive"
                  size="icon"
                  onClick={handleClear}
                  className="size-9 rounded-md border border-destructive-strong shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.06)]"
                >
                  <Icon icon={Delete02Icon} size={15} strokeWidth={1.75} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Clear all conditions</TooltipContent>
            </Tooltip>
          )}
          <ExportJobsSheet
            resource="reports"
            open={exportsSheetOpen}
            onOpenChange={setExportsSheetOpen}
          />
          <Button
            type="button"
            onClick={() => handleExecuteQuery(1)}
            disabled={!isQueryValid || reportsQuery.isPending}
            className={cn(PRIMARY_CTA_CLASS, "gap-1.5")}
          >
            {reportsQuery.isPending ? (
              <Spinner className="size-3.5" />
            ) : (
              <Icon icon={Search01Icon} size={15} strokeWidth={2} />
            )}
            Run Query
          </Button>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <QueryBuilder
          conditions={conditions}
          conditionLogic={conditionLogic}
          loadedQueryName={loadedQueryName}
          onAddCondition={addCondition}
          onLoadSavedQuery={() => setLoadDialogOpen(true)}
          onUpdateCondition={updateCondition}
          onRemoveCondition={(id) => {
            if (conditions.length === 1) setLoadedQueryName(null);
            removeCondition(id);
          }}
          onConditionLogicChange={updateConditionLogic}
          describeCondition={describeCondition}
          collapsed={conditionsCollapsed && hasExecutedResults}
          onCollapsedChange={hasExecutedResults ? setConditionsCollapsed : undefined}
          maxConditions={MAX_REPORT_CONDITIONS}
          renderCondition={(condition, rowProps) => (
            <ConditionRow condition={condition} {...rowProps} />
          )}
        />

        {(hasExecutedResults && results) || reportsQuery.isPending ? (
          <ResultsTable
            products={results?.products ?? []}
            isLoading={reportsQuery.isPending}
            pagination={results?.pagination}
            onPageChange={(page) => handleExecuteQuery(page)}
            onClear={handleClear}
            headerActions={
              hasResultProducts && canExport ? (
                <ExportButtons
                  onExportPDF={() => handleOpenExportDialog("pdf")}
                  onExportExcel={() => handleOpenExportDialog("excel")}
                  isExportingPDF={exportPDF.isPending}
                  isExportingExcel={exportExcel.isPending}
                />
              ) : null
            }
          />
        ) : (
          <section
            className={cn(WORKSPACE_PANEL_CLASS, "flex min-h-[360px] flex-1 flex-col")}
          >
            <div className="flex h-12 shrink-0 items-baseline gap-2 border-b border-separator px-[18px] pt-[14px]">
              <h2 className="font-sans text-[15px] leading-5 font-medium text-foreground">
                Query results
              </h2>
              <span className="truncate text-[12.5px] leading-4 text-muted-foreground">
                {reportsQuery.isError
                  ? "The last query did not run"
                  : "Run a query to view matching products"}
              </span>
            </div>
            {reportsQuery.isError ? (
              <PanelState
                icon={Alert02Icon}
                tone="error"
                title="Failed to run query"
                description="Something went wrong running this query. Check your conditions and try again."
                onRetry={() => handleExecuteQuery(1)}
              />
            ) : (
              <PanelState
                icon={SearchList01Icon}
                title="No query results yet"
                description="Build your query above and click Run Query to see matching products."
              />
            )}
          </section>
        )}
      </div>

      <SaveQueryDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        onSave={handleSaveQuery}
        isConditionsEmpty={conditions.length === 0}
      />
      <LoadQueryDialog
        open={loadDialogOpen}
        onOpenChange={setLoadDialogOpen}
        queries={savedQueries}
        loadError={loadError}
        onLoad={handleLoadQuery}
        onDelete={handleDeleteQuery}
        onToggleShared={handleToggleShared}
      />
      <ExportReportDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        onExport={handleExport}
        isExporting={exportPDF.isPending || exportExcel.isPending}
        format={exportFormat}
      />
    </div>
  );
}
