"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import { useGetProductTabData } from "@/hooks/product/useGetProductTabData";
import { useProductAccess } from "@/hooks/product/useProductAccess";
import { useExportWorkbookTab } from "@/hooks/product/useExportWorkbookTab";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { useConfirmWorkspaceNotPaused } from "@/hooks/billing/useWorkspacePause";
import { getErrorMessage } from "@/lib/api-error";
import { toast } from "sonner";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { ProductSpecificationDataTable } from "@/features/workspace/products/product/product-data-table/ProductSpecificationDataTable";
import {
  useProductWorkbookEditor,
  type ProductWorkbookTab,
} from "@/hooks/product/useProductWorkbookEditor";
import { useRegisterProductWorkbookGuard } from "@/lib/product-workbook-unsaved-guard";
import { type ProductDataTableSchema } from "@/types/product-data-table";
import {
  hasUniverSheets,
  parseProductSpecDataFromDatabase,
} from "@/utils/product/product-spec";
import { useCallback, useMemo, useRef } from "react";
import { Alert01Icon, Download04Icon, SaveIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import {
  PRIMARY_CTA_CLASS,
  SECONDARY_ACTION_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { ProductPageHeader } from "../ProductTabPrimitives";

type ProductWorkbookAction = "add_product_data" | "add_operational_parameters";

interface ProductWorkbookTabPageProps {
  productId: string;
  tab: ProductWorkbookTab;
  action: ProductWorkbookAction;
  title: string;
  subtitle: string;
  errorTitle: string;
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
  workbookData: ProductDataTableSchema | undefined;
  isContentLocked: boolean;
  isRedlineView: boolean;
  isLoadingDiff: boolean;
  baseVersionWorkbook?: ProductDataTableSchema;
  nextVersionWorkbook?: ProductDataTableSchema;
}

export function ProductWorkbookTabPage({
  productId,
  tab,
  action,
  title,
  subtitle,
  errorTitle,
  isLoading,
  error,
  onRetry,
  workbookData,
  isContentLocked,
  isRedlineView,
  isLoadingDiff,
  baseVersionWorkbook,
  nextVersionWorkbook,
}: ProductWorkbookTabPageProps) {
  const { lockedMessage } = useProductAccess();
  const { canEdit, canDownload } = useWorkspaceAccess();
  const canExport = canEdit && canDownload;
  const confirmNotPaused = useConfirmWorkspaceNotPaused();
  const { mutate: exportTab, isPending: isExportPending } = useExportWorkbookTab();
  const { data: productInfo } = useGetProductTabData(
    productId,
    "product-information",
  );
  const instantExportRef = useRef<(() => void) | null>(null);
  const registerInstantExport = useCallback((fn: (() => void) | null) => {
    instantExportRef.current = fn;
  }, []);
  const productInfoRecord = productInfo?.result?.data as
    | { product_plan_number?: string; product_name?: string }
    | undefined;
  const safePlan = (
    productInfoRecord?.product_plan_number ||
    productInfoRecord?.product_name ||
    "product"
  )
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const instantExportFilename = `${safePlan || "product"}-${tab}.xlsx`;

  const editor = useProductWorkbookEditor({
    productId,
    tab,
    action,
    isContentLocked,
    serverWorkbookData: workbookData,
  });

  const resolvedWorkbookData =
    isRedlineView && nextVersionWorkbook ? nextVersionWorkbook : workbookData;

  const initialData = useMemo(() => {
    return parseProductSpecDataFromDatabase(resolvedWorkbookData);
  }, [resolvedWorkbookData]);

  const redlineBaseData = useMemo(() => {
    if (!isRedlineView || !baseVersionWorkbook) return undefined;
    return parseProductSpecDataFromDatabase(baseVersionWorkbook);
  }, [isRedlineView, baseVersionWorkbook]);

  const workbookGuardRegistration = useMemo(
    () => ({
      tabLabel: title,
      isDirty: editor.hasEditableUnsavedChanges,
      save: editor.savePendingChanges,
      discard: editor.discardChanges,
    }),
    [
      title,
      editor.hasEditableUnsavedChanges,
      editor.savePendingChanges,
      editor.discardChanges,
    ],
  );

  const queueExport = (format: "pdf" | "excel") =>
    exportTab(
      {
        productId,
        target: tab === "product-specifications" ? "product_specifications" : "operational_parameters",
        format,
      },
      {
        onSuccess: () => toast.success("Export queued. Open Exports to track status."),
        onError: (error) => toast.error(getErrorMessage(error, "Failed to queue export")),
      },
    );

  useRegisterProductWorkbookGuard(
    workbookGuardRegistration,
    !isRedlineView && !isContentLocked,
  );

  const isTabLoading = isLoading || (isRedlineView && isLoadingDiff);

  if (!isTabLoading && error && !workbookData) {
    return (
      <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
        <ProductPageHeader title={title} description={subtitle} />
        <div className="px-5 pt-4 pb-6">
          <ErrorState
            variant="panel"
            icon={Alert01Icon}
            title={errorTitle}
            onRetry={onRetry}
            className="min-h-64 w-full"
          />
        </div>
      </div>
    );
  }

  const saveStatus = isTabLoading
    ? null
    : !editor.isSaving && editor.hasEditableUnsavedChanges
      ? { label: "Unsaved changes", dotClass: "bg-warning" }
      : editor.lastSavedAt
        ? { label: "Saved", dotClass: "bg-success" }
        : null;

  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
      <ProductPageHeader
        title={title}
        description={subtitle}
        actions={
          <>
            {saveStatus ? (
              <span className="inline-flex h-[34px] items-center gap-1.5 px-1 text-[12.5px] leading-4 text-muted-foreground">
                <span className={cn("size-1.5 rounded-full", saveStatus.dotClass)} />
                {saveStatus.label}
              </span>
            ) : null}

            {canExport && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    disabled={isExportPending || isTabLoading}
                    className={cn(SECONDARY_ACTION_CLASS, "h-[34px] gap-1.5")}
                  >
                    <Icon icon={Download04Icon} size={14} strokeWidth={2} className="text-fg-secondary" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[270px]">
                  {isRedlineView && (
                    <DropdownMenuLabel className="px-2.5 py-2 text-[11.5px] leading-[15px] font-normal text-muted-foreground">
                      Exports use the saved version, not the redline diff.
                    </DropdownMenuLabel>
                  )}
                  {editor.hasEditableUnsavedChanges && (
                    <DropdownMenuLabel className="px-2.5 py-2 text-[11.5px] leading-[15px] font-normal text-warning-strong">
                      Save your changes first for tracked exports, or download instant Excel.
                    </DropdownMenuLabel>
                  )}
                  <DropdownMenuItem
                    onSelect={async () => {
                      if (await confirmNotPaused()) instantExportRef.current?.();
                    }}
                  >
                    <span>Download Excel (instant)</span>
                    <span className="ml-auto font-ui tabular-nums text-[11px] text-faint-foreground">
                      .xlsx
                    </span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    disabled={editor.hasEditableUnsavedChanges}
                    onSelect={() => queueExport("excel")}
                  >
                    <span>Excel (saved version)</span>
                    <span className="ml-auto font-ui tabular-nums text-[11px] text-faint-foreground">
                      .xlsx
                    </span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={editor.hasEditableUnsavedChanges}
                    onSelect={() => queueExport("pdf")}
                  >
                    <span>PDF (saved version)</span>
                    <span className="ml-auto font-ui tabular-nums text-[11px] text-faint-foreground">
                      .pdf
                    </span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className="inline-flex"
                  tabIndex={isContentLocked ? 0 : undefined}
                >
                  <Button
                    onClick={editor.handleManualSave}
                    disabled={
                      isTabLoading ||
                      editor.isSaving ||
                      !editor.hasEditableUnsavedChanges ||
                      isContentLocked
                    }
                    className={cn(PRIMARY_CTA_CLASS, "h-[34px] gap-1.5")}
                  >
                    {editor.isSaving ? (
                      <Spinner className="size-3.5" />
                    ) : (
                      <Icon icon={SaveIcon} size={14} strokeWidth={2} />
                    )}
                    {editor.isSaving ? "Saving" : "Save"}
                  </Button>
                </span>
              </TooltipTrigger>
              {isContentLocked ? (
                <TooltipContent side="bottom">{lockedMessage}</TooltipContent>
              ) : null}
            </Tooltip>
          </>
        }
      />

      <ProductSpecificationDataTable
        resetKey={editor.tableResetKey}
        sourceRevision={
          isTabLoading
            ? `${productId}-${tab}-loading`
            : isRedlineView
              ? resolvedWorkbookData
              : productId + tab
        }
        initialData={isTabLoading ? undefined : initialData}
        onDataChange={
          isTabLoading || isContentLocked || isRedlineView
            ? undefined
            : editor.handleDataChange
        }
        onSaveSuccess={editor.registerClearHistoryOnSave}
        isRedlineView={isRedlineView}
        isReadOnly={
          isTabLoading || isContentLocked || isRedlineView || editor.isSaving
        }
        isSavePending={editor.isSavePending}
        redlineBaseData={isTabLoading ? undefined : redlineBaseData}
        onRegisterExport={registerInstantExport}
        exportFilename={instantExportFilename}
        exportSheetName={title}
        canPairOnlySheets={[baseVersionWorkbook, nextVersionWorkbook].some(
          hasUniverSheets,
        )}
      />
    </div>
  );
}
