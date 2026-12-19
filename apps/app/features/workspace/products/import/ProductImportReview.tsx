"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertCircleIcon,
  Alert02Icon,
  ArrowRight02Icon,
  Cancel01Icon,
  ContractsIcon,
  LanguageSkillIcon,
  LayerIcon,
  FolderAddIcon,
  InformationCircleIcon,
  MinusSignCircleIcon,
  PlusSignSquareIcon,
  FileSpreadsheetIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Checkbox } from "@uprevit/ui/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@uprevit/ui/components/ui/table";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@uprevit/ui/components/ui/hover-card";
import { Tabs, TabsList, TabsTrigger } from "@uprevit/ui/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { HERO_CHIP_CLASS, HOVER_CARD_FOOTER_LINK_CLASS, WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  PRODUCT_CARD_ACTION_CLASS,
  PRODUCT_TAB_COUNT_CLASS,
  PRODUCT_TABLE_CELL_CLASS,
  PRODUCT_TABLE_HEAD_CLASS,
  PRODUCT_TABLE_HEAD_ROW_CLASS,
  PRODUCT_TABLE_HEADER_CLASS,
  PRODUCT_TABLE_ROW_CLASS,
  PRODUCT_TABS_LIST_CLASS,
  PRODUCT_TABS_TRIGGER_CLASS,
  ProductCardEmptyState,
  ProductTabLabel,
} from "@/features/workspace/products/product/ProductTabPrimitives";
import type { ImportedProduct, ImportProjectChoice, ImportRowStatus } from "@/types/product-import";
import { pluralize as plural } from "@/utils/pluralize";
import type { ImportRow } from "@/utils/product/product-import-review";
import { ProductImportAssignDialog } from "./ProductImportAssignDialog";
import { ProductImportDestination } from "./ProductImportDestination";
import { ProductImportDetailsSheet } from "./ProductImportDetailsSheet";
import { ProductImportIconFrame } from "./ProductImportIconFrame";
import { ProductImportStatusBadge } from "./ProductImportStatusBadge";

const PAGE_SIZE = 100;

type Filter = "all" | ImportRowStatus;

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "All" },
  { value: "ready", label: "Ready" },
  { value: "needs-project", label: "Needs project" },
  { value: "error", label: "Errors" },
  { value: "excluded", label: "Left out" },
];

const EMPTY_FILTER_TEXT: Record<Filter, { title: string; description: string }> = {
  all: { title: "No products in this file", description: "Add one row per product on the Products sheet and upload the file again." },
  ready: { title: "No product is ready yet", description: "Assign projects or fix errors in the file." },
  "needs-project": { title: "Every product has a project", description: "Nothing to assign here." },
  error: { title: "No product has errors", description: "Every product passed the checks." },
  excluded: { title: "No product is left out", description: "Select products and choose Leave out to skip them." },
};

const MAX_HOVER_ISSUES = 3;

function ProductImportContents({ row }: { row: ImportRow }) {
  const { product } = row;
  const items = [
    { icon: ContractsIcon, count: product.compliance.length, noun: "standard" },
    { icon: LanguageSkillIcon, count: product.languages.length, noun: "language" },
    { icon: LayerIcon, count: product.label_components.length, noun: "label component" },
  ];
  return (
    <ul className="flex items-center gap-1.5">
      {items.map((item) => (
        <li key={item.noun}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                tabIndex={0}
                className={cn(
                  "inline-flex h-[22px] min-w-10 items-center gap-1 rounded-sm border border-stroke-primary bg-card px-1.5 font-ui text-label leading-4 font-medium tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-edge-2 dark:bg-surface-3",
                  item.count ? "text-foreground" : "text-faint-foreground",
                )}
              >
                <Icon icon={item.icon} size={12} strokeWidth={1.9} className="shrink-0 text-icon" />
                {item.count}
                <span className="sr-only">{item.count === 1 ? item.noun : `${item.noun}s`}</span>
              </span>
            </TooltipTrigger>
            <TooltipContent>{plural(item.count, item.noun)}</TooltipContent>
          </Tooltip>
        </li>
      ))}
    </ul>
  );
}

