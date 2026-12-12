"use client";

import { Button } from "@uprevit/ui/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import {
  ProductSpecificationDataTableProps,
  type CellFormat,
  type WorkbookConditionalRule,
  type ColumnFilter,
  type DataType,
} from "@/types/product-data-table";
import { sparseProductSpecDataForDatabase } from "@/utils/product/product-spec";
import {
  formatWorkbookValue,
  createWorkbookFormatResolver,
  MAX_DECIMAL_PLACES,
  parseWorkbookClipboard,
  workbookDecimalPlaces,
  createWorkbookFill,
  workbookNumber,
  placeRemovedAtBasePosition,
} from "@/utils/product/workbook-cell-utils";
import { WorkbookConditionalFormatDialog } from "./WorkbookConditionalFormatDialog";
import { WorkbookHeaderMenu } from "./WorkbookHeaderMenu";
import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { Input } from "@uprevit/ui/components/ui/input";
import { Label } from "@uprevit/ui/components/ui/label";
import { WorkbookTextFormatToolbar } from "./WorkbookTextFormatToolbar";
import {
  getRedlineHighlightInsetShadow,
  redlineHighlightBorder,
  redlineHighlightRing,
  redlineOldValueCompact,
  redlineNewValueCompact,
} from "@/utils/redlineStyles";
import {
  getWorkbookFillPalette,
  getWorkbookSelectionFillState,
  getWorkbookSelectionKeys,
  getWorkbookSelectionTextState,
  getWorkbookTextPalette,
  getWorkbookTheme,
  isDefaultWorkbookTextColor,
  NO_FILL_COLOR,
  resolveWorkbookFillColor,
  resolveWorkbookTextColor,
  type WorkbookTheme,
} from "@/utils/product/workbook-cell-colors";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToHorizontalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  type Column,
  type ColumnDef,
  type ColumnSizingState,
  type FilterFn,
  type Header,
  type Row,
  type Table,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTheme } from "next-themes";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  Cancel01Icon,
  DragDropVerticalIcon,
  File01Icon,
  PaintBucketIcon,
  Redo02Icon,
  Search02Icon,
  SearchReplaceIcon,
  TextSquareIcon,
  Undo02Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { toast } from "sonner";
import { applyFilter, detectColumnDataType } from "./column-filter-utils";
import { ColumnFilterPopover } from "./ColumnFilterPopover";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { ConfirmFileImportAlertDialog } from "./ConfirmFileImportAlertDialog";
import { FindReplaceDialog } from "./FindReplaceDialog";
import { WorkbookColorPopover } from "./WorkbookColorPopover";

// History entry types (delta-based)
type CellEditEntry = {
  type: "cell";
  changes: Array<{
    key: string;
    prev: string | undefined;
    next: string | undefined;
  }>;
};

type HeaderEditEntry = {
  type: "header";
  colIndex: number;
  prev: string;
  next: string;
};

type ColumnTypeEntry = {
  type: "columnType";
  colIndex: number;
  prev: DataType | undefined;
  next: DataType | undefined;
};

type ColumnSizingEntry = {
  type: "columnSizing";
  prev: ColumnSizingState;
  next: ColumnSizingState;
};

type ColumnOrderEntry = {
  type: "columnOrder";
  prev: string[];
  next: string[];
};

type CellFormatEntry = {
  type: "cellFormat";
  changes: Array<{
    key: string;
    prev: CellFormat | undefined;
    next: CellFormat | undefined;
  }>;
};

type FindReplaceEntry = {
  type: "findReplace";
  changes: Array<{
    key: string;
    prev: string | undefined;
    next: string | undefined;
  }>;
  replaceAll: boolean;
};

type StructureState = {
  cellData: Record<string, string>;
  cellFormats: Record<string, CellFormat>;
  headerData: Record<number, string>;
  columnTypeData: Record<number, DataType>;
  columnSizing: ColumnSizingState;
  columnOrder: string[];
  rowOrder: number[];
  rowHeights: Record<number, number>;
  conditionalRules: WorkbookConditionalRule[];
  selectedCells: string[];
  activeCell: { row: number; col: number } | null;
  columnFilters: Record<number, ColumnFilter>;
  sorting: SortingState;
};

type HistoryEntry =
  | { type: "structure"; prev: StructureState; next: StructureState }
  | {
      type: "rowHeights";
      prev: Record<number, number>;
      next: Record<number, number>;
    }
  | {
      type: "conditionalRules";
      prev: WorkbookConditionalRule[];
      next: WorkbookConditionalRule[];
    }
  | CellEditEntry
  | HeaderEditEntry
  | ColumnTypeEntry
  | ColumnSizingEntry
  | ColumnOrderEntry
  | CellFormatEntry
  | FindReplaceEntry;

type HistoryState = {
  past: HistoryEntry[];
  future: HistoryEntry[];
  maxDepth: number;
  lastCommitTime: number;
};

const COLUMN_COUNT = 150;
const ROW_COUNT = 5000;
const COL_WIDTH = 150;
const HEADER_ROW_HEIGHT = 34;
const SUBHEADER_ROW_HEIGHT = 26;
const TOTAL_HEADER_HEIGHT = HEADER_ROW_HEIGHT + SUBHEADER_ROW_HEIGHT;
const ROW_HEIGHT = 38;
const ROW_NUMBER_WIDTH = 48;
const MIN_COL_WIDTH = 50;
const MAX_COL_WIDTH = 500;

// Row data type for the table
type RowData = { rowIndex: number };

type RedlineDiff<T extends string> = {
  status: "added" | "removed" | "modified";
  oldValue: T;
  newValue: T;
};

// Table meta interface for type-safe access to custom table metadata
interface TableMeta {
  headerData: Record<number, string>;
  setHeaderData: React.Dispatch<React.SetStateAction<Record<number, string>>>;
  cellData: Record<string, string>;
  isRedlineView?: boolean;
  redlineMode?: "inline" | "highlight";
  headerDiffs: Record<number, RedlineDiff<string>>;
  columnFilters: Record<number, ColumnFilter>;
  setColumnFilters: React.Dispatch<
    React.SetStateAction<Record<number, ColumnFilter>>
  >;
  isReadOnly?: boolean;
  workbookTheme: WorkbookTheme;
  onColumnInsert: (column: number, after: boolean) => void;
  onColumnDelete: (column: number) => void;
}

function DiffValueDisplay<T extends string>({
  diff,
  formatValue,
}: {
  diff: RedlineDiff<T>;
  formatValue: (value: T) => string;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      {diff.status !== "added" && (
        <span className={cn("truncate", redlineOldValueCompact)}>
          {formatValue(diff.oldValue)}
        </span>
      )}
      {diff.status !== "removed" && (
        <span className={cn("truncate font-semibold", redlineNewValueCompact)}>
          {formatValue(diff.newValue)}
        </span>
      )}
    </div>
  );
}

const EditableHeaderContent = ({
  column,
  table,
}: {
  column: Column<RowData, unknown>;
  table: Table<RowData>;
}) => {
  const colIndex = parseInt(column.id.split("-")[1]);
  const meta = table.options.meta as TableMeta;
  const [isFocused, setIsFocused] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const dataType = useMemo(
    () => detectColumnDataType(meta.cellData, colIndex, ROW_COUNT),
    [meta.cellData, colIndex],
  );
  const diff = meta.isRedlineView ? meta.headerDiffs[colIndex] : undefined;
  const showInlineDiff =
    meta.isRedlineView &&
    meta.redlineMode === "inline" &&
    diff &&
    !(isFocused && !meta.isReadOnly);
  const showHighlightDiff =
    meta.isRedlineView && meta.redlineMode === "highlight" && diff;

  const visibleColNumber =
    table.getVisibleLeafColumns().findIndex((item) => item.id === column.id) +
    1;
  const headerName = meta.headerData[colIndex] ?? "";
  const sortState = column.getIsSorted();

  const headerInput = (
    <div className="relative flex-1 min-w-0 h-full">
      <input
        className={cn(
          "h-full w-full bg-transparent outline-none text-label font-medium text-muted-foreground transition-colors focus:text-foreground placeholder:text-faint-foreground",
          showHighlightDiff && redlineHighlightRing,
          showInlineDiff && "caret-transparent",
        )}
        style={{
          boxShadow: showHighlightDiff
            ? getRedlineHighlightInsetShadow(meta.workbookTheme)
            : undefined,
          color: showInlineDiff ? "transparent" : undefined,
          caretColor: showInlineDiff ? "transparent" : undefined,
        }}
        value={headerName}
        readOnly={meta.isReadOnly}
        onChange={(e) => {
          if (meta.isReadOnly) return;
          meta.setHeaderData((d) => ({ ...d, [colIndex]: e.target.value }));
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={`Column ${visibleColNumber}`}
        aria-label={`Column ${visibleColNumber} name`}
      />
      {showInlineDiff && diff && (
        <div className="absolute inset-0 pointer-events-none px-1 py-0.5 flex flex-col justify-center text-[10px] leading-tight">
          <DiffValueDisplay diff={diff} formatValue={(value) => value || "—"} />
        </div>
      )}
    </div>
  );

  return (
    <>
      {showHighlightDiff && diff ? (
        <Tooltip>
          <TooltipTrigger asChild>{headerInput}</TooltipTrigger>
          <TooltipContent side="top" className="text-xs">
            <DiffValueDisplay
              diff={diff}
              formatValue={(value) => value || "—"}
            />
          </TooltipContent>
        </Tooltip>
      ) : (
        headerInput
      )}
      <div className="flex shrink-0 items-center gap-0.5">
        {sortState && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-2xs"
                aria-label={
                  sortState === "asc"
                    ? "Sorted ascending, click to sort descending"
                    : "Sorted descending, click to clear sort"
                }
                onClick={() =>
                  column.toggleSorting(sortState === "asc")
                }
                className="size-5 rounded-[4px] bg-foreground/[0.08] text-foreground hover:bg-foreground/[0.12]"
              >
                <Icon
                  icon={sortState === "desc" ? ArrowDown01Icon : ArrowUp01Icon}
                  size={11}
                  strokeWidth={2.2}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              {sortState === "asc" ? "Sorted A → Z" : "Sorted Z → A"}
            </TooltipContent>
          </Tooltip>
        )}
        <ColumnFilterPopover
          columnName={headerName || `Column ${visibleColNumber}`}
          dataType={dataType}
          filter={meta.columnFilters[colIndex]}
          open={filterOpen}
          onOpenChange={setFilterOpen}
          onApply={(filter) =>
            meta.setColumnFilters((f) => ({ ...f, [colIndex]: filter }))
          }
          onClear={() =>
            meta.setColumnFilters((f) => {
              const updated = { ...f };
              delete updated[colIndex];
              return updated;
            })
          }
        />
        <WorkbookHeaderMenu
          label={`Column ${visibleColNumber} options`}
          axis="column"
          isReadOnly={meta.isReadOnly}
          sortDirection={sortState}
          onSort={(direction) => {
            if (direction === null) column.clearSorting();
            else column.toggleSorting(direction === "desc");
          }}
          hasFilter={!!meta.columnFilters[colIndex]}
          onOpenFilter={() => setFilterOpen(true)}
          onClearFilter={() =>
            meta.setColumnFilters((f) => {
              const updated = { ...f };
              delete updated[colIndex];
              return updated;
            })
          }
          onInsert={(after) => meta.onColumnInsert(colIndex, after)}
          onDelete={() => meta.onColumnDelete(colIndex)}
        />
      </div>
    </>
  );
};

const DraggableHeader = ({
  header,
  virtualCol,
  colIndex,
  showChangeIndicator = false,
  isReadOnly = false,
}: {
  header: Header<RowData, unknown>;
  virtualCol: { start: number; size: number };
  colIndex: number;
  showChangeIndicator?: boolean;
  isReadOnly?: boolean;
}) => {
  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: header.column.id,
    disabled: isReadOnly,
  });

  const style: React.CSSProperties = {
    position: "absolute",
    left: virtualCol.start,
    width: virtualCol.size,
    height: HEADER_ROW_HEIGHT,
    opacity: isDragging ? 0.92 : 1,
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 20 : 0,
  };

  return (
    <div
      ref={setNodeRef}
      role="columnheader"
      aria-colindex={colIndex}
      className={cn(
        "border-r border-b border-separator flex items-center gap-1 pl-2 pr-1.5 text-label font-medium text-muted-foreground bg-muted dark:bg-surface-1 hover:bg-surface-hover dark:hover:bg-surface-2 transition-colors group select-none relative",
        isDragging &&
          "border border-dashed border-foreground bg-foreground/[0.04] shadow-[0_8px_20px_rgb(0_0_0/0.08)]",
      )}
      style={style}
    >
      {showChangeIndicator && (
        <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-warning" />
      )}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            aria-label="Drag to reorder column"
            variant="ghost"
            size="icon-2xs"
            disabled={isReadOnly}
            className={cn(
              "size-5 shrink-0 rounded-[4px] text-foreground/25 transition-colors group-hover:text-foreground/55 hover:bg-foreground/[0.06] hover:text-foreground",
              isReadOnly
                ? "cursor-default"
                : "cursor-grab active:cursor-grabbing",
            )}
            {...attributes}
            {...listeners}
          >
            <Icon icon={DragDropVerticalIcon} size={12} strokeWidth={1.8} />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">Drag to reorder column</TooltipContent>
      </Tooltip>

      <div className="flex items-center flex-1 min-w-0 gap-1">
        {flexRender(header.column.columnDef.header, header.getContext())}
      </div>

      {!isReadOnly && header.column.getCanResize() && (
        <div
          onMouseDown={header.getResizeHandler()}
          onTouchStart={header.getResizeHandler()}
          onDoubleClick={() => header.column.resetSize()}
          className="group/resize absolute right-0 top-0 z-10 flex h-full w-2 cursor-col-resize select-none touch-none items-center justify-center"
          style={{ transform: "translateX(50%)" }}
        >
          <span
            className={cn(
              "h-full w-[2px] transition-colors",
              header.column.getIsResizing()
                ? "bg-foreground"
                : "bg-transparent group-hover/resize:bg-foreground/30",
            )}
          />
        </div>
      )}
    </div>
  );
};

