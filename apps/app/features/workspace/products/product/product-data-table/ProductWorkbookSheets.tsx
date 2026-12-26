"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@uprevit/ui/lib/utils";
import type {
  ProductDataTableSchema,
  ProductSpecificationDataTableProps,
  WorkbookSheet,
} from "@/types/product-data-table";
import {
  findBaseSheet,
  keepSheetIds,
  parseProductSpecDataFromDatabase,
  sparseProductSpecDataForDatabase,
} from "@/utils/product/product-spec";
import { createSyntheticDiff, type DiffItem } from "@/utils/deepDiff";
import { RedlineTag } from "@/components/common/RedlineTag";
import { RedlineValue } from "@/components/common/RedlineValue";
import { REDLINE_TINT_CLASS } from "@/utils/redlineStyles";
import { WorkbookSheetGrid } from "./ProductSpecificationDataTable";
import { Button } from "@uprevit/ui/components/ui/button";
import { Input } from "@uprevit/ui/components/ui/input";
import { Label } from "@uprevit/ui/components/ui/label";
import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Add01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Delete02Icon,
  MoreHorizontalIcon,
} from "@hugeicons/core-free-icons";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@uprevit/ui/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import { formatWorkbookValue } from "@/utils/product/workbook-cell-utils";
import { toast } from "sonner";
import {
  DndContext,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToHorizontalAxis } from "@dnd-kit/modifiers";
import { CSS } from "@dnd-kit/utilities";
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
} from "@uprevit/ui/components/ui/context-menu";

const emptySheet = (): ProductDataTableSchema => ({
  headers: {},
  columnTypes: {},
  cells: {},
});

const EMPTY_SHEET = emptySheet();

function initialSheets(
  data: ProductSpecificationDataTableProps["initialData"],
): WorkbookSheet[] {
  return (
    data?.sheets ?? [
      {
        id: "sheet-1",
        name: "Sheet1",
        data: data
          ? sparseProductSpecDataForDatabase(
              data.headerData,
              data.columnTypeData,
              data.cellData,
              data.cellFormats,
              data.columnOrder,
              data.columnSizing,
              data,
            )
          : emptySheet(),
      },
    ]
  );
}

export function ProductWorkbookSheets(
  props: ProductSpecificationDataTableProps & {
    onRegisterExport?: (fn: (() => void) | null) => void;
    exportFilename?: string;
    exportSheetName?: string;
    canPairOnlySheets?: boolean;
  },
) {
  const [source, setSource] = useState(props.sourceRevision);
  const [revision, setRevision] = useState(0);
  if (source !== props.sourceRevision) {
    setSource(props.sourceRevision);
    setRevision((value) => value + 1);
  }
  return (
    <WorkbookSheets key={`${props.resetKey ?? 0}-${revision}`} {...props} />
  );
}