function ProductImportStatusCell({ row, onOpenDetails }: { row: ImportRow; onOpenDetails: (trigger: HTMLElement) => void }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  if (row.status === "excluded" || row.issues.length === 0) return <ProductImportStatusBadge row={row} />;
  const hidden = row.issues.length - MAX_HOVER_ISSUES;
  return (
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        <button
          ref={triggerRef}
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpenDetails(event.currentTarget);
          }}
          aria-label={`${row.issues.length === 1 ? "1 problem" : `${row.issues.length} problems`} for ${row.product.product_plan_number}. Open details`}
          className="inline-flex cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ProductImportStatusBadge row={row} />
        </button>
      </HoverCardTrigger>
      <HoverCardContent align="end" sideOffset={6} className="w-[320px] overflow-hidden rounded-xl border border-border bg-popover p-0 shadow-lg">
        <ul className="flex flex-col gap-2 px-4 py-3">
          {row.issues.slice(0, MAX_HOVER_ISSUES).map((issue, index) => (
            <li key={index} className="flex gap-2 text-[12.5px] leading-[17px] text-foreground">
              <Icon
                icon={issue.level === "error" ? AlertCircleIcon : Alert02Icon}
                size={14}
                strokeWidth={2}
                className={cn("mt-px shrink-0", issue.level === "error" ? "text-destructive" : "text-warning-foreground")}
              />
              <span className="text-pretty">{issue.message}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-separator px-4 py-2">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpenDetails(triggerRef.current ?? event.currentTarget);
            }}
            className={HOVER_CARD_FOOTER_LINK_CLASS}
          >
            <span>{hidden > 0 ? `View all ${row.issues.length} problems` : "Open product details"}</span>
            <Icon icon={ArrowRight02Icon} size={12} strokeWidth={2} />
          </button>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

interface ProductImportReviewProps {
  fileName: string;
  rows: ImportRow[];
  notices: string[];
  customFieldColumns: string[];
  excludedColumns: Set<string>;
  onToggleColumn: (column: string) => void;
  onAssign: (rowNumbers: number[], project: ImportProjectChoice) => void;
  onExclude: (rowNumbers: number[], excluded: boolean) => void;
  onUpdateProduct: (product: ImportedProduct) => Promise<void>;
}

export function ProductImportReview({
  fileName,
  rows,
  notices,
  customFieldColumns,
  excludedColumns,
  onToggleColumn,
  onAssign,
  onExclude,
  onUpdateProduct,
}: ProductImportReviewProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [assignTarget, setAssignTarget] = useState<number[] | null>(null);
  const [detailsRowNumber, setDetailsRowNumber] = useState<number | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const assignReturnFocus = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLElement>(null);

  const openDetails = (rowNumber: number, trigger: HTMLElement) => {
    returnFocus.current = trigger;
    setDetailsRowNumber(rowNumber);
  };

  const openAssign = (rowNumbers: number[], trigger: HTMLElement) => {
    assignReturnFocus.current = trigger;
    setAssignTarget(rowNumbers);
  };

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { all: rows.length, ready: 0, "needs-project": 0, error: 0, excluded: 0 };
    rows.forEach((row) => { result[row.status] += 1; });
    return result;
  }, [rows]);

  const visible = useMemo(
    () => (filter === "all" ? rows : rows.filter((row) => row.status === filter)),
    [rows, filter],
  );
  const shown = visible.slice(0, limit);
  const selectedRows = rows.filter((row) => selected.has(row.product.row));
  const selectedNumbers = selectedRows.map((row) => row.product.row);
  const visibleNumbers = visible.map((row) => row.product.row);
  const allVisibleSelected = visibleNumbers.length > 0 && visibleNumbers.every((rowNumber) => selected.has(rowNumber));
  const someVisibleSelected = visibleNumbers.some((rowNumber) => selected.has(rowNumber));
  const detailsRow = detailsRowNumber === null ? null : rows.find((row) => row.product.row === detailsRowNumber) ?? null;
  const unassigned = rows.filter((row) => row.destination.kind === "none" && row.status !== "excluded").map((row) => row.product.row);

  const toggle = (rowNumber: number, checked: boolean) => {
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(rowNumber);
      else next.delete(rowNumber);
      return next;
    });
  };

  const toggleAllVisible = (checked: boolean) => {
    setSelected((current) => {
      const next = new Set(current);
      visibleNumbers.forEach((rowNumber) => (checked ? next.add(rowNumber) : next.delete(rowNumber)));
      return next;
    });
  };

  const changeFilter = (value: string) => {
    setFilter(value as Filter);
    setLimit(PAGE_SIZE);
  };

  return (
    <section ref={panelRef} tabIndex={-1} className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col outline-none")} aria-label="Products in the file">
      <Tabs value={filter} onValueChange={changeFilter} className="gap-0">
        <div className="flex items-end justify-between gap-3 shadow-[inset_0_-1px_0_var(--color-separator)]">
          <TabsList
            variant="line"
            aria-label="Filter products"
            className={cn(PRODUCT_TABS_LIST_CLASS, "min-w-0 flex-1 px-4 shadow-none")}
          >
            {FILTERS.map((item) => (
              <TabsTrigger key={item.value} value={item.value} className={cn(PRODUCT_TABS_TRIGGER_CLASS, "gap-1.5")}>
                <ProductTabLabel>{item.label}</ProductTabLabel>
                <span className={PRODUCT_TAB_COUNT_CLASS}>{counts[item.value]}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          <span
            className={cn(HERO_CHIP_CLASS, "mr-3 mb-2 hidden max-w-[280px] shrink-0 font-medium md:inline-flex")}
            title={fileName}
          >
            <Icon icon={FileSpreadsheetIcon} size={13} strokeWidth={1.8} className="shrink-0 text-icon" />
            <span className="truncate">{fileName}</span>
          </span>
        </div>
      </Tabs>

      {unassigned.length > 0 && (
        <div className="flex flex-col gap-3 border-b border-separator px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <ProductImportIconFrame icon={FolderAddIcon} className="text-foreground" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-body-m leading-5 font-medium text-foreground tabular-nums">
                {unassigned.length === 1 ? "1 product needs a project" : `${unassigned.length} products need a project`}
              </p>
              <p className="text-body-s leading-5 text-muted-foreground text-pretty">
                Assign them all to one project here, or select products in the table to assign different projects.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="invert"
            onClick={(event) => openAssign(unassigned, event.currentTarget)}
            className="h-9 shrink-0 gap-1.5 self-start rounded-md px-3.5 text-body-m sm:self-auto"
          >
            <Icon icon={FolderAddIcon} size={15} strokeWidth={1.9} />
            {unassigned.length === 1 ? "Assign project" : `Assign project to ${unassigned.length}`}
          </Button>
        </div>
      )}

      {(notices.length > 0 || customFieldColumns.length > 0) && (
        <div className="flex flex-col gap-3 border-b border-separator px-4 py-3">
          {notices.map((notice) => (
            <p key={notice} className="flex gap-2 text-body-s leading-5 text-fg-secondary text-pretty">
              <Icon icon={InformationCircleIcon} size={15} strokeWidth={1.9} className="mt-[3px] shrink-0 text-icon" />
              {notice}
            </p>
          ))}
          {customFieldColumns.length > 0 && (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 flex gap-2 text-body-s leading-5 text-fg-secondary text-pretty">
                <Icon icon={InformationCircleIcon} size={15} strokeWidth={1.9} className="mt-[3px] shrink-0 text-icon" />
                These extra columns on Products become custom fields. Clear any you don&apos;t want to import.
              </legend>
              <div className="flex flex-wrap gap-2 pl-[23px]">
                {customFieldColumns.map((column) => (
                  <label
                    key={column}
                    className={cn(HERO_CHIP_CLASS, "cursor-pointer gap-2 hover:bg-surface-hover has-focus-visible:ring-2 has-focus-visible:ring-ring")}
                  >
                    <Checkbox checked={!excludedColumns.has(column)} onCheckedChange={() => onToggleColumn(column)} />
                    {column}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </div>
      )}

      {selectedRows.length > 0 && (
        <div
          className="flex min-h-12 flex-wrap items-center gap-2 border-b border-separator px-4 py-2"
          role="region"
          aria-label="Selected products"
        >
          <p className="mr-auto text-body-s leading-4 font-medium text-foreground tabular-nums">
            {plural(selectedRows.length, "product")} selected
          </p>
          <Button
            type="button"
            variant="outline"
            className={PRODUCT_CARD_ACTION_CLASS}
            onClick={(event) => openAssign(selectedNumbers, event.currentTarget)}
          >
            <Icon icon={FolderAddIcon} size={14} strokeWidth={1.9} />
            Assign project
          </Button>
          {selectedRows.some((row) => row.status !== "excluded") ? (
            <Button type="button" variant="outline" className={PRODUCT_CARD_ACTION_CLASS} onClick={() => onExclude(selectedNumbers, true)}>
              <Icon icon={MinusSignCircleIcon} size={14} strokeWidth={1.9} />
              Leave out
            </Button>
          ) : (
            <Button type="button" variant="outline" className={PRODUCT_CARD_ACTION_CLASS} onClick={() => onExclude(selectedNumbers, false)}>
              <Icon icon={PlusSignSquareIcon} size={14} strokeWidth={1.9} />
              Include again
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            className="h-[30px] gap-1.5 rounded-[7px] px-2.5 text-[12.5px] leading-4 font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            onClick={() => setSelected(new Set())}
          >
            <Icon icon={Cancel01Icon} size={13} strokeWidth={2} />
            Clear selection
          </Button>
        </div>
      )}

      {visible.length === 0 ? (
        <ProductCardEmptyState
          icon={InformationCircleIcon}
          title={EMPTY_FILTER_TEXT[filter].title}
          description={EMPTY_FILTER_TEXT[filter].description}
        />
      ) : (
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[960px] table-fixed">
            <TableHeader className={cn(PRODUCT_TABLE_HEADER_CLASS, "border-t-0")}>
              <TableRow className={PRODUCT_TABLE_HEAD_ROW_CLASS}>
                <TableHead className={cn(PRODUCT_TABLE_HEAD_CLASS, "w-11")}>
                  <Checkbox
                    aria-label="Select all products in this list"
                    checked={allVisibleSelected ? true : someVisibleSelected ? "indeterminate" : false}
                    onCheckedChange={(checked) => toggleAllVisible(checked === true)}
                  />
                </TableHead>
                <TableHead className={cn(PRODUCT_TABLE_HEAD_CLASS, "w-44")}>Product Plan Number</TableHead>
                <TableHead className={PRODUCT_TABLE_HEAD_CLASS}>Product Name</TableHead>
                <TableHead className={cn(PRODUCT_TABLE_HEAD_CLASS, "w-[24%]")}>Project</TableHead>
                <TableHead className={cn(PRODUCT_TABLE_HEAD_CLASS, "w-48")}>Contents</TableHead>
                <TableHead className={cn(PRODUCT_TABLE_HEAD_CLASS, "w-36")}>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((row) => {
                const rowNumber = row.product.row;
                const isSelected = selected.has(rowNumber);
                return (
                  <TableRow
                    key={rowNumber}
                    data-state={isSelected ? "selected" : undefined}
                    onClick={(event) =>
                      openDetails(rowNumber, event.currentTarget.querySelector<HTMLElement>("[data-row-trigger]") ?? event.currentTarget)
                    }
                    className={cn(PRODUCT_TABLE_ROW_CLASS, "cursor-pointer last:border-b-0 data-[state=selected]:bg-surface-hover")}
                  >
                    <TableCell className={PRODUCT_TABLE_CELL_CLASS} onClick={(event) => event.stopPropagation()}>
                      <Checkbox
                        aria-label={`Select ${row.product.product_plan_number || `row ${rowNumber}`}`}
                        checked={isSelected}
                        onCheckedChange={(checked) => toggle(rowNumber, checked === true)}
                      />
                    </TableCell>
                    <TableCell className={PRODUCT_TABLE_CELL_CLASS}>
                      <span
                        className="block truncate font-ui text-label leading-4 text-muted-foreground tabular-nums"
                        title={row.product.product_plan_number}
                      >
                        {row.product.product_plan_number || "—"}
                      </span>
                    </TableCell>
                    <TableCell className={PRODUCT_TABLE_CELL_CLASS}>
                      <button
                        type="button"
                        data-row-trigger
                        onClick={(event) => {
                          event.stopPropagation();
                          openDetails(rowNumber, event.currentTarget);
                        }}
                        className={cn(
                          "block max-w-full cursor-pointer truncate rounded-sm text-left text-body-s leading-4 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          row.product.product_name ? "text-foreground" : "text-faint-foreground",
                        )}
                        title={row.product.product_name}
                      >
                        {row.product.product_name || "No product name"}
                      </button>
                    </TableCell>
                    <TableCell className={PRODUCT_TABLE_CELL_CLASS}>
                      {row.destination.kind === "none" && row.status !== "excluded" ? (
                        <div className="flex min-w-0 items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            className={cn(PRODUCT_CARD_ACTION_CLASS, "shrink-0")}
                            onClick={(event) => {
                              event.stopPropagation();
                              openAssign([rowNumber], event.currentTarget);
                            }}
                          >
                            <Icon icon={FolderAddIcon} size={14} strokeWidth={1.9} />
                            Assign project
                          </Button>
                          {row.product.project && (
                            <span className="min-w-0 truncate text-label text-faint-foreground" title={`File says "${row.product.project}"`}>
                              {row.product.project}
                            </span>
                          )}
                        </div>
                      ) : (
                        <ProductImportDestination row={row} />
                      )}
                    </TableCell>
                    <TableCell className={PRODUCT_TABLE_CELL_CLASS}>
                      <ProductImportContents row={row} />
                    </TableCell>
                    <TableCell className={PRODUCT_TABLE_CELL_CLASS}>
                      <ProductImportStatusCell row={row} onOpenDetails={(trigger) => openDetails(rowNumber, trigger)} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {visible.length > shown.length && (
        <div className="flex items-center justify-between gap-3 border-t border-separator px-4 py-2.5">
          <p className="text-label text-muted-foreground tabular-nums">
            Showing {shown.length} of {visible.length}
          </p>
          <Button
            type="button"
            variant="outline"
            className={PRODUCT_CARD_ACTION_CLASS}
            onClick={() => setLimit((value) => value + PAGE_SIZE)}
          >
            Show {Math.min(PAGE_SIZE, visible.length - shown.length)} more
          </Button>
        </div>
      )}

      <ProductImportAssignDialog
        open={assignTarget !== null}
        count={assignTarget?.length ?? 0}
        onOpenChange={(open) => !open && setAssignTarget(null)}
        onAssign={(project) => {
          if (!assignTarget) return;
          onAssign(assignTarget, project);
          setSelected(new Set());
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = assignReturnFocus.current;
          (target?.isConnected ? target : panelRef.current)?.focus();
        }}
      />
      <ProductImportDetailsSheet
        row={detailsRow}
        excludedColumns={excludedColumns}
        onOpenChange={(open) => !open && setDetailsRowNumber(null)}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = returnFocus.current;
          (target?.isConnected ? target : panelRef.current)?.focus();
        }}
        onSave={onUpdateProduct}
        onAssignProject={(trigger) => detailsRow && openAssign([detailsRow.product.row], trigger)}
      />
    </section>
  );
}