const EditableHeader = ({
  column,
  table,
}: {
  column: Column<RowData, unknown>;
  table: Table<RowData>;
}) => {
  return <EditableHeaderContent column={column} table={table} />;
};

const DATA_TYPE_OPTIONS = [
  { value: "blank", label: "Blank" },
  { value: "constant", label: "Constant Data" },
  { value: "variable", label: "Variable Data" },
  { value: "na", label: "NA" },
] as const;

const DATA_TYPE_LABELS = DATA_TYPE_OPTIONS.reduce(
  (labels, option) => ({
    ...labels,
    [option.value]: option.label,
  }),
  {} as Record<DataType, string>,
);

const DataTypeSelect = ({
  colIndex,
  visibleIndex,
  value,
  onChange,
  isReadOnly = false,
}: {
  colIndex: number;
  visibleIndex: number;
  value: DataType | undefined;
  onChange: (colIndex: number, value: DataType) => void;
  isReadOnly?: boolean;
}) => (
  <Select
    disabled={isReadOnly}
    value={value ?? ""}
    onValueChange={(val) => onChange(colIndex, val as DataType)}
  >
    <SelectTrigger
      aria-label={`Column ${visibleIndex + 1} data type`}
      className="h-full w-full border-0 rounded-none bg-transparent dark:bg-transparent shadow-none text-[11px] leading-[14px] font-normal text-faint-foreground data-placeholder:text-faint-foreground/55 hover:bg-surface-hover/70 dark:hover:bg-surface-hover focus-visible:ring-0 py-0 px-3 [&_svg]:size-[11px]! [&_svg]:text-foreground/30"
    >
      <SelectValue placeholder="Type" />
    </SelectTrigger>
    <SelectContent className="min-w-[180px] rounded-xl border-0 p-1.5 shadow-[0_0_0_1px_var(--stroke-primary),0_12px_32px_rgb(0_0_0/0.1)] dark:shadow-[0_0_0_1px_var(--edge-2),0_12px_32px_rgb(0_0_0/0.5)]">
      <SelectGroup>
        <SelectLabel className="px-2 pt-1 pb-1 text-[11px] font-medium text-muted-foreground">
          Column data type
        </SelectLabel>
        {DATA_TYPE_OPTIONS.map((opt) => (
          <SelectItem
            className="h-[30px] rounded-md text-body-s focus:bg-surface-hover focus:text-foreground"
            key={opt.value}
            value={opt.value}
          >
            {opt.label}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
);

export function WorkbookSheetGrid({
  initialData,
  onDataChange,
  onSaveSuccess,
  resetKey = 0,
  isRedlineView = false,
  isReadOnly = false,
  isSavePending,
  redlineMode = "inline",
  redlineBaseData,
  onWorkbookImport,
  onWorkbookExport,
  hasOtherSheets = false,
  getWorkbookRevision,
  onSelectionCountChange,
}: ProductSpecificationDataTableProps & {
  onWorkbookImport?: (data: import("@/types/product-data-table").ProductDataTableSchema) => void;
  onWorkbookExport?: () => void;
  hasOtherSheets?: boolean;
  getWorkbookRevision?: () => string;
  onSelectionCountChange?: (count: number) => void;
}) {
  const { resolvedTheme } = useTheme();
  const parentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasLoadedData = useRef(false);
  const dndContextId = useId();
  const workbookTheme = getWorkbookTheme(resolvedTheme);
  const fillColors = getWorkbookFillPalette(workbookTheme);
  const textColors = getWorkbookTextPalette(workbookTheme);

  useEffect(() => {
    if (!hasLoadedData.current && initialData) {
      setCellData(initialData.cellData ?? {});
      setHeaderData(initialData.headerData ?? {});
      setColumnTypeData(initialData.columnTypeData ?? {});
      setColumnSizing(initialData.columnSizing ?? {});
      setColumnOrder(
        initialData.columnOrder ??
          Array.from({ length: COLUMN_COUNT }, (_, i) => `col-${i}`),
      );
      setCellFormats(initialData.cellFormats ?? {});
      setRowOrder(
        initialData.rowOrder ?? Array.from({ length: ROW_COUNT }, (_, i) => i),
      );
      setRowHeights(initialData.rowHeights ?? {});
      setConditionalRules(initialData.conditionalRules ?? []);
      hasLoadedData.current = true;
    }
  }, [initialData]);

  const [cellData, setCellData] = useState<Record<string, string>>(
    initialData?.cellData ?? {},
  );
  const cellDataRef = useRef<Record<string, string>>({});
  cellDataRef.current = cellData;

  const [headerData, setHeaderData] = useState<Record<number, string>>(
    initialData?.headerData ?? {},
  );

  const [columnTypeData, setColumnTypeData] = useState<
    Record<number, DataType>
  >(initialData?.columnTypeData ?? {});

  const [activeCell, setActiveCell] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const editingCellRef = useRef<string | null>(null);
  const composingRef = useRef(false);
  const pendingFocusRef = useRef<string | null>(null);

  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(
    initialData?.columnSizing ?? {},
  );

  const [sorting, setSorting] = useState<SortingState>([]);

  const [columnOrder, setColumnOrder] = useState<string[]>(
    initialData?.columnOrder ??
      Array.from({ length: COLUMN_COUNT }, (_, i) => `col-${i}`),
  );

  const [cellFormats, setCellFormats] = useState<Record<string, CellFormat>>(
    initialData?.cellFormats ?? {},
  );

  const [rowOrder, setRowOrder] = useState<number[]>(
    initialData?.rowOrder ?? Array.from({ length: ROW_COUNT }, (_, i) => i),
  );
  const [rowHeights, setRowHeights] = useState<Record<number, number>>(
    initialData?.rowHeights ?? {},
  );
  const [conditionalRules, setConditionalRules] = useState<
    WorkbookConditionalRule[]
  >(initialData?.conditionalRules ?? []);
  const resolveCellFormat = useMemo(
    () => createWorkbookFormatResolver(conditionalRules),
    [conditionalRules],
  );
  const [heightEditor, setHeightEditor] = useState<{
    row: number;
    value: string;
  } | null>(null);
  const gestureCleanupRef = useRef<(() => void) | null>(null);
  const resizeCleanupRef = useRef<(() => void) | null>(null);

  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  useEffect(() => { onSelectionCountChange?.(selectedCells.size); }, [selectedCells.size, onSelectionCountChange]);
  const [selectionStartVisual, setSelectionStartVisual] = useState<{
    row: number;
    col: number;
  } | null>(null);

  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeSearchKey, setActiveSearchKey] = useState<string | null>(null);
  const [columnFilters, setColumnFilters] = useState<
    Record<number, ColumnFilter>
  >({});
  useEffect(
    () => () => {
      gestureCleanupRef.current?.();
      resizeCleanupRef.current?.();
    },
    [resetKey, isReadOnly, sorting, columnFilters, columnOrder, rowOrder],
  );

  const pendingFileRef = useRef<File | null>(null);
  const [importLayout, setImportLayout] = useState<{ file: File; sheets: { name: string; rows: number; offset: number; known: boolean }[] } | null>(null);
  const importRevision = useMemo(() => ({ cellData, headerData, columnTypeData, cellFormats, columnOrder, columnSizing, rowOrder, rowHeights, conditionalRules, editingCell, editValue }), [cellData, headerData, columnTypeData, cellFormats, columnOrder, columnSizing, rowOrder, rowHeights, conditionalRules, editingCell, editValue]);
  const importGuardRef = useRef({ isReadOnly, resetKey, importRevision });
  importGuardRef.current = { isReadOnly, resetKey, importRevision };
  useEffect(() => () => { importGuardRef.current.isReadOnly = true; }, []);

  // History state
  const [history, setHistory] = useState<HistoryState>({
    past: [],
    future: [],
    maxDepth: 100,
    lastCommitTime: 0,
  });
  const historyRef = useRef(history);
  historyRef.current = history;

  // Refs for tracking cell edit state
  const cellDraftRef = useRef<Record<string, string>>({});
  const cellInitialValueRef = useRef<Record<string, string>>({});

  const redlineDiffs = useMemo(() => {
    if (!isRedlineView || !redlineBaseData) {
      return {
        cellDiffs: {},
        headerDiffs: {},
        columnTypeDiffs: {},
        changedRows: new Set<number>(),
        changedCols: new Set<number>(),
      };
    }

    const cellDiffs: Record<
      string,
      {
        status: "added" | "removed" | "modified";
        oldValue: string;
        newValue: string;
      }
    > = {};
    const headerDiffs: Record<
      number,
      {
        status: "added" | "removed" | "modified";
        oldValue: string;
        newValue: string;
      }
    > = {};
    const columnTypeDiffs: Record<
      number,
      {
        status: "added" | "removed" | "modified";
        oldValue: DataType;
        newValue: DataType;
      }
    > = {};
    const changedRows = new Set<number>();
    const changedCols = new Set<number>();

    const baseCells = redlineBaseData.cellData ?? {};
    const nextCells = cellData ?? {};
    const cellKeys = new Set([
      ...Object.keys(baseCells),
      ...Object.keys(nextCells),
    ]);
    cellKeys.forEach((key) => {
      const oldValue = baseCells[key] ?? "";
      const newValue = nextCells[key] ?? "";
      if (oldValue === newValue) return;
      const status =
        oldValue === "" ? "added" : newValue === "" ? "removed" : "modified";
      cellDiffs[key] = { status, oldValue, newValue };

      const [rowStr, colStr] = key.split(",");
      const rowIndex = Number.parseInt(rowStr, 10);
      const colIndex = Number.parseInt(colStr, 10);
      if (!Number.isNaN(rowIndex)) changedRows.add(rowIndex);
      if (!Number.isNaN(colIndex)) changedCols.add(colIndex);
    });

    const baseHeaders = redlineBaseData.headerData ?? {};
    const headerKeys = new Set([
      ...Object.keys(baseHeaders),
      ...Object.keys(headerData),
    ]);
    headerKeys.forEach((key) => {
      const colIndex = Number.parseInt(key, 10);
      if (Number.isNaN(colIndex)) return;
      const oldValue = baseHeaders[colIndex] ?? "";
      const newValue = headerData[colIndex] ?? "";
      if (oldValue === newValue) return;
      const status =
        oldValue === "" ? "added" : newValue === "" ? "removed" : "modified";
      headerDiffs[colIndex] = { status, oldValue, newValue };
      changedCols.add(colIndex);
    });

    const baseTypes = redlineBaseData.columnTypeData ?? {};
    const typeKeys = new Set([
      ...Object.keys(baseTypes),
      ...Object.keys(columnTypeData),
    ]);
    typeKeys.forEach((key) => {
      const colIndex = Number.parseInt(key, 10);
      if (Number.isNaN(colIndex)) return;
      const oldValue = baseTypes[colIndex] ?? "blank";
      const newValue = columnTypeData[colIndex] ?? "blank";
      if (oldValue === newValue) return;
      const status =
        oldValue === "blank"
          ? "added"
          : newValue === "blank"
            ? "removed"
            : "modified";
      columnTypeDiffs[colIndex] = { status, oldValue, newValue };
      changedCols.add(colIndex);
    });

    return {
      cellDiffs,
      headerDiffs,
      columnTypeDiffs,
      changedRows,
      changedCols,
    };
  }, [isRedlineView, redlineBaseData, cellData, headerData, columnTypeData]);

  const redlineOrders = useMemo(() => {
    if (!isRedlineView || !redlineBaseData) return null;
    const occupied = (
      cells: Record<string, string>,
      headers: Record<number, string>,
      types: Record<number, DataType>,
    ) => {
      const rows = new Set<number>();
      const columns = new Set<string>();
      Object.entries(cells).forEach(([key, value]) => {
        if (!value) return;
        const [row, col] = key.split(",");
        rows.add(Number(row));
        columns.add(`col-${col}`);
      });
      Object.entries(headers).forEach(([col, value]) => {
        if (value) columns.add(`col-${col}`);
      });
      Object.entries(types).forEach(([col, value]) => {
        if (value && value !== "blank") columns.add(`col-${col}`);
      });
      return { rows, columns };
    };
    const base = occupied(
      redlineBaseData.cellData,
      redlineBaseData.headerData,
      redlineBaseData.columnTypeData,
    );
    const next = occupied(cellData, headerData, columnTypeData);
    return {
      rowOrder: placeRemovedAtBasePosition(
        rowOrder,
        redlineBaseData.rowOrder ??
          Array.from({ length: ROW_COUNT }, (_, i) => i),
        (row) => base.rows.has(row) && !next.rows.has(row),
      ),
      columnOrder: placeRemovedAtBasePosition(
        columnOrder,
        redlineBaseData.columnOrder ??
          Array.from({ length: COLUMN_COUNT }, (_, i) => `col-${i}`),
        (col) => base.columns.has(col) && !next.columns.has(col),
      ),
    };
  }, [
    isRedlineView,
    redlineBaseData,
    cellData,
    headerData,
    columnTypeData,
    rowOrder,
    columnOrder,
  ]);
  const displayRowOrder = redlineOrders?.rowOrder ?? rowOrder;
  const displayColumnOrder = redlineOrders?.columnOrder ?? columnOrder;

  const formatDiffValue = (value: string) => {
    if (!value) return "—";
    return value;
  };

  const formatColumnTypeDiffValue = (value: DataType) => {
    return DATA_TYPE_LABELS[value] ?? value;
  };

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (!hasLoadedData.current) {
      return;
    }

    if (onDataChange) {
      const data = sparseProductSpecDataForDatabase(
        headerData,
        columnTypeData,
        editingCell ? { ...cellData, [editingCell]: editValue } : cellData,
        cellFormats,
        columnOrder,
        columnSizing,
        { rowOrder, rowHeights, conditionalRules },
      );
      onDataChange(data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    headerData,
    columnTypeData,
    cellData,
    editingCell,
    editValue,
    cellFormats,
    columnOrder,
    columnSizing,
    rowOrder,
    rowHeights,
    conditionalRules,
  ]);

  // History API functions
  const record = useCallback((entry: HistoryEntry) => {
    setHistory((prev) => ({
      ...prev,
      past: [...prev.past.slice(-prev.maxDepth + 1), entry],
      future: [],
      lastCommitTime: Date.now(),
    }));
  }, []);

  const applyEntry = useCallback(
    (entry: HistoryEntry, direction: "undo" | "redo") => {
      const isUndo = direction === "undo";
      switch (entry.type) {
        case "structure": {
          const state = isUndo ? entry.prev : entry.next;
          setCellData(state.cellData);
          setCellFormats(state.cellFormats);
          setHeaderData(state.headerData);
          setColumnTypeData(state.columnTypeData);
          setColumnSizing(state.columnSizing);
          setColumnOrder(state.columnOrder);
          setRowOrder(state.rowOrder);
          setRowHeights(state.rowHeights);
          setConditionalRules(state.conditionalRules);
          setSelectedCells(new Set(state.selectedCells));
          setActiveCell(state.activeCell);
          setColumnFilters(state.columnFilters);
          setSorting(state.sorting);
          setSelectionStartVisual(null);
          break;
        }
        case "rowHeights":
          setRowHeights(isUndo ? entry.prev : entry.next);
          break;
        case "conditionalRules":
          setConditionalRules(isUndo ? entry.prev : entry.next);
          break;
        case "cell":
        case "findReplace":
          setCellData((data) => {
            const updated = { ...data };
            entry.changes.forEach(({ key, prev, next }) => {
              updated[key] = (isUndo ? prev : next) ?? "";
            });
            return updated;
          });
          break;
        case "header":
          setHeaderData((d) => ({
            ...d,
            [entry.colIndex]: isUndo ? entry.prev : entry.next,
          }));
          break;
        case "columnType":
          setColumnTypeData((d) => {
            const updated = { ...d };
            const value = isUndo ? entry.prev : entry.next;
            if (value === undefined) delete updated[entry.colIndex];
            else updated[entry.colIndex] = value;
            return updated;
          });
          break;
        case "columnSizing":
          setColumnSizing(isUndo ? entry.prev : entry.next);
          break;
        case "columnOrder":
          setColumnOrder(isUndo ? entry.prev : entry.next);
          break;
        case "cellFormat":
          setCellFormats((data) => {
            const updated = { ...data };
            entry.changes.forEach(({ key, prev, next }) => {
              const value = isUndo ? prev : next;
              if (value === undefined) delete updated[key];
              else updated[key] = value;
            });
            return updated;
          });
          break;
      }
    },
    [],
  );

  const undo = useCallback(() => {
    const entry = history.past[history.past.length - 1];
    if (!entry) return;
    applyEntry(entry, "undo");
    setHistory((prev) => ({
      ...prev,
      past: prev.past.slice(0, -1),
      future: [...prev.future, entry],
    }));
  }, [history, applyEntry]);

  const redo = useCallback(() => {
    const entry = history.future[history.future.length - 1];
    if (!entry) return;
    applyEntry(entry, "redo");
    setHistory((prev) => ({
      ...prev,
      past: [...prev.past, entry],
      future: prev.future.slice(0, -1),
    }));
  }, [history, applyEntry]);

  const clearHistory = useCallback(() => {
    setHistory((prev) => ({ ...prev, past: [], future: [] }));
  }, []);

  useEffect(() => {
    if (resetKey === 0 || !initialData) return;

    setCellData(initialData.cellData ?? {});
    setHeaderData(initialData.headerData ?? {});
    setColumnTypeData(initialData.columnTypeData ?? {});
    setColumnSizing(initialData.columnSizing ?? {});
    setColumnOrder(
      initialData.columnOrder ??
        Array.from({ length: COLUMN_COUNT }, (_, i) => `col-${i}`),
    );
    setCellFormats(initialData.cellFormats ?? {});
    setRowOrder(
      initialData.rowOrder ?? Array.from({ length: ROW_COUNT }, (_, i) => i),
    );
    setRowHeights(initialData.rowHeights ?? {});
    setConditionalRules(initialData.conditionalRules ?? []);
    setHeightEditor(null);
    editingCellRef.current = null;
    setEditingCell(null);
    cellDraftRef.current = {};
    cellInitialValueRef.current = {};
    setSelectedCells(new Set());
    setActiveCell(null);
    setSelectionStartVisual(null);
    setSearchQuery("");
    setDebouncedSearch("");
    clearHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset when parent discards unsaved edits
  }, [resetKey]);

  const handleFindReplace = useCallback(
    (updatedCells: Record<string, string>) => {
      if (isReadOnly) return;

      const changes: Array<{
        key: string;
        prev: string | undefined;
        next: string | undefined;
      }> = [];

      for (const [key, nextValue] of Object.entries(updatedCells)) {
        const prevValue = cellData[key];
        if (prevValue !== nextValue) {
          changes.push({ key, prev: prevValue, next: nextValue });
        }
      }

      if (changes.length > 0) {
        record({ type: "findReplace", changes, replaceAll: true });
      }

      setCellData(updatedCells);
    },
    [cellData, isReadOnly, record],
  );

  // Wrapped setHeaderData that records history
  const setHeaderDataWithRecord = useCallback(
    (updater: React.SetStateAction<Record<number, string>>) => {
      if (isReadOnly) return;

      setHeaderData((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        // Find which column changed
        for (const colIndex of Object.keys(next)) {
          const col = parseInt(colIndex);
          if (prev[col] !== next[col]) {
            record({
              type: "header",
              colIndex: col,
              prev: prev[col] ?? "",
              next: next[col] ?? "",
            });
            break; // Only record the first changed column
          }
        }
        return next;
      });
    },
    [isReadOnly, record],
  );

  // Ref for table container to manage cell focus
  const tableRef = useRef<HTMLDivElement>(null);

  const finishEdit = useCallback(
    (cancel = false) => {
      const key = editingCellRef.current;
      if (!key) return;
      const prev = cellInitialValueRef.current[key];
      const next = cellDraftRef.current[key] ?? cellDataRef.current[key];
      if (!cancel && !isReadOnly && !isSavePending?.() && prev !== next) {
        record({ type: "cell", changes: [{ key, prev, next }] });
        setCellData((data) => ({ ...data, [key]: next ?? "" }));
      }
      delete cellDraftRef.current[key];
      delete cellInitialValueRef.current[key];
      editingCellRef.current = null;
      setEditingCell(null);
    },
    [record, isReadOnly, isSavePending],
  );

  const startEdit = useCallback(
    (key: string, value?: string) => {
      if (isReadOnly || isSavePending?.()) return;
      if (editingCellRef.current !== key) {
        finishEdit();
        cellInitialValueRef.current[key] = cellDataRef.current[key];
        editingCellRef.current = key;
        setEditingCell(key);
        setEditValue(cellDataRef.current[key] ?? "");
      }
      if (value !== undefined) {
        cellDraftRef.current[key] = value;
        setEditValue(value);
      }
    },
    [finishEdit, isReadOnly, isSavePending],
  );

  useLayoutEffect(() => {
    if (!editingCell) return;
    const input = tableRef.current?.querySelector<HTMLTextAreaElement>(
      `textarea[data-cell-key="${editingCell}"]`,
    );
    input?.focus({ preventScroll: true });
    input?.setSelectionRange(input.value.length, input.value.length);
  }, [editingCell]);

  const applyValues = useCallback(
    (values: Record<string, string>) => {
      if (isReadOnly || isSavePending?.()) return;
      finishEdit(true);
      const changes = Object.entries(values).flatMap(([key, next]) => {
        const prev = cellDataRef.current[key];
        return (prev ?? "") === next ? [] : [{ key, prev, next }];
      });
      if (!changes.length) return;
      record({ type: "cell", changes });
      setCellData((data) => ({ ...data, ...values }));
    },
    [finishEdit, isReadOnly, isSavePending, record],
  );

  function changeStructure(
    axis: "row" | "column",
    target: number,
    after: boolean | null,
  ) {
    if (isReadOnly || isSavePending?.()) return;
    finishEdit(true);
    gestureCleanupRef.current?.();
    resizeCleanupRef.current?.();
    const prev: StructureState = {
      cellData,
      cellFormats,
      headerData,
      columnTypeData,
      columnSizing,
      columnOrder,
      rowOrder,
      rowHeights,
      conditionalRules,
      selectedCells: [...selectedCells],
      activeCell,
      columnFilters,
      sorting,
    };
    const next: StructureState = { ...prev };
    const order =
      axis === "row"
        ? [...rowOrder]
        : columnOrder.map((id) => Number(id.split("-")[1]));
    const at = order.indexOf(target);
    if (at < 0) return;
    const affected = (key: string, id: number) =>
      Number(key.split(",")[axis === "row" ? 0 : 1]) === id;
    if (after !== null) {
      const spare = order[order.length - 1];
      const occupied =
        Object.entries(cellData).some(
          ([key, value]) => value !== "" && affected(key, spare),
        ) ||
        Object.keys(cellFormats).some((key) => affected(key, spare)) ||
        conditionalRules.some((rule) =>
          (axis === "row" ? rule.rows : rule.columns).includes(spare),
        ) ||
        (axis === "row"
          ? rowHeights[spare] !== undefined
          : Boolean(
              headerData[spare] ||
                (columnTypeData[spare] && columnTypeData[spare] !== "blank") ||
                columnSizing[`col-${spare}`] !== undefined,
            ));
      if (occupied || spare === target) {
        toast.error(
          `Cannot insert: the final ${axis} must be empty and have no formatting, sizing or rule targets. The grid limit is ${axis === "row" ? ROW_COUNT : COLUMN_COUNT} ${axis}s.`,
        );
        return;
      }
      order.pop();
      order.splice(at + (after ? 1 : 0), 0, spare);
      if (
        axis === "row" &&
        (sorting.length || Object.keys(columnFilters).length)
      )
        toast.info(
          "Row inserted beside the original row. Sorting or column filters may move or hide the new blank row.",
        );
    } else {
      order.splice(at, 1);
      order.push(target);
      next.cellData = Object.fromEntries(
        Object.entries(cellData).filter(([key]) => !affected(key, target)),
      );
      next.cellFormats = Object.fromEntries(
        Object.entries(cellFormats).filter(([key]) => !affected(key, target)),
      );
      next.selectedCells = prev.selectedCells.filter(
        (key) => !affected(key, target),
      );
      if (
        activeCell &&
        (axis === "row" ? activeCell.row : activeCell.col) === target
      )
        next.activeCell = null;
      next.conditionalRules = conditionalRules
        .map((rule) => ({
          ...rule,
          ...(axis === "row"
            ? { rows: rule.rows.filter((id) => id !== target) }
            : { columns: rule.columns.filter((id) => id !== target) }),
        }))
        .filter((rule) => rule.rows.length && rule.columns.length);
      if (axis === "row") {
        next.rowHeights = { ...rowHeights };
        delete next.rowHeights[target];
      } else {
        next.headerData = { ...headerData };
        next.columnTypeData = { ...columnTypeData };
        next.columnSizing = { ...columnSizing };
        next.columnFilters = { ...columnFilters };
        delete next.headerData[target];
        delete next.columnTypeData[target];
        delete next.columnSizing[`col-${target}`];
        delete next.columnFilters[target];
        next.sorting = sorting.filter((sort) => sort.id !== `col-${target}`);
      }
    }
    if (axis === "row") next.rowOrder = order;
    else next.columnOrder = order.map((id) => `col-${id}`);
    const entry: HistoryEntry = { type: "structure", prev, next };
    applyEntry(entry, "redo");
    record(entry);
  }

  function setRowHeight(row: number, height?: number) {
    if (isReadOnly || isSavePending?.()) return;
    const next = { ...rowHeights };
    if (height === undefined || height === ROW_HEIGHT) delete next[row];
    else next[row] = Math.max(24, Math.min(300, Math.round(height)));
    if (JSON.stringify(next) === JSON.stringify(rowHeights)) return;
    record({ type: "rowHeights", prev: rowHeights, next });
    setRowHeights(next);
  }

  function startRowResize(row: number, event: React.PointerEvent) {
    if (event.button !== 0 || isReadOnly || isSavePending?.()) return;
    event.preventDefault();
    event.stopPropagation();
    resizeCleanupRef.current?.();
    const prev = rowHeights;
    const initial = rowHeights[row] ?? ROW_HEIGHT;
    const y = event.clientY;
    const pointerId = event.pointerId;
    let next = prev;
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const height = Math.max(
        24,
        Math.min(300, Math.round(initial + e.clientY - y)),
      );
      next = { ...prev };
      if (height === ROW_HEIGHT) delete next[row];
      else next[row] = height;
      setRowHeights(next);
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", complete);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("blur", cancel);
      resizeCleanupRef.current = null;
    };
    const complete = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      cleanup();
      if (JSON.stringify(prev) !== JSON.stringify(next))
        record({ type: "rowHeights", prev, next });
    };
    const cancel = () => {
      cleanup();
      setRowHeights(prev);
    };
    const keydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancel();
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", complete);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", keydown);
    window.addEventListener("blur", cancel);
    resizeCleanupRef.current = cancel;
  }

  // Keyboard shortcuts (global - for undo/redo/find-replace)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.isComposing ||
        composingRef.current ||
        !(e.target instanceof HTMLElement) ||
        !tableRef.current?.contains(e.target)
      )
        return;
      // Allow Ctrl/Cmd combinations
      const isCtrlCombo = (e.metaKey || e.ctrlKey) && !e.altKey;
      const key = e.key.toLowerCase();

      if (isCtrlCombo) {
        if (key === "z") {
          if (isReadOnly || editingCellRef.current) return;
          e.preventDefault();
          if (e.shiftKey) {
            redo();
          } else {
            undo();
          }
          return;
        } else if (key === "y") {
          if (isReadOnly) return;
          if (editingCellRef.current) return;
          e.preventDefault();
          redo();
          return;
        } else if (key === "r") {
          if (isReadOnly) return;
          e.preventDefault();
          finishEdit();
          setShowFindReplace(true);
          return;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo, isReadOnly, finishEdit]);

  // Handle onSaveSuccess callback - register clearHistory with parent
  useEffect(() => {
    if (onSaveSuccess) {
      onSaveSuccess(clearHistory);
    }
  }, [onSaveSuccess, clearHistory]);

  const selectionKeys = useMemo(
    () => getWorkbookSelectionKeys(selectedCells, activeCell),
    [selectedCells, activeCell],
  );

  const selectionFillState = useMemo(
    () =>
      getWorkbookSelectionFillState(selectionKeys, cellFormats, workbookTheme),
    [selectionKeys, cellFormats, workbookTheme],
  );

  const selectionTextState = useMemo(
    () =>
      getWorkbookSelectionTextState(
        selectionKeys,
        cellFormats,
        workbookTheme,
        textColors[0],
      ),
    [selectionKeys, cellFormats, workbookTheme, textColors],
  );

  const applyCellFormat = (getFormat: (key: string) => Partial<CellFormat>) => {
    if (isReadOnly || isSavePending?.()) return;
    finishEdit();
    const changes = selectionKeys.flatMap((key) => {
      const prev = cellFormats[key];
      const next = { ...prev, ...getFormat(key) };
      return JSON.stringify(prev ?? {}) === JSON.stringify(next)
        ? []
        : [{ key, prev, next }];
    });
    if (!changes.length) return;
    record({ type: "cellFormat", changes });
    setCellFormats((data) => ({
      ...data,
      ...Object.fromEntries(changes.map(({ key, next }) => [key, next])),
    }));
  };

  // Refresh TanStack's cached accessor values after a committed value change.
  const rows = useMemo(
    () =>
      displayRowOrder.map((rowIndex) => ({
        rowIndex,
        values: cellData,
      })),
    [cellData, displayRowOrder],
  );

  const columns: ColumnDef<{ rowIndex: number }>[] = useMemo(() => {
    return Array.from({ length: COLUMN_COUNT }, (_, colIndex) => ({
      id: `col-${colIndex}`,
      accessorFn: (row) =>
        cellDataRef.current[`${row.rowIndex},${colIndex}`] || undefined,
      sortUndefined: "last",
      sortingFn: (rowA, rowB, columnId) => {
        const a = rowA.getValue(columnId) as string | undefined;
        const b = rowB.getValue(columnId) as string | undefined;
        if (!a || !b) return 0;
        const numA = parseFloat(a);
        const numB = parseFloat(b);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return a.localeCompare(b);
      },
      header: ({ column, table }) => (
        <EditableHeader column={column} table={table} />
      ),
      size: COL_WIDTH,
      minSize: MIN_COL_WIDTH,
      maxSize: MAX_COL_WIDTH,
    }));
  }, []);

  const globalFilterFn: FilterFn<{ rowIndex: number }> = useCallback(
    (
      row: Row<{ rowIndex: number }>,
      _columnId: string,
      filterValue: {
        columnFilters: Record<number, ColumnFilter>;
      },
    ) => {
      const rowIndex = row.original.rowIndex;
      const { columnFilters: filters } = filterValue || { columnFilters: {} };

      for (const [colIndexStr, filter] of Object.entries(filters)) {
        const colIndex = parseInt(colIndexStr);
        const cellValue = cellData[`${rowIndex},${colIndex}`];
        if (!applyFilter(cellValue, filter)) return false;
      }

      return true;
    },
    [cellData],
  );

  const globalFilterValue = useMemo(
    () => ({ columnFilters, cellData }),
    [columnFilters, cellData],
  );

  const table = useReactTable({
    data: rows,
    columns,
    getRowId: (row) => String(row.rowIndex),
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    globalFilterFn,
    // The custom filter checks the whole row, even when its first cell is empty.
    getColumnCanGlobalFilter: (column) => column.id === "col-0",
    enableColumnResizing: true,
    columnResizeMode: "onChange",
    columnResizeDirection: "ltr",
    onSortingChange: setSorting,
    onColumnOrderChange: setColumnOrder,
    meta: {
      headerData,
      setHeaderData: setHeaderDataWithRecord,
      cellData,
      isRedlineView,
      redlineMode,
      headerDiffs: redlineDiffs.headerDiffs,
      columnFilters,
      setColumnFilters,
      isReadOnly,
      workbookTheme,
      onColumnInsert: (column: number, after: boolean) =>
        changeStructure("column", column, after),
      onColumnDelete: (column: number) =>
        changeStructure("column", column, null),
    },
    state: {
      columnSizing,
      sorting,
      columnOrder: displayColumnOrder,
      globalFilter: globalFilterValue,
    },
    onColumnSizingChange: (updater) => {
      if (isReadOnly) return;

      const prev = columnSizing;
      const next = typeof updater === "function" ? updater(prev) : updater;
      // Coalesce: if same type within 500ms, replace last entry
      if (
        Date.now() - history.lastCommitTime < 500 &&
        history.past.length > 0
      ) {
        const last = history.past[history.past.length - 1];
        if (last.type === "columnSizing") {
          // Create new entry instead of mutating
          const updatedEntry: ColumnSizingEntry = { ...last, next };
          setHistory((prev) => ({
            ...prev,
            past: [...prev.past.slice(0, -1), updatedEntry],
          }));
          setColumnSizing(next);
          return;
        }
      }
      setColumnSizing(next);
      record({ type: "columnSizing", prev, next });
    },
  });

  const columnSizes = table.getVisibleLeafColumns().map((col) => col.getSize());

  const handlePaste = (e: React.ClipboardEvent, vRow: number, vCol: number) => {
    if (isReadOnly || isSavePending?.()) {
      e.preventDefault();
      return;
    }
    try {
      const html = e.clipboardData.getData("text/html");
      const text = e.clipboardData.getData("text/plain");
      if (editingCellRef.current && !/<table[\s>]/i.test(html) && !text.includes("\t")) return;
      const pastedRows = parseWorkbookClipboard(html, text);
      if (
        editingCellRef.current &&
        pastedRows.length === 1 &&
        pastedRows[0]?.length === 1
      )
        return;
      e.preventDefault();
      if (
        vRow + pastedRows.length > tableRows.length ||
        vCol + (pastedRows[0]?.length ?? 0) > visibleColumns.length
      ) {
        toast.error(
          "The pasted cells exceed the visible grid. Choose a smaller range or clear column filters.",
        );
        return;
      }
      const values: Record<string, string> = {};
      pastedRows.forEach((row, r) =>
        row.forEach((value, c) => {
          values[visualCellKey(vRow + r, vCol + c)] = value;
        }),
      );
      applyValues(values);
      setSelectedCells(new Set(Object.keys(values)));
    } catch (error) {
      e.preventDefault();
      toast.error(
        error instanceof Error ? error.message : "Could not paste cells",
      );
    }
  };

  function handleDragEnd(event: DragEndEvent) {
    if (isReadOnly) return;
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      const prev = columnOrder;
      const newOrder = arrayMove(
        columnOrder,
        columnOrder.indexOf(active.id as string),
        columnOrder.indexOf(over.id as string),
      );
      setColumnOrder(newOrder);
      record({ type: "columnOrder", prev, next: newOrder });
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    if (isReadOnly) return;

    const file = e.target.files?.[0];
    if (!file) return;

    e.target.value = "";

    const workbook = sparseProductSpecDataForDatabase(
      headerData,
      columnTypeData,
      editingCell ? { ...cellData, [editingCell]: editValue } : cellData,
      cellFormats,
      columnOrder,
      columnSizing,
      { rowOrder, rowHeights, conditionalRules },
    );
    const hasData = Object.values(workbook).some(
      (value) => value && Object.keys(value).length > 0,
    );

    if (hasData || hasOtherSheets) {
      pendingFileRef.current = file;
      setShowImportConfirm(true);
    } else {
      processImport(file);
    }
  }

  async function processImport(file: File, layouts?: Record<string, number>) {
    if (isReadOnly) return;
    const workbookRevision = getWorkbookRevision?.();

    try {
      const [buffer, { parseWorkbookToTableData, inspectWorkbookLayouts }] = await Promise.all([
        file.arrayBuffer(),
        import("@/lib/import-export"),
      ]);
      const guard = importGuardRef.current;
      if (
        guard.isReadOnly ||
        isSavePending?.() ||
        guard.resetKey !== resetKey ||
        guard.importRevision !== importRevision ||
        getWorkbookRevision?.() !== workbookRevision
      ) {
        toast.error(
          "The workbook changed while the file was loading. Please import it again.",
        );
        return;
      }
      if (!layouts) {
        const sheets = inspectWorkbookLayouts(buffer);
        if (sheets.some((sheet) => !sheet.known)) { setImportLayout({ file, sheets }); return; }
      }
      const imported = parseWorkbookToTableData(buffer, layouts);
      if (onWorkbookImport) {
        finishEdit(true);
        onWorkbookImport(imported);
        return;
      }
      const { headers, columnTypes, cells, cellFormats: formats } = imported;

      setHeaderData(headers);
      setColumnTypeData(columnTypes);
      setCellData(cells);
      setCellFormats(formats ?? {});
      setRowOrder(Array.from({ length: ROW_COUNT }, (_, i) => i));
      setRowHeights(imported.rowHeights ?? {});
      setConditionalRules([]);
      setColumnSizing({});
      setColumnFilters({});
      setSorting([]);
      finishEdit(true);
      setColumnOrder(
        Array.from({ length: COLUMN_COUNT }, (_, i) => `col-${i}`),
      );
      setSelectedCells(new Set());
      setActiveCell(null);
      setSelectionStartVisual(null);
      clearHistory();
    } catch (err) {
      console.error("Import failed:", err);
      toast.error(err instanceof Error ? err.message : "Failed to import file");
    }
  }

  function handleImportConfirm() {
    if (isReadOnly) return;

    setShowImportConfirm(false);
    if (pendingFileRef.current) {
      processImport(pendingFileRef.current);
      pendingFileRef.current = null;
    }
  }

  async function handleExport() {
    if (onWorkbookExport) { finishEdit(); onWorkbookExport(); return; }
    try {
      const { exportTableToWorkbook } = await import("@/lib/import-export");
      const filename = `product-data-${
        new Date().toISOString().split("T")[0]
      }.xlsx`;
      exportTableToWorkbook(
        {
          headers: headerData,
          columnTypes: columnTypeData,
          cells: cellData,
          cellFormats,
          columnOrder,
          columnCount: COLUMN_COUNT,
          rowOrder,
          rowHeights,
          conditionalRules,
          columnSizing,
        },
        filename,
      );
    } catch (err) {
      console.error("Export failed:", err);
      toast.error(err instanceof Error ? err.message : "Failed to export file");
    }
  }

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 10,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {}),
  );

  const tableRows = table.getRowModel().rows;

  const rowVirtualizer = useVirtualizer({
    count: tableRows.length,
    getScrollElement: () => parentRef.current,
    getItemKey: (index) => tableRows[index].original.rowIndex,
    estimateSize: (index) =>
      rowHeights[tableRows[index].original.rowIndex] ?? ROW_HEIGHT,
    overscan: 5,
  });

  const visibleColumns = table.getVisibleLeafColumns();

  const colVirtualizer = useVirtualizer({
    count: visibleColumns.length,
    getScrollElement: () => parentRef.current,
    estimateSize: (index) => columnSizes[index] ?? COL_WIDTH,
    horizontal: true,
    overscan: 2,
  });

  useEffect(() => {
    colVirtualizer.measure();
  }, [columnSizing, displayColumnOrder, colVirtualizer]);

  const headerGroup = table.getHeaderGroups()[0];
  const totalColumnWidth = columnSizes.reduce((sum, size) => sum + size, 0);

  const columnOffsets = useMemo(() => {
    const offsets = [0];
    for (const size of columnSizes)
      offsets.push(offsets[offsets.length - 1] + size);
    return offsets;
  }, [columnSizes]);

  const rowOffsets = useMemo(() => {
    const offsets = [0];
    for (const row of tableRows)
      offsets.push(
        offsets[offsets.length - 1] +
          (rowHeights[row.original.rowIndex] ?? ROW_HEIGHT),
      );
    return offsets;
  }, [tableRows, rowHeights]);

  useLayoutEffect(() => {
    rowVirtualizer.measure();
  }, [rowOffsets, rowVirtualizer]);

  function rowAtOffset(offset: number, offsets = rowOffsets) {
    let low = 0,
      high = offsets.length - 2;
    while (low < high) {
      const middle = Math.floor((low + high + 1) / 2);
      if (offsets[middle] <= offset) low = middle;
      else high = middle - 1;
    }
    return low;
  }

  function handleCellPointerDown(
    vRow: number,
    vCol: number,
    event: React.PointerEvent,
  ) {
    if (event.button !== 0) return;
    const key = visualCellKey(vRow, vCol);
    if (
      editingCellRef.current === key &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey
    ) {
      if (!(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault();
        tableRef.current
          ?.querySelector<HTMLTextAreaElement>(`textarea[data-cell-key="${key}"]`)
          ?.focus({ preventScroll: true });
      }
      return;
    }
    event.preventDefault();
    gestureCleanupRef.current?.();
    finishEdit();
    const viewport = parentRef.current;
    if (!viewport) return;
    const anchor =
      event.shiftKey && selectionStartVisual
        ? selectionStartVisual
        : { row: vRow, col: vCol };
    const additive = event.ctrlKey || event.metaKey;
    const base = additive ? new Set(selectedCells) : new Set<string>();
    if (additive && base.has(key)) base.delete(key);
    else base.add(key);
    const before = selectedCells;
    const beforeActive = activeCell;
    const beforeAnchor = selectionStartVisual;
    const select = (r: number, c: number) => {
      const keys = additive ? new Set(base) : new Set<string>();
      for (
        let row = Math.min(anchor.row, r);
        row <= Math.max(anchor.row, r);
        row++
      )
        for (
          let col = Math.min(anchor.col, c);
          col <= Math.max(anchor.col, c);
          col++
        )
          keys.add(visualCellKey(row, col));
      setSelectedCells(keys);
    };
    if (event.shiftKey) select(vRow, vCol);
    else setSelectedCells(base);
    const [row, col] = key.split(",").map(Number);
    setActiveCell({ row, col });
    setSelectionStartVisual(anchor);
    pendingFocusRef.current = key;
    const pointerId = event.pointerId;
    const origin = { x: event.clientX, y: event.clientY };
    let pointer = origin;
    let dragging = false;
    let frame = 0;
    let lastRow = vRow,
      lastCol = vCol;
    const update = () => {
      if (!dragging) return;
      const rect = viewport.getBoundingClientRect();
      const x = pointer.x - rect.left,
        y = pointer.y - rect.top;
      if (y > rect.height - 28) viewport.scrollTop += 18;
      else if (y < TOTAL_HEADER_HEIGHT + 20) viewport.scrollTop -= 18;
      if (x > rect.width - 28) viewport.scrollLeft += 18;
      else if (x < ROW_NUMBER_WIDTH + 20) viewport.scrollLeft -= 18;
      const r = rowAtOffset(y + viewport.scrollTop - TOTAL_HEADER_HEIGHT);
      let offset = ROW_NUMBER_WIDTH;
      let c = columnSizes.findIndex((width) => {
        offset += width;
        return x + viewport.scrollLeft < offset;
      });
      if (c < 0) c = visibleColumns.length - 1;
      if (r !== lastRow || c !== lastCol) {
        select(r, c);
        lastRow = r;
        lastCol = c;
      }
    };
    const tick = () => {
      update();
      frame = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      pointer = { x: e.clientX, y: e.clientY };
      if (Math.hypot(pointer.x - origin.x, pointer.y - origin.y) > 3)
        dragging = true;
      if (dragging) e.preventDefault();
      update();
    };
    const cleanup = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", complete);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("blur", cancel);
      gestureCleanupRef.current = null;
    };
    const complete = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      cleanup();
      if (dragging) {
        const end = visualCellKey(lastRow, lastCol);
        const [row, col] = end.split(",").map(Number);
        pendingFocusRef.current = end;
        setActiveCell({ row, col });
      }
    };
    const cancel = () => {
      cleanup();
      setSelectedCells(before);
      pendingFocusRef.current = beforeActive
        ? `${beforeActive.row},${beforeActive.col}`
        : null;
      setActiveCell(beforeActive);
      setSelectionStartVisual(beforeAnchor);
    };
    const keydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancel();
      }
    };
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", complete);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", keydown);
    window.addEventListener("blur", cancel);
    gestureCleanupRef.current = cleanup;
    frame = requestAnimationFrame(tick);
  }

  function visualCellKey(row: number, col: number) {
    return `${tableRows[row].original.rowIndex},${visibleColumns[col].id.split("-")[1]}`;
  }

  const focusVisualCell = (row: number, col: number, extend = false) => {
    if (!tableRows.length || !visibleColumns.length) return;
    row = Math.max(0, Math.min(row, tableRows.length - 1));
    col = Math.max(0, Math.min(col, visibleColumns.length - 1));
    const key = visualCellKey(row, col);
    const [originalRow, originalCol] = key.split(",").map(Number);
    const anchor =
      selectionStartVisual ??
      (activeCell
        ? {
            row: rowPositions.get(activeCell.row) ?? row,
            col: colPositions.get(activeCell.col) ?? col,
          }
        : null);
    if (extend && anchor) {
      setSelectionStartVisual(anchor);
      const keys = new Set<string>();
      for (
        let r = Math.min(row, anchor.row);
        r <= Math.max(row, anchor.row);
        r++
      ) {
        for (
          let c = Math.min(col, anchor.col);
          c <= Math.max(col, anchor.col);
          c++
        )
          keys.add(visualCellKey(r, c));
      }
      setSelectedCells(keys);
    } else {
      setSelectedCells(new Set([key]));
      setSelectionStartVisual({ row, col });
    }
    setActiveCell({ row: originalRow, col: originalCol });
    pendingFocusRef.current = key;
    const viewport = parentRef.current;
    if (viewport) {
      const top = rowOffsets[row] + TOTAL_HEADER_HEIGHT;
      const height = rowOffsets[row + 1] - rowOffsets[row];
      const left = columnOffsets[col] + ROW_NUMBER_WIDTH;
      if (top < viewport.scrollTop + TOTAL_HEADER_HEIGHT)
        viewport.scrollTop = top - TOTAL_HEADER_HEIGHT;
      else if (top + height > viewport.scrollTop + viewport.clientHeight)
        viewport.scrollTop = top + height - viewport.clientHeight;
      if (left < viewport.scrollLeft + ROW_NUMBER_WIDTH)
        viewport.scrollLeft = left - ROW_NUMBER_WIDTH;
      else if (
        left + columnSizes[col] >
        viewport.scrollLeft + viewport.clientWidth
      )
        viewport.scrollLeft = left + columnSizes[col] - viewport.clientWidth;
    }
  };

  // Virtualizers render synchronously. Retry focus after scrolling mounts the target.
  useLayoutEffect(() => {
    let frame = 0;
    let attempts = 0;
    const focus = () => {
      const key = pendingFocusRef.current;
      if (!key) return;
      const input = tableRef.current?.querySelector<HTMLTextAreaElement>(
        `textarea[data-cell-key="${key}"]`,
      );
      if (input) {
        input.focus({ preventScroll: true });
        pendingFocusRef.current = null;
      } else if (++attempts < 8) frame = requestAnimationFrame(focus);
    };
    focus();
    return () => cancelAnimationFrame(frame);
  });

  const rowPositions = useMemo(
    () =>
      new Map(tableRows.map((row, index) => [row.original.rowIndex, index])),
    [tableRows],
  );
  const colPositions = useMemo(
    () =>
      new Map(
        visibleColumns.map((col, index) => [
          Number(col.id.split("-")[1]),
          index,
        ]),
      ),
    [visibleColumns],
  );
  const mountedRows = rowVirtualizer.getVirtualItems();
  const mountedCols = colVirtualizer.getVirtualItems();
  const isMounted = (row?: number, col?: number) =>
    row !== undefined &&
    col !== undefined &&
    row >= (mountedRows[0]?.index ?? 0) &&
    row <= (mountedRows.at(-1)?.index ?? -1) &&
    col >= (mountedCols[0]?.index ?? 0) &&
    col <= (mountedCols.at(-1)?.index ?? -1);
  const tabStopKey =
    activeCell &&
    isMounted(rowPositions.get(activeCell.row), colPositions.get(activeCell.col))
      ? `${activeCell.row},${activeCell.col}`
      : mountedRows.length && mountedCols.length
        ? visualCellKey(mountedRows[0].index, mountedCols[0].index)
        : null;
  const searchMatches = useMemo(() => {
    if (!debouncedSearch) return [];
    const query = debouncedSearch.toLowerCase();
    return Object.entries(cellData)
      .flatMap(([key, value]) => {
        if (!value.toLowerCase().includes(query)) return [];
        const [row, col] = key.split(",").map(Number);
        const r = rowPositions.get(row);
        const c = colPositions.get(col);
        return r === undefined || c === undefined
          ? []
          : [{ key, row: r, col: c }];
      })
      .sort((a, b) => a.row - b.row || a.col - b.col);
  }, [debouncedSearch, cellData, rowPositions, colPositions]);
  const searchMatchKeys = useMemo(
    () => new Set(searchMatches.map(({ key }) => key)),
    [searchMatches],
  );
  const activeMatchIndex = searchMatches.findIndex(
    ({ key }) => key === activeSearchKey,
  );
  const navigateSearch = (step: number) => {
    if (!searchMatches.length) return;
    finishEdit();
    const index =
      activeMatchIndex < 0
        ? step > 0
          ? 0
          : searchMatches.length - 1
        : (activeMatchIndex + step + searchMatches.length) %
          searchMatches.length;
    const match = searchMatches[index];
    setActiveSearchKey(match.key);
    focusVisualCell(match.row, match.col);
  };

  useEffect(() => {
    const isVisible = (key: string) => {
      const [row, col] = key.split(",").map(Number);
      return rowPositions.has(row) && colPositions.has(col);
    };
    setActiveCell((cell) =>
      cell && !isVisible(`${cell.row},${cell.col}`) ? null : cell,
    );
    setSelectedCells((keys) => {
      const next = new Set([...keys].filter(isVisible));
      return next.size === keys.size ? keys : next;
    });
  }, [rowPositions, colPositions]);

  useEffect(() => {
    setSelectionStartVisual(null);
  }, [columnFilters, columnOrder, rowOrder, sorting]);

  type FillRange = { top: number; bottom: number; left: number; right: number };
  const selectionBounds = useMemo<FillRange | null>(() => {
    if (!selectedCells.size) return null;
    let top = Infinity,
      bottom = -1,
      left = Infinity,
      right = -1;
    for (const key of selectedCells) {
      const [r, c] = key.split(",").map(Number);
      const row = rowPositions.get(r),
        col = colPositions.get(c);
      if (row === undefined || col === undefined) return null;
      top = Math.min(top, row);
      bottom = Math.max(bottom, row);
      left = Math.min(left, col);
      right = Math.max(right, col);
    }
    return (bottom - top + 1) * (right - left + 1) === selectedCells.size
      ? { top, bottom, left, right }
      : null;
  }, [selectedCells, rowPositions, colPositions]);
  const [fillSource, setFillSource] = useState<FillRange | null>(null);
  const [fillPreview, setFillPreview] = useState<FillRange | null>(null);
  const fillContextRef = useRef<{
    pointerId: number;
    rows: number[];
    cols: number[];
    values: Record<string, string>;
    widths: number[];
    offsets: number[];
  } | null>(null);

  useEffect(() => {
    if (!fillSource || !fillContextRef.current || isReadOnly) return;
    const context = fillContextRef.current;
    const keyAt = (r: number, c: number) =>
      `${context.rows[r]},${context.cols[c]}`;
    const viewport = parentRef.current;
    if (!viewport) return;
    let preview = fillSource;
    let axis: "row" | "col" = "row";
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    const update = () => {
      if (!pointer) return;
      const rect = viewport.getBoundingClientRect();
      const x = pointer.x - rect.left;
      const y = pointer.y - rect.top;
      if (y > rect.height - 28) viewport.scrollTop += 18;
      else if (y < TOTAL_HEADER_HEIGHT + 20) viewport.scrollTop -= 18;
      if (x > rect.width - 28) viewport.scrollLeft += 18;
      else if (x < ROW_NUMBER_WIDTH + 20) viewport.scrollLeft -= 18;
      const row = Math.max(
        fillSource.bottom,
        Math.min(
          context.rows.length - 1,
          rowAtOffset(
            y + viewport.scrollTop - TOTAL_HEADER_HEIGHT,
            context.offsets,
          ),
        ),
      );
      let offset = ROW_NUMBER_WIDTH;
      let col = context.widths.findIndex((width) => {
        offset += width;
        return x + viewport.scrollLeft < offset;
      });
      if (col < 0) col = context.widths.length - 1;
      col = Math.max(fillSource.right, col);
      axis = row - fillSource.bottom >= col - fillSource.right ? "row" : "col";
      const next = {
        ...fillSource,
        bottom: axis === "row" ? row : fillSource.bottom,
        right: axis === "col" ? col : fillSource.right,
      };
      if (preview.bottom !== next.bottom || preview.right !== next.right) {
        preview = next;
        setFillPreview(next);
      }
    };
    const tick = () => {
      update();
      frame = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== context.pointerId) return;
      pointer = { x: event.clientX, y: event.clientY };
      update();
    };
    const cleanup = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", complete);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("keydown", cancelOnKey);
    };
    const cancel = () => {
      cleanup();
      setFillSource(null);
      setFillPreview(null);
    };
    const cancelOnKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        cancel();
      }
    };
    const complete = (event: PointerEvent) => {
      if (event.pointerId !== context.pointerId) return;
      cleanup();
      if (!importGuardRef.current.isReadOnly && !isSavePending?.()) {
        const values: Record<string, string> = {};
        const keys = new Set<string>();
        const lanes = new Map<number, (index: number) => string>();
        for (let r = preview.top; r <= preview.bottom; r++) {
          for (let c = preview.left; c <= preview.right; c++) {
            const key = keyAt(r, c);
            keys.add(key);
            if (r <= fillSource.bottom && c <= fillSource.right) continue;
            const lane = axis === "row" ? c : r;
            if (!lanes.has(lane)) {
              const seeds =
                axis === "row"
                  ? context.rows
                      .slice(fillSource.top, fillSource.bottom + 1)
                      .map(
                        (_, i) =>
                          context.values[keyAt(fillSource.top + i, c)] ?? "",
                      )
                  : context.cols
                      .slice(fillSource.left, fillSource.right + 1)
                      .map(
                        (_, i) =>
                          context.values[keyAt(r, fillSource.left + i)] ?? "",
                      );
              lanes.set(lane, createWorkbookFill(seeds));
            }
            values[key] = lanes.get(lane)!(
              axis === "row" ? r - fillSource.top : c - fillSource.left,
            );
          }
        }
        applyValues(values);
        setSelectedCells(keys);
      }
      setFillSource(null);
      setFillPreview(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", complete);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancel);
    window.addEventListener("keydown", cancelOnKey);
    frame = requestAnimationFrame(tick);
    return cleanup;
    // Keep the visible-coordinate snapshot stable for this drag.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fillSource, isReadOnly, resetKey]);

  useEffect(() => {
    setFillSource(null);
    setFillPreview(null);
  }, [
    sorting,
    columnFilters,
    columnOrder,
    rowOrder,
    rowHeights,
    resetKey,
    isReadOnly,
  ]);

  const selectionRect = useMemo(() => {
    if (!selectionBounds) return null;
    if (
      selectionBounds.top >= tableRows.length ||
      selectionBounds.bottom >= tableRows.length ||
      selectionBounds.left >= visibleColumns.length ||
      selectionBounds.right >= visibleColumns.length
    ) {
      return null;
    }
    const insetLeft = selectionBounds.left === 0 ? 0 : 1;
    const insetTop = selectionBounds.top === 0 ? 0 : 1;
    return {
      left: ROW_NUMBER_WIDTH + columnOffsets[selectionBounds.left] - insetLeft,
      top: TOTAL_HEADER_HEIGHT + rowOffsets[selectionBounds.top] - insetTop,
      width:
        columnOffsets[selectionBounds.right + 1] -
        columnOffsets[selectionBounds.left] +
        insetLeft,
      height:
        rowOffsets[selectionBounds.bottom + 1] -
        rowOffsets[selectionBounds.top] +
        insetTop,
      isSingle:
        selectionBounds.top === selectionBounds.bottom &&
        selectionBounds.left === selectionBounds.right,
    };
  }, [
    selectionBounds,
    columnOffsets,
    rowOffsets,
    tableRows.length,
    visibleColumns.length,
  ]);

  const fillPreviewRect = useMemo(() => {
    if (!fillPreview) return null;
    if (
      fillPreview.top >= tableRows.length ||
      fillPreview.bottom >= tableRows.length ||
      fillPreview.left >= visibleColumns.length ||
      fillPreview.right >= visibleColumns.length
    ) {
      return null;
    }
    const insetLeft = fillPreview.left === 0 ? 0 : 1;
    const insetTop = fillPreview.top === 0 ? 0 : 1;
    return {
      left: ROW_NUMBER_WIDTH + columnOffsets[fillPreview.left] - insetLeft,
      top: TOTAL_HEADER_HEIGHT + rowOffsets[fillPreview.top] - insetTop,
      width:
        columnOffsets[fillPreview.right + 1] -
        columnOffsets[fillPreview.left] +
        insetLeft,
      height:
        rowOffsets[fillPreview.bottom + 1] -
        rowOffsets[fillPreview.top] +
        insetTop,
    };
  }, [
    fillPreview,
    columnOffsets,
    rowOffsets,
    tableRows.length,
    visibleColumns.length,
  ]);

  return (
    <div className="flex flex-col flex-1 min-h-0 min-w-0">
      <div className="flex min-h-[46px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-separator bg-background px-5 py-1.5">
        <div className="flex flex-wrap items-center gap-1">
          <WorkbookTextFormatToolbar
            formats={selectionKeys.map((key) => cellFormats[key] ?? {})}
            disabled={isReadOnly || !selectionKeys.length}
            onFormat={(format) => applyCellFormat((key) => ({ ...format, ...(format.dateFormat ? { date1904: cellFormats[key]?.date1904 } : {}) }))}
            onDecimals={(change) =>
              applyCellFormat((key) => {
                const raw = cellData[key] ?? "";
                if (workbookNumber(raw) === undefined) return {};
                return {
                  decimalPlaces: Math.max(
                    0,
                    Math.min(
                      MAX_DECIMAL_PLACES,
                      (cellFormats[key]?.decimalPlaces ??
                        workbookDecimalPlaces(raw)) + change,
                    ),
                  ),
                };
              })
            }
          >
            <WorkbookColorPopover
              icon={PaintBucketIcon}
              label="Fill color"
              colors={fillColors}
              currentColor={selectionFillState.color}
              isMixed={selectionFillState.isMixed}
              disabled={isReadOnly || !selectionKeys.length}
              variant="fill"
              onSelect={(color) =>
                applyCellFormat(() => ({
                  bgColor: color === NO_FILL_COLOR ? undefined : color,
                }))
              }
            />
            <WorkbookColorPopover
              icon={TextSquareIcon}
              label="Text color"
              colors={textColors}
              currentColor={selectionTextState.color}
              isMixed={selectionTextState.isMixed}
              disabled={isReadOnly || !selectionKeys.length}
              variant="text"
              onSelect={(color) =>
                applyCellFormat(() => ({
                  textColor: isDefaultWorkbookTextColor(color)
                    ? undefined
                    : color,
                }))
              }
            />
          </WorkbookTextFormatToolbar>

          <div className="mx-1 h-4 w-px shrink-0 bg-separator" />

          <WorkbookConditionalFormatDialog
            rules={conditionalRules}
            scope={
              selectionBounds
                ? {
                    rows: tableRows
                      .slice(selectionBounds.top, selectionBounds.bottom + 1)
                      .map((row) => row.original.rowIndex),
                    columns: visibleColumns
                      .slice(selectionBounds.left, selectionBounds.right + 1)
                      .map((col) => Number(col.id.split("-")[1])),
                  }
                : null
            }
            rowOrder={rowOrder}
            columnOrder={columnOrder}
            fillColors={fillColors}
            textColors={textColors}
            disabled={isReadOnly || !!isSavePending?.()}
            onChange={(next) => {
              if (isReadOnly || isSavePending?.()) return;
              record({ type: "conditionalRules", prev: conditionalRules, next });
              setConditionalRules(next);
            }}
          />

          <div className="mx-1 h-4 w-px shrink-0 bg-separator" />

          <div className="flex items-center gap-0.5" role="group" aria-label="History">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  aria-label="Undo"
                  variant="ghost"
                  size="icon-xs"
                  onClick={undo}
                  disabled={isReadOnly || history.past.length === 0}
                  className="size-7 rounded-sm text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-35"
                >
                  <Icon icon={Undo02Icon} size={14} strokeWidth={1.9} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Undo (Cmd+Z)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  aria-label="Redo"
                  variant="ghost"
                  size="icon-xs"
                  onClick={redo}
                  disabled={isReadOnly || history.future.length === 0}
                  className="size-7 rounded-sm text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-35"
                >
                  <Icon icon={Redo02Icon} size={14} strokeWidth={1.9} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Redo (Cmd+Shift+Z)</TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <InputGroup
            className={cn(
              "h-7 max-w-full rounded-sm border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-[width,border-color,box-shadow] duration-150 has-[[data-slot=input-group-control]:focus-visible]:border-foreground has-[[data-slot=input-group-control]:focus-visible]:ring-[3px] has-[[data-slot=input-group-control]:focus-visible]:ring-foreground/[0.06] dark:border-edge-2 dark:bg-surface-2 dark:shadow-[0_1px_2px_rgb(0_0_0/0.35)] dark:has-[[data-slot=input-group-control]:focus-visible]:ring-foreground/10",
              searchQuery ? "w-[264px]" : "w-[200px]",
            )}
          >
            <InputGroupInput
              aria-label="Search table"
              placeholder="Search cells…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveSearchKey(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  navigateSearch(e.shiftKey ? -1 : 1);
                }
              }}
              className="text-label placeholder:text-faint-foreground"
            />
            <InputGroupAddon className="pl-2 text-icon">
              <Icon icon={Search02Icon} size={13} strokeWidth={2} />
            </InputGroupAddon>
            {searchQuery && (
              <InputGroupAddon align="inline-end" className="gap-0.5 pr-1">
                <span
                  className="px-1 font-ui text-[11px] text-muted-foreground whitespace-nowrap tabular-nums"
                  role="status"
                  aria-live="polite"
                >
                  {debouncedSearch
                    ? `${activeMatchIndex < 0 ? 0 : activeMatchIndex + 1} / ${searchMatches.length}`
                    : ""}
                </span>
                <InputGroupButton
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Previous search match"
                  disabled={!searchMatches.length}
                  onClick={() => navigateSearch(-1)}
                  className="size-[22px] rounded-[5px] bg-muted/70 text-foreground hover:bg-surface-hover"
                >
                  <Icon icon={ArrowUp01Icon} size={12} strokeWidth={2} />
                </InputGroupButton>
                <InputGroupButton
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Next search match"
                  disabled={!searchMatches.length}
                  onClick={() => navigateSearch(1)}
                  className="size-[22px] rounded-[5px] bg-muted/70 text-foreground hover:bg-surface-hover"
                >
                  <Icon icon={ArrowDown01Icon} size={12} strokeWidth={2} />
                </InputGroupButton>
                <InputGroupButton
                  aria-label="Clear search"
                  size="icon-xs"
                  onClick={() => {
                    setSearchQuery("");
                    setDebouncedSearch("");
                  }}
                  className="size-[22px] rounded-[5px] text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                >
                  <Icon icon={Cancel01Icon} size={12} strokeWidth={2} />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon-xs"
                aria-label="Find and replace"
                onClick={() => setShowFindReplace(true)}
                disabled={isReadOnly}
                className="size-7 rounded-sm border-border bg-card text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-2 dark:shadow-[0_1px_2px_rgb(0_0_0/0.35)] dark:hover:bg-surface-3"
              >
                <Icon icon={SearchReplaceIcon} size={13} strokeWidth={1.9} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Find &amp; Replace</TooltipContent>
          </Tooltip>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls,.numbers"
            onChange={handleFileSelect}
            className="hidden"
          />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon-xs"
                aria-label="Import file"
                onClick={() => fileInputRef.current?.click()}
                disabled={isReadOnly}
                className="size-7 rounded-sm border-border bg-card text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-2 dark:shadow-[0_1px_2px_rgb(0_0_0/0.35)] dark:hover:bg-surface-3"
              >
                <Icon icon={Upload01Icon} size={14} strokeWidth={1.9} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Import workbook</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Export workbook as Excel"
                onClick={handleExport}
                className="relative flex h-7 w-[30px] shrink-0 cursor-pointer items-center justify-center rounded-sm border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring dark:border-edge-2 dark:bg-surface-2 dark:shadow-[0_1px_2px_rgb(0_0_0/0.35)] dark:hover:bg-surface-3"
              >
                <Icon
                  icon={File01Icon}
                  size={18}
                  strokeWidth={1}
                  className="size-[18px] text-faint-foreground"
                />
                <span className="absolute top-[13px] left-[4.5px] rounded-[2px] bg-[#16A34A] px-[2px] text-[5px] leading-[7px] font-bold tracking-[0.02em] text-white">
                  XLS
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Export workbook as Excel</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <DndContext
        id={dndContextId}
        collisionDetection={closestCenter}
        modifiers={[restrictToHorizontalAxis]}
        onDragEnd={handleDragEnd}
        sensors={sensors}
      >
        <div
          ref={parentRef}
          className="relative flex-1 min-h-0 min-w-0 overflow-auto overscroll-contain bg-background"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "var(--stroke-strong) transparent",
          }}
        >
          <div
            ref={tableRef}
            role="grid"
            aria-label="Workbook sheet"
            aria-rowcount={tableRows.length + 2}
            aria-colcount={visibleColumns.length + 1}
            style={{
              height: rowVirtualizer.getTotalSize() + TOTAL_HEADER_HEIGHT,
              width: totalColumnWidth + ROW_NUMBER_WIDTH,
              position: "relative",
            }}
          >
            <div
              role="rowgroup"
              className="sticky top-0 z-30 bg-muted dark:bg-surface-1"
              style={{ height: TOTAL_HEADER_HEIGHT }}
            >
              <div
                role="row"
                aria-rowindex={1}
                className="flex"
                style={{ height: HEADER_ROW_HEIGHT }}
              >
                <div
                  role="rowheader"
                  aria-colindex={1}
                  className="sticky left-0 z-40 bg-muted dark:bg-surface-1 border-r border-b border-separator flex items-center justify-center font-ui tabular-nums text-[11px] text-faint-foreground select-none"
                  style={{
                    width: ROW_NUMBER_WIDTH,
                    height: HEADER_ROW_HEIGHT,
                    minWidth: ROW_NUMBER_WIDTH,
                  }}
                >
                  #
                </div>
                <SortableContext
                  items={displayColumnOrder}
                  strategy={horizontalListSortingStrategy}
                >
                  <div
                    className="relative"
                    style={{ width: totalColumnWidth, height: HEADER_ROW_HEIGHT }}
                  >
                    {colVirtualizer.getVirtualItems().map((virtualCol) => {
                      const header = headerGroup?.headers[virtualCol.index];
                      if (!header) return null;

                      const originalColIndex = parseInt(
                        header.column.id.split("-")[1],
                      );
                      const showChangeIndicator =
                        isRedlineView &&
                        redlineDiffs.changedCols.has(originalColIndex);

                      return (
                        <DraggableHeader
                          key={header.id}
                          header={header}
                          virtualCol={{
                            start: virtualCol.start,
                            size: virtualCol.size,
                          }}
                          colIndex={virtualCol.index + 2}
                          showChangeIndicator={showChangeIndicator}
                          isReadOnly={isReadOnly}
                        />
                      );
                    })}
                  </div>
                </SortableContext>
              </div>

              <div
                role="row"
                aria-rowindex={2}
                className="flex bg-subtle"
                style={{ height: SUBHEADER_ROW_HEIGHT }}
              >
                <div
                  role="rowheader"
                  aria-colindex={1}
                  className="sticky left-0 z-40 bg-subtle border-r border-b border-separator"
                  style={{
                    width: ROW_NUMBER_WIDTH,
                    height: SUBHEADER_ROW_HEIGHT,
                    minWidth: ROW_NUMBER_WIDTH,
                  }}
                />
                <div
                  className="relative"
                  style={{
                    width: totalColumnWidth,
                    height: SUBHEADER_ROW_HEIGHT,
                  }}
                >
                  {colVirtualizer.getVirtualItems().map((virtualCol) => {
                    const column = visibleColumns[virtualCol.index];
                    const originalColIndex = parseInt(
                      column.id.split("-")[1],
                    );
                    const diff = isRedlineView
                      ? redlineDiffs.columnTypeDiffs[originalColIndex]
                      : undefined;
                    const showInlineDiff =
                      isRedlineView && redlineMode === "inline" && diff;
                    const showHighlightDiff =
                      isRedlineView && redlineMode === "highlight" && diff;

                    const select = (
                      <div
                        key={`type-${column.id}`}
                        role="gridcell"
                        aria-colindex={virtualCol.index + 2}
                        className={cn(
                          "border-r border-b border-separator flex items-center bg-subtle",
                          showHighlightDiff && redlineHighlightRing,
                        )}
                        style={{
                          position: "absolute",
                          left: virtualCol.start,
                          width: virtualCol.size,
                          height: SUBHEADER_ROW_HEIGHT,
                          boxShadow: showHighlightDiff
                            ? getRedlineHighlightInsetShadow(workbookTheme)
                            : undefined,
                        }}
                      >
                        <DataTypeSelect
                          visibleIndex={virtualCol.index}
                          colIndex={originalColIndex}
                          value={
                            columnTypeData[originalColIndex] !== "blank"
                              ? columnTypeData[originalColIndex]
                              : undefined
                          }
                          isReadOnly={isReadOnly}
                          onChange={(col, val) => {
                            if (isReadOnly) return;
                            const prev = columnTypeData[col];
                            setColumnTypeData((d) => ({ ...d, [col]: val }));
                            if (prev !== val) {
                              record({
                                type: "columnType",
                                colIndex: col,
                                prev,
                                next: val,
                              });
                            }
                          }}
                        />
                        {showInlineDiff && diff && (
                          <div className="absolute inset-0 pointer-events-none bg-subtle px-2 py-0.5 flex flex-col justify-center text-[10px] leading-tight">
                            <DiffValueDisplay
                              diff={diff}
                              formatValue={formatColumnTypeDiffValue}
                            />
                          </div>
                        )}
                      </div>
                    );

                    return showHighlightDiff && diff ? (
                      <Tooltip key={`type-${column.id}`}>
                        <TooltipTrigger asChild>{select}</TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          <DiffValueDisplay
                            diff={diff}
                            formatValue={formatColumnTypeDiffValue}
                          />
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      select
                    );
                  })}
                </div>
              </div>
            </div>

            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const row = tableRows[virtualRow.index];
              if (!row) return null;
              const rowIndex = row.original.rowIndex;
              const currentRowHeight = rowHeights[rowIndex] ?? ROW_HEIGHT;
              const isCustomRowHeight = rowHeights[rowIndex] !== undefined;

              return (
                <div
                  key={row.id}
                  role="row"
                  aria-rowindex={virtualRow.index + 3}
                  className="flex"
                  style={{
                    position: "absolute",
                    top: virtualRow.start + TOTAL_HEADER_HEIGHT,
                    height: virtualRow.size,
                    width: totalColumnWidth + ROW_NUMBER_WIDTH,
                  }}
                >
                  <div
                    role="rowheader"
                    aria-colindex={1}
                    className="group/row-gutter sticky left-0 z-20 bg-background hover:bg-surface-hover border-r border-b border-separator flex items-center justify-center font-ui tabular-nums text-[11px] text-faint-foreground transition-colors select-none"
                    style={{
                      width: ROW_NUMBER_WIDTH,
                      minWidth: ROW_NUMBER_WIDTH,
                      height: virtualRow.size,
                    }}
                  >
                    {isRedlineView &&
                      redlineDiffs.changedRows.has(rowIndex) && (
                        <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-warning" />
                      )}
                    <span
                      className={cn(
                        "tabular-nums transition-opacity",
                        !isReadOnly &&
                          "group-hover/row-gutter:opacity-0 group-focus-within/row-gutter:opacity-0 group-has-[[data-state=open]]/row-gutter:opacity-0",
                      )}
                    >
                      {virtualRow.index + 1}
                    </span>
                    {!isReadOnly && (
                      <>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <WorkbookHeaderMenu
                            label={`Row ${virtualRow.index + 1} options`}
                            axis="row"
                            rowHeight={currentRowHeight}
                            isCustomHeight={isCustomRowHeight}
                            triggerClassName="opacity-0 transition-opacity group-hover/row-gutter:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                            onInsert={(after) =>
                              changeStructure("row", rowIndex, after)
                            }
                            onDelete={() =>
                              changeStructure("row", rowIndex, null)
                            }
                            onHeight={(reset) =>
                              reset
                                ? setRowHeight(rowIndex)
                                : setHeightEditor({
                                    row: rowIndex,
                                    value: String(currentRowHeight),
                                  })
                            }
                          />
                        </div>
                        <div
                          role="separator"
                          aria-orientation="horizontal"
                          aria-label={`Resize row ${virtualRow.index + 1}`}
                          className="group/row-resize absolute -bottom-1 left-0 z-20 flex h-2 w-full cursor-row-resize touch-none items-center"
                          onPointerDown={(event) =>
                            startRowResize(rowIndex, event)
                          }
                          onDoubleClick={() => setRowHeight(rowIndex)}
                        >
                          <span className="h-[2px] w-full bg-transparent transition-colors group-hover/row-resize:bg-foreground/30" />
                        </div>
                      </>
                    )}
                  </div>

                  <div
                    className="relative"
                    style={{
                      width: totalColumnWidth,
                      height: virtualRow.size,
                    }}
                  >
                    {colVirtualizer.getVirtualItems().map((virtualCol) => {
                      const column = visibleColumns[virtualCol.index];
                      const originalColIndex = parseInt(
                        column.id.split("-")[1],
                      );
                      const cellKey = `${rowIndex},${originalColIndex}`;
                      const format = resolveCellFormat(
                        cellKey,
                        cellData[cellKey] ?? "",
                        cellFormats[cellKey],
                      );
                      const isSelected = selectedCells.has(cellKey);
                      const diff = isRedlineView
                        ? redlineDiffs.cellDiffs[cellKey]
                        : undefined;
                      const isActiveDiffCell =
                        activeCell?.row === rowIndex &&
                        activeCell?.col === originalColIndex;
                      const showInlineDiff =
                        isRedlineView &&
                        redlineMode === "inline" &&
                        diff &&
                        !(isActiveDiffCell && !isReadOnly);
                      const showHighlightDiff =
                        isRedlineView && redlineMode === "highlight" && diff;

                      const resolvedBg = resolveWorkbookFillColor(
                        format?.bgColor,
                        workbookTheme,
                      );
                      const resolvedText = resolveWorkbookTextColor(
                        format?.textColor,
                        workbookTheme,
                      );

                      const cellValue =
                        editingCell === cellKey
                          ? editValue
                          : formatWorkbookValue(cellData[cellKey] ?? "", format);
                      const input = (
                        <textarea
                          rows={1}
                          wrap="off"
                          data-cell-key={cellKey}
                          tabIndex={cellKey === tabStopKey ? 0 : -1}
                          aria-label={`Row ${virtualRow.index + 1}, column ${virtualCol.index + 1}`}
                          readOnly={isReadOnly || editingCell !== cellKey}
                          onCompositionStart={() => {
                            composingRef.current = true;
                            startEdit(cellKey);
                          }}
                          onCompositionEnd={() => {
                            composingRef.current = false;
                          }}
                          className={cn(
                            "w-full resize-none border-0 bg-transparent outline-none px-3 text-[12.5px] leading-[1.45]",
                            showInlineDiff && "caret-transparent",
                            editingCell !== cellKey
                              ? "caret-transparent cursor-default select-none overflow-hidden"
                              : "cursor-text overflow-auto",
                          )}
                          style={{
                            height: Math.min(
                              virtualRow.size - 4,
                              Math.ceil((format.fontSize ?? 13) * 1.45) *
                                cellValue.split("\n").length,
                            ),
                            flexShrink: 0,
                            backgroundColor: "transparent",
                            fontWeight: format?.bold ? "bold" : undefined,
                            fontStyle: format?.italic ? "italic" : undefined,
                            textDecoration: format?.underline
                              ? "underline"
                              : undefined,
                            fontSize: format?.fontSize,
                            textAlign: format?.alignment,
                            color: showInlineDiff || editingCell !== cellKey
                              ? "transparent"
                              : resolvedText || "inherit",
                            caretColor: showInlineDiff
                              ? "transparent"
                              : undefined,
                          }}
                          value={cellValue}
                          onChange={(e) => {
                            if (isReadOnly) return;
                            startEdit(cellKey);
                            cellDraftRef.current[cellKey] = e.target.value;
                            setEditValue(e.target.value);
                          }}
                          onContextMenu={(e) => {
                            if (e.ctrlKey || e.metaKey) e.preventDefault();
                          }}
                          onFocus={() => {
                            setActiveCell({
                              row: rowIndex,
                              col: originalColIndex,
                            });
                          }}
                          onBlur={() => {
                            if (editingCellRef.current === cellKey)
                              finishEdit();
                          }}
                          onKeyDown={(e) => {
                            if (
                              e.nativeEvent.isComposing ||
                              composingRef.current
                            )
                              return;
                            if (e.keyCode === 229 || e.key === "Process") {
                              if (editingCellRef.current !== cellKey)
                                startEdit(cellKey, "");
                              return;
                            }
                            const editing =
                              editingCellRef.current === cellKey;
                            if (e.key === "Escape" && editing) {
                              e.preventDefault();
                              finishEdit(true);
                              return;
                            }
                            if (e.key === "F2") {
                              e.preventDefault();
                              startEdit(cellKey);
                              return;
                            }
                            if (
                              e.key === "Enter" ||
                              (e.key === "Tab" && editing)
                            ) {
                              e.preventDefault();
                              finishEdit();
                              let r = virtualRow.index;
                              let c = virtualCol.index;
                              const step = e.shiftKey ? -1 : 1;
                              if (e.key === "Enter") r += step;
                              else {
                                c += step;
                                if (
                                  c >= visibleColumns.length &&
                                  r < tableRows.length - 1
                                ) {
                                  c = 0;
                                  r++;
                                } else if (c < 0 && r > 0) {
                                  c = visibleColumns.length - 1;
                                  r--;
                                }
                              }
                              focusVisualCell(r, c);
                              return;
                            }
                            if (editing) return;
                            if (
                              [
                                "ArrowUp",
                                "ArrowDown",
                                "ArrowLeft",
                                "ArrowRight",
                              ].includes(e.key) &&
                              !e.ctrlKey &&
                              !e.metaKey &&
                              !e.altKey
                            ) {
                              e.preventDefault();
                              focusVisualCell(
                                virtualRow.index +
                                  (e.key === "ArrowUp"
                                    ? -1
                                    : e.key === "ArrowDown"
                                      ? 1
                                      : 0),
                                virtualCol.index +
                                  (e.key === "ArrowLeft"
                                    ? -1
                                    : e.key === "ArrowRight"
                                      ? 1
                                      : 0),
                                e.shiftKey,
                              );
                              return;
                            }
                            if (isReadOnly || isSavePending?.()) return;
                            if (e.key === "Delete" || e.key === "Backspace") {
                              e.preventDefault();
                              const keys = selectionKeys.filter((key) => {
                                const [r, c] = key.split(",").map(Number);
                                return (
                                  rowPositions.has(r) && colPositions.has(c)
                                );
                              });
                              applyValues(
                                Object.fromEntries(
                                  keys.map((key) => [key, ""]),
                                ),
                              );
                            } else if (
                              e.key.length === 1 &&
                              !e.ctrlKey &&
                              !e.metaKey &&
                              !e.altKey
                            ) {
                              e.preventDefault();
                              startEdit(cellKey, e.key);
                            }
                          }}
                          onPaste={(e) =>
                            handlePaste(e, virtualRow.index, virtualCol.index)
                          }
                        />
                      );

                      const isActiveSearchMatch =
                        activeSearchKey === cellKey &&
                        searchMatchKeys.has(cellKey);

                      return (
                        <div
                          key={`${rowIndex}-${column.id}`}
                          role="gridcell"
                          aria-colindex={virtualCol.index + 2}
                          style={{
                            position: "absolute",
                            left: virtualCol.start,
                            width: virtualCol.size,
                            height: virtualRow.size,
                            backgroundColor:
                              resolvedBg || "var(--background)",
                            backgroundImage: searchMatchKeys.has(cellKey)
                              ? "linear-gradient(rgb(250 204 21 / 0.24), rgb(250 204 21 / 0.24))"
                              : undefined,
                            boxShadow: showHighlightDiff
                              ? getRedlineHighlightInsetShadow(workbookTheme)
                              : isActiveSearchMatch
                                ? "inset 0 0 0 1.5px var(--warning)"
                                : undefined,
                            justifyContent:
                              format.verticalAlignment === "top"
                                ? "flex-start"
                                : format.verticalAlignment === "bottom"
                                  ? "flex-end"
                                  : "center",
                            paddingBlock: 2,
                          }}
                          className={cn(
                            "relative flex flex-col border-r border-b border-separator cursor-default",
                            editingCell === cellKey
                              ? "touch-auto"
                              : "touch-none",
                            showHighlightDiff && redlineHighlightBorder,
                            !selectionBounds &&
                              isSelected &&
                              "after:pointer-events-none after:absolute after:-top-px after:-left-px after:right-0 after:bottom-0 after:z-[5] after:border-[1.5px] after:border-foreground after:bg-foreground/[0.04]",
                          )}
                          onPointerDown={(event) =>
                            handleCellPointerDown(
                              virtualRow.index,
                              virtualCol.index,
                              event,
                            )
                          }
                          onDoubleClick={() => startEdit(cellKey)}
                        >
                          {showHighlightDiff ? (
                            <Tooltip>
                              <TooltipTrigger asChild>{input}</TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">
                                <DiffValueDisplay
                                  diff={diff}
                                  formatValue={formatDiffValue}
                                />
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            input
                          )}

                          {editingCell !== cellKey && !showInlineDiff && (
                            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 inset-y-0.5 flex flex-col overflow-hidden px-3 text-[12.5px] leading-[1.45]"
                              style={{ color: resolvedText || "inherit", fontSize: format.fontSize, fontWeight: format.bold ? "bold" : undefined, fontStyle: format.italic ? "italic" : undefined,
                                justifyContent: format.verticalAlignment === "top" ? "flex-start" : format.verticalAlignment === "bottom" ? "safe flex-end" : "safe center" }}>
                              <div className="shrink-0">
                                {cellValue.split("\n").map((line, index) => <div key={index} className="flex whitespace-pre" style={{ minHeight: "1.45em", justifyContent: format.alignment === "right" ? "flex-end" : format.alignment === "center" ? "center" : "flex-start" }}>
                                  <span className="shrink-0" style={{ textDecoration: format.underline ? "underline" : undefined }}>{line || "\u00a0"}</span>
                                </div>)}
                              </div>
                            </div>
                          )}

                          {showInlineDiff && diff && (
                            <div className="absolute inset-0 pointer-events-none px-3 py-1 flex flex-col justify-center gap-0.5 text-[10px]">
                              <DiffValueDisplay
                                diff={diff}
                                formatValue={formatDiffValue}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {fillPreviewRect && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-[10] border-[1.5px] border-dashed border-foreground/70 bg-foreground/[0.05] dark:bg-foreground/[0.08]"
                style={{
                  left: fillPreviewRect.left,
                  top: fillPreviewRect.top,
                  width: fillPreviewRect.width,
                  height: fillPreviewRect.height,
                }}
              />
            )}

            {selectionRect && (
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute z-[12] border-[1.5px] border-foreground",
                  editingCell
                    ? "bg-transparent shadow-[0_0_0_3px_rgb(23_23_23/0.06)] dark:shadow-[0_0_0_3px_rgb(255_255_255/0.08)]"
                    : selectionRect.isSingle
                      ? "bg-foreground/[0.03] dark:bg-foreground/[0.05]"
                      : "bg-foreground/[0.045] dark:bg-foreground/[0.06]",
                )}
                style={{
                  left: selectionRect.left,
                  top: selectionRect.top,
                  width: selectionRect.width,
                  height: selectionRect.height,
                }}
              >
                {!isReadOnly && !editingCell && selectionBounds && (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Drag to autofill selected cells"
                    title="Drag down or right to fill"
                    className="pointer-events-auto absolute -bottom-[4px] -right-[4px] z-[15] size-[7px] touch-none cursor-crosshair rounded-full border-[1.5px] border-background bg-foreground shadow-[0_1px_2px_rgb(0_0_0/0.18)] transition-transform duration-150 hover:scale-125"
                    onDoubleClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => {
                      if (e.button !== 0 || isSavePending?.()) return;
                      e.preventDefault();
                      e.stopPropagation();
                      finishEdit();
                      fillContextRef.current = {
                        pointerId: e.pointerId,
                        rows: tableRows.map((row) => row.original.rowIndex),
                        cols: visibleColumns.map((col) =>
                          Number(col.id.split("-")[1]),
                        ),
                        values: cellDataRef.current,
                        widths: columnSizes,
                        offsets: rowOffsets,
                      };
                      setFillSource(selectionBounds);
                      setFillPreview(selectionBounds);
                    }}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </DndContext>

      <Dialog
        open={!!heightEditor}
        onOpenChange={(open) => {
          if (!open) setHeightEditor(null);
        }}
      >
        <AppDialogContent
          title="Row height"
          description="Set a height from 24 to 300 pixels. Default is 38."
          size="sm"
          secondaryAction={{
            label: "Cancel",
            onClick: () => setHeightEditor(null),
          }}
          primaryAction={{
            label: "Set row height",
            form: "workbook-row-height-form",
            type: "submit",
            disabled:
              !heightEditor ||
              !Number.isFinite(Number(heightEditor.value)) ||
              Number(heightEditor.value) < 24 ||
              Number(heightEditor.value) > 300,
          }}
        >
          <form
            id="workbook-row-height-form"
            className="grid gap-2 p-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (heightEditor)
                setRowHeight(heightEditor.row, Number(heightEditor.value));
              setHeightEditor(null);
            }}
          >
            <Label htmlFor="workbook-row-height">Height in pixels</Label>
            <Input
              id="workbook-row-height"
              type="number"
              min={24}
              max={300}
              value={heightEditor?.value ?? ""}
              onChange={(event) =>
                setHeightEditor(
                  (state) => state && { ...state, value: event.target.value },
                )
              }
            />
          </form>
        </AppDialogContent>
      </Dialog>

      <Dialog open={!!importLayout} onOpenChange={(open) => { if (!open) setImportLayout(null); }}>
        <AppDialogContent title="Import sheet layouts" description="Choose how each sheet stores its headers." size="md"
          primaryAction={{ label: "Import workbook", onClick: () => { if (!importLayout) return; const { file, sheets } = importLayout; setImportLayout(null); void processImport(file, Object.fromEntries(sheets.map((sheet) => [sheet.name, sheet.offset]))); } }}
          secondaryAction={{ label: "Cancel", onClick: () => setImportLayout(null) }}>
          <div className="space-y-4 p-5">
            <p className="text-body-s text-muted-foreground">Raw cells keeps every row. For older Uprevit exports, choose the header layout explicitly. Each sheet supports 5,000 data rows and 150 columns; the workbook supports 750,000 data cells and 5 MiB.</p>
            {importLayout?.sheets.map((sheet, index) => <div key={sheet.name} className="space-y-2 rounded-[10px] border border-stroke-primary bg-subtle p-3">
              <Label htmlFor={`import-layout-${index}`} className="text-label font-medium">{sheet.name}</Label>
              <Select value={String(sheet.offset)} onValueChange={(value) => setImportLayout((current) => current && ({ ...current, sheets: current.sheets.map((item, at) => at === index ? { ...item, offset: Number(value) } : item) }))}>
                <SelectTrigger id={`import-layout-${index}`} className="h-8 rounded-sm border-border bg-card text-body-s shadow-none dark:border-edge-2 dark:bg-surface-2"><SelectValue /></SelectTrigger>
                <SelectContent className="rounded-xl border-0 p-1.5 shadow-[0_0_0_1px_var(--stroke-primary),0_12px_32px_rgb(0_0_0/0.1)] dark:shadow-[0_0_0_1px_var(--edge-2),0_12px_32px_rgb(0_0_0/0.5)]">
                  <SelectItem value="0" className="rounded-md text-body-s focus:bg-surface-hover focus:text-foreground">Raw cells — keep all rows</SelectItem>
                  <SelectItem value="1" className="rounded-md text-body-s focus:bg-surface-hover focus:text-foreground">First row contains column names</SelectItem>
                  <SelectItem value="2" className="rounded-md text-body-s focus:bg-surface-hover focus:text-foreground">First two rows contain names and classifications</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-[11.5px] text-muted-foreground">{sheet.rows.toLocaleString()} file rows; {Math.max(0, sheet.rows - sheet.offset).toLocaleString()} data rows. {sheet.known ? "Uprevit layout detected." : "Header styling and sizing are retained for export."}</p>
            </div>)}
          </div>
        </AppDialogContent>
      </Dialog>
      <ConfirmFileImportAlertDialog
        open={showImportConfirm}
        onOpenChange={setShowImportConfirm}
        onConfirm={handleImportConfirm}
        onCancel={() => (pendingFileRef.current = null)}
      />

      <FindReplaceDialog
        open={showFindReplace}
        onOpenChange={setShowFindReplace}
        cellData={cellData}
        onReplace={handleFindReplace}
      />
    </div>
  );
}

export { ProductWorkbookSheets as ProductSpecificationDataTable } from "./ProductWorkbookSheets";