function WorkbookSheets(
  props: ProductSpecificationDataTableProps & {
    onRegisterExport?: (fn: (() => void) | null) => void;
    exportFilename?: string;
    exportSheetName?: string;
    canPairOnlySheets?: boolean;
  },
) {
  const {
    onRegisterExport,
    exportFilename,
    exportSheetName,
    canPairOnlySheets = false,
  } = props;
  const [sheets, setSheets] = useState(() => initialSheets(props.initialData));
  const sheetsRef = useRef(sheets);
  const handleInstantWorkbookExport = useCallback(async () => {
    try {
      const { exportWorkbookSheets } = await import("@/lib/import-export");
      exportWorkbookSheets(
        sheetsRef.current,
        exportFilename || "workbook.xlsx",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Export failed");
    }
  }, [exportFilename]);

  useEffect(() => {
    if (!onRegisterExport) return;
    onRegisterExport(() => {
      void handleInstantWorkbookExport();
    });
    return () => {
      onRegisterExport(null);
    };
  }, [handleInstantWorkbookExport, onRegisterExport]);
  const getWorkbookRevision = useCallback(
    () => JSON.stringify(sheetsRef.current),
    [],
  );
  const [active, setActive] = useState(sheets[0].id);
  const sheetRailRef = useRef<HTMLDivElement>(null);
  const sheetScrollRef = useRef<HTMLDivElement>(null);
  const sheetContentsRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState({
    overflow: false,
    left: false,
    right: false,
  });
  const updateSheetScroll = useCallback(() => {
    const rail = sheetRailRef.current;
    const viewport = sheetScrollRef.current;
    const contents = sheetContentsRef.current;
    if (!rail || !viewport || !contents) return;
    const next = {
      overflow: contents.scrollWidth > rail.clientWidth + 1,
      left: viewport.scrollLeft > 1,
      right:
        viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - 1,
    };
    setScrollState((previous) =>
      previous.overflow === next.overflow &&
      previous.left === next.left &&
      previous.right === next.right
        ? previous
        : next,
    );
  }, []);
  useEffect(() => {
    const observer = new ResizeObserver(updateSheetScroll);
    if (sheetRailRef.current) observer.observe(sheetRailRef.current);
    if (sheetContentsRef.current) observer.observe(sheetContentsRef.current);
    updateSheetScroll();
    return () => observer.disconnect();
  }, [updateSheetScroll]);
  const scrollSheets = (direction: -1 | 1) => {
    const viewport = sheetScrollRef.current;
    if (viewport)
      viewport.scrollBy({
        left: direction * Math.max(100, viewport.clientWidth * 0.75),
        behavior: "instant",
      });
  };
  const [selectionCounts, setSelectionCounts] = useState<
    Record<string, number>
  >({});
  const [generation, setGeneration] = useState(0);
  const [rename, setRename] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [deleteSheet, setDeleteSheet] = useState<string | null>(null);
  const canEdit =
    !props.isReadOnly && !props.isRedlineView && !props.isSavePending?.();
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    }),
  );
  const clearers = useRef(new Map<string, () => void>());
  const loaded = useRef(!!props.initialData);
  const emit = (next: WorkbookSheet[]) => {
    sheetsRef.current = next;
    props.onDataChange?.(
      next.length === 1 &&
        !props.initialData?.sheets &&
        next[0].id === "sheet-1" &&
        next[0].name === "Sheet1"
        ? next[0].data
        : { ...emptySheet(), sheets: next },
    );
  };
  const reorder = (id: string, targetId: string) => {
    if (!canEdit || id === targetId) return;
    const current = sheetsRef.current;
    const from = current.findIndex((sheet) => sheet.id === id);
    const to = current.findIndex((sheet) => sheet.id === targetId);
    if (from < 0 || to < 0) return;
    const next = arrayMove(current, from, to);
    emit(next);
    setSheets(next);
  };
  const openRename = (sheet: WorkbookSheet) => {
    if (!canEdit) return;
    setRename(sheet.id);
    setName(sheet.name);
  };
  useEffect(() => {
    if (loaded.current || !props.initialData) return;
    const next = initialSheets(props.initialData);
    sheetsRef.current = next;
    setSheets(next);
    setActive(next[0].id);
    setGeneration((value) => value + 1);
    loaded.current = true;
  }, [props.initialData]);
  const onSaveSuccess = props.onSaveSuccess;
  useEffect(() => {
    onSaveSuccess?.(() => clearers.current.forEach((clear) => clear()));
  }, [onSaveSuccess]);
  const { redlineBaseData } = props;
  const baseSheets = useMemo<WorkbookSheet[]>(
    () =>
      redlineBaseData
        ? (redlineBaseData.sheets ?? [
            {
              id: "sheet-1",
              name: "Sheet1",
              data: {
                headers: redlineBaseData.headerData,
                columnTypes: Object.fromEntries(
                  Object.entries(redlineBaseData.columnTypeData).filter(
                    ([, value]) => value !== "blank",
                  ),
                ) as ProductDataTableSchema["columnTypes"],
                cells: redlineBaseData.cellData,
                cellFormats: redlineBaseData.cellFormats,
                rowOrder: redlineBaseData.rowOrder,
                columnOrder: redlineBaseData.columnOrder,
              },
            },
          ])
        : [],
    [redlineBaseData],
  );
  const displaySheets = props.isRedlineView
    ? [
        ...sheets,
        ...baseSheets
          .filter((base) => !findBaseSheet(sheets, baseSheets, base.id, canPairOnlySheets))
          .map((base) => ({
            ...base,
            data: { ...emptySheet(), columnWidths: base.data.columnWidths },
          })),
      ]
    : sheets;
  const getSheetNameDiff = (sheet: WorkbookSheet): DiffItem | null => {
    if (!props.isRedlineView || !redlineBaseData) return null;
    if (!sheets.some((current) => current.id === sheet.id)) {
      return createSyntheticDiff("name", "removed", sheet.name);
    }
    const base = findBaseSheet(baseSheets, sheets, sheet.id, canPairOnlySheets);
    if (!base) return createSyntheticDiff("name", "added", sheet.name);
    return base.name === sheet.name
      ? null
      : {
          path: "name",
          status: "modified",
          old_value: base.name,
          new_value: sheet.name,
        };
  };
  const candidate = name.trim();
  const error = !candidate
    ? "Enter a sheet name."
    : candidate.length > 31
      ? "Use 31 characters or fewer."
      : /[\\/?:*\[\]]/.test(candidate) ||
          candidate.startsWith("'") ||
          candidate.endsWith("'")
        ? "Avoid \\ / ? : * [ ] and leading or trailing apostrophes."
        : sheets.some(
              (sheet) =>
                sheet.id !== rename &&
                sheet.name.toLowerCase() === name.trim().toLowerCase(),
            )
          ? "A sheet with this name already exists."
          : null;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {displaySheets.map((sheet) => (
        <div
          key={`${generation}-${sheet.id}`}
          className={
            sheet.id === active ? "flex min-h-0 flex-1 flex-col" : "hidden"
          }
        >
          <StableWorkbookSheetGrid
            {...props}
            isReadOnly={props.isReadOnly || props.isRedlineView}
            hasOtherSheets={sheets.length > 1}
            getWorkbookRevision={getWorkbookRevision}
            sheetData={sheet.data}
            onSelectionCountChange={(count) =>
              setSelectionCounts((current) =>
                current[sheet.id] === count
                  ? current
                  : { ...current, [sheet.id]: count },
              )
            }
            redlineBaseSheet={
              redlineBaseData &&
              (findBaseSheet(baseSheets, sheets, sheet.id, canPairOnlySheets)?.data ??
                EMPTY_SHEET)
            }
            onSaveSuccess={(clear) => clearers.current.set(sheet.id, clear)}
            onDataChange={(data) => {
              const cellFormats = Object.fromEntries(
                Object.entries(data.cellFormats ?? {}).map(([key, format]) => {
                  const raw = data.cells[key] ?? "";
                  return [
                    key,
                    format.dateFormat
                      ? {
                          ...format,
                          dateRaw: raw,
                          dateDisplay: formatWorkbookValue(raw, format),
                        }
                      : format,
                  ];
                }),
              );
              emit(
                sheetsRef.current.map((item) =>
                  item.id === sheet.id
                    ? {
                        ...item,
                        data: {
                          ...data,
                          cellFormats: Object.keys(cellFormats).length
                            ? cellFormats
                            : undefined,
                          sheetLayout: item.data.sheetLayout,
                          headerRows: item.data.headerRows,
                        },
                      }
                    : item,
                ),
              );
            }}
            onWorkbookImport={(data) => {
              const current = sheetsRef.current;
              const imported = data.sheets ?? [{ id: "", name: "Sheet1", data }];
              const isSingleSheet = current.length === 1 && imported.length === 1;
              const next = imported.map((item) => {
                const match = isSingleSheet
                  ? current[0]
                  : current.find((sheet) => sheet.name === item.name);
                if (!match) return { ...item, id: crypto.randomUUID() };
                // Saved-version exports name a lone Sheet1 after the page
                const isRenamedByExport =
                  data.hasExportedName &&
                  isSingleSheet &&
                  match.name === "Sheet1" &&
                  item.name === exportSheetName;
                return {
                  id: match.id,
                  name: isRenamedByExport ? match.name : item.name,
                  data: keepSheetIds(item.data, match.data),
                };
              });
              emit(next);
              setSheets(next);
              setActive(next[0].id);
              setGeneration((value) => value + 1);
            }}
          />
        </div>
      ))}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToHorizontalAxis]}
        onDragEnd={({ active, over }) => {
          if (over) reorder(String(active.id), String(over.id));
        }}
      >
        <div className="flex h-10 shrink-0 items-center gap-2 border-t border-separator bg-muted px-2 dark:bg-surface-2">
          <div
            ref={sheetRailRef}
            className="flex min-w-0 flex-1 items-center gap-1.5"
          >
            {scrollState.overflow && (
              <Button
                size="icon-xs"
                variant="outline"
                className="size-6 shrink-0 rounded-sm border-border bg-card text-muted-foreground shadow-none hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-3"
                aria-label="Scroll sheets left"
                disabled={!scrollState.left}
                onClick={() => scrollSheets(-1)}
              >
                <Icon icon={ArrowLeft01Icon} size={13} strokeWidth={2} />
              </Button>
            )}
            <div
              ref={sheetScrollRef}
              onScroll={updateSheetScroll}
              className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="group"
              aria-label="Workbook sheets"
            >
              <div
                ref={sheetContentsRef}
                className="flex w-max items-center gap-1.5"
              >
                <SortableContext
                  items={displaySheets.map((sheet) => sheet.id)}
                  strategy={horizontalListSortingStrategy}
                >
                  {displaySheets.map((sheet, index) => (
                    <WorkbookSheetTab
                      key={sheet.id}
                      sheet={sheet}
                      nameDiff={getSheetNameDiff(sheet)}
                      active={active === sheet.id}
                      disabled={!canEdit}
                      canDelete={sheets.length > 1}
                      canMoveLeft={index > 0}
                      canMoveRight={index < sheets.length - 1}
                      onSelect={() => setActive(sheet.id)}
                      onRename={() => openRename(sheet)}
                      onDelete={() => setDeleteSheet(sheet.id)}
                      onMove={(direction) =>
                        reorder(sheet.id, sheets[index + direction].id)
                      }
                    />
                  ))}
                </SortableContext>
                {!props.isReadOnly && !props.isRedlineView && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon-xs"
                        variant="outline"
                        className="size-6 shrink-0 rounded-sm border-border bg-card text-muted-foreground shadow-none hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-3 dark:hover:bg-surface-4"
                        aria-label="Add sheet"
                        disabled={props.isSavePending?.()}
                        onClick={() => {
                          let index = sheets.length + 1;
                          while (
                            sheets.some(
                              (sheet) =>
                                sheet.name.toLowerCase() === `sheet${index}`,
                            )
                          )
                            index++;
                          const sheet = {
                            id: crypto.randomUUID(),
                            name: `Sheet${index}`,
                            data: emptySheet(),
                          };
                          const next = [...sheetsRef.current, sheet];
                          emit(next);
                          setSheets(next);
                          setActive(sheet.id);
                        }}
                      >
                        <Icon icon={Add01Icon} size={12} strokeWidth={2.2} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">Add a new sheet</TooltipContent>
                  </Tooltip>
                )}
              </div>
            </div>
            {scrollState.overflow && (
              <Button
                size="icon-xs"
                variant="outline"
                className="size-6 shrink-0 rounded-sm border-border bg-card text-muted-foreground shadow-none hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-3"
                aria-label="Scroll sheets right"
                disabled={!scrollState.right}
                onClick={() => scrollSheets(1)}
              >
                <Icon icon={ArrowRight01Icon} size={13} strokeWidth={2} />
              </Button>
            )}
          </div>
          {selectionCounts[active] > 1 && (
            <span
              role="status"
              className="shrink-0 px-2 font-ui text-[11px] text-muted-foreground tabular-nums"
            >
              {selectionCounts[active]} cells selected
            </span>
          )}
        </div>
      </DndContext>
      <Dialog
        open={!!rename}
        onOpenChange={(open) => {
          if (!open) setRename(null);
        }}
      >
        <AppDialogContent
          title="Rename sheet"
          description="Choose a unique sheet name."
          size="sm"
          primaryAction={{
            label: "Save name",
            type: "submit",
            form: "workbook-sheet-rename",
            disabled: !!error || !canEdit,
          }}
          secondaryAction={{ label: "Cancel", onClick: () => setRename(null) }}
        >
          <form
            id="workbook-sheet-rename"
            className="space-y-2 p-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (!canEdit || error) return;
              const next = sheetsRef.current.map((sheet) =>
                sheet.id === rename ? { ...sheet, name: candidate } : sheet,
              );
              emit(next);
              setSheets(next);
              setRename(null);
            }}
          >
            <Label htmlFor="workbook-sheet-name" className="text-label">
              Sheet name
            </Label>
            <Input
              id="workbook-sheet-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={!!error}
              aria-describedby="workbook-sheet-error"
            />
            <p
              id="workbook-sheet-error"
              className={
                error
                  ? "text-label text-destructive"
                  : "text-label text-muted-foreground"
              }
              role="status"
            >
              {error ?? "Use a unique name of up to 31 characters."}
            </p>
          </form>
        </AppDialogContent>
      </Dialog>
      <Dialog
        open={!!deleteSheet}
        onOpenChange={(open) => {
          if (!open) setDeleteSheet(null);
        }}
      >
        <AppDialogContent
          title="Delete sheet?"
          variant="confirm-destructive"
          size="sm"
          confirmContent={{
            heading: `Delete “${sheets.find((sheet) => sheet.id === deleteSheet)?.name ?? ""}”?`,
            message:
              "This sheet and all of its contents will be removed. Save the workbook to keep this change.",
            icon: Delete02Icon,
          }}
          secondaryAction={{
            label: "Cancel",
            onClick: () => setDeleteSheet(null),
          }}
          primaryAction={{
            label: "Delete sheet",
            variant: "destructive",
            disabled: !canEdit || sheets.length <= 1,
            onClick: () => {
              if (!canEdit || sheetsRef.current.length <= 1) return;
              const index = sheetsRef.current.findIndex(
                (sheet) => sheet.id === deleteSheet,
              );
              if (index < 0) return;
              const next = sheetsRef.current.filter(
                (sheet) => sheet.id !== deleteSheet,
              );
              clearers.current.delete(deleteSheet!);
              if (active === deleteSheet)
                setActive(next[Math.min(index, next.length - 1)].id);
              emit(next);
              setSheets(next);
              setDeleteSheet(null);
            },
          }}
        />
      </Dialog>
    </div>
  );
}

function StableWorkbookSheetGrid({
  sheetData,
  redlineBaseSheet,
  ...props
}: Omit<
  Parameters<typeof WorkbookSheetGrid>[0],
  "initialData" | "redlineBaseData"
> & {
  sheetData: ProductDataTableSchema;
  redlineBaseSheet?: ProductDataTableSchema;
}) {
  const initialData = useMemo(
    () => parseProductSpecDataFromDatabase(sheetData),
    [sheetData],
  );
  const redlineBaseData = useMemo(
    () => redlineBaseSheet && parseProductSpecDataFromDatabase(redlineBaseSheet),
    [redlineBaseSheet],
  );
  return (
    <WorkbookSheetGrid
      {...props}
      initialData={initialData}
      redlineBaseData={redlineBaseData}
    />
  );
}

function WorkbookSheetTab({
  sheet,
  nameDiff,
  active,
  disabled,
  canDelete,
  canMoveLeft,
  canMoveRight,
  onSelect,
  onRename,
  onDelete,
  onMove,
}: {
  sheet: WorkbookSheet;
  nameDiff: DiffItem | null;
  active: boolean;
  disabled: boolean;
  canDelete: boolean;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  onSelect: () => void;
  onRename: () => void;
  onDelete: () => void;
  onMove: (direction: -1 | 1) => void;
}) {
  const { listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: sheet.id, disabled });
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild disabled={disabled}>
        <div
          ref={setNodeRef}
          data-redline={nameDiff?.status}
          style={{
            transform: CSS.Transform.toString(transform),
            transition,
            opacity: isDragging ? 0.5 : undefined,
          }}
          className={cn(
            "group/tab inline-flex h-7 items-center rounded-sm border border-transparent transition-colors",
            active
              ? "border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] dark:border-edge-2 dark:bg-surface-3 dark:shadow-[0_1px_2px_rgb(0_0_0/0.35)]"
              : "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
            nameDiff && "relative h-8 overflow-hidden border-separator pt-2.5",
            REDLINE_TINT_CLASS,
          )}
        >
          <RedlineTag status={nameDiff?.status} />
          <button
            type="button"
            className={cn(
              "inline-flex h-full items-center gap-1.5 px-[11px] text-label leading-4 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
              active ? "font-medium" : "font-normal",
              active && !disabled && "pr-1.5",
            )}
            {...listeners}
            aria-pressed={active}
            onClick={onSelect}
            onDoubleClick={onRename}
            onKeyDown={(event) => {
              if (event.key === "F2" && !disabled) {
                event.preventDefault();
                onRename();
              }
            }}
          >
            <span>
              <RedlineValue value={sheet.name} diff={nameDiff} />
            </span>
          </button>
          {active && !disabled && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`${sheet.name} sheet options`}
                  className="mr-1 flex size-5 items-center justify-center rounded-[4px] text-foreground/45 transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Icon icon={MoreHorizontalIcon} size={12} strokeWidth={2} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="top" className="min-w-[180px]">
                <DropdownMenuItem onSelect={onRename}>
                  Rename sheet
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={!canMoveLeft}
                  onSelect={() => onMove(-1)}
                >
                  Move left
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={!canMoveRight}
                  onSelect={() => onMove(1)}
                >
                  Move right
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  disabled={!canDelete}
                  onSelect={onDelete}
                >
                  Delete sheet
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="min-w-[180px]">
        <ContextMenuItem onSelect={onRename}>Rename sheet</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem
          disabled={!canMoveLeft}
          onSelect={() => onMove(-1)}
        >
          Move left
        </ContextMenuItem>
        <ContextMenuItem
          disabled={!canMoveRight}
          onSelect={() => onMove(1)}
        >
          Move right
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem
          variant="destructive"
          disabled={!canDelete}
          onSelect={onDelete}
        >
          Delete sheet
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
