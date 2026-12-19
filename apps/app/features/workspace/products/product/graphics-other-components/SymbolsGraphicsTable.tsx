"use client";

import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  PaginationState,
  Row,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { Fragment, ReactNode, useMemo, useState } from "react";

import { Button } from "@uprevit/ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@uprevit/ui/components/ui/table";
import { WorkspaceListControls } from "@/components/table/WorkspaceListControls";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import ShowOrHideTableColumnsDropdown from "@/features/workspace/common/ShowOrHideTableColumnsDropdown";
import type { ListFilter, ListFilterColumn } from "@/lib/workspace-list-query";
import { advancedFilterFn } from "@/lib/table-filters";
import { ProductImageFrame } from "../ProductImageFrame";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  Delete02Icon,
  MoreHorizontalIcon,
  PropertyEditIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import {
  WORKSPACE_PANEL_CLASS,
  WorkspaceSortableHeader,
  WorkspaceTableSearchInput,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  PRODUCT_TABLE_CELL_CLASS,
  PRODUCT_TABLE_HEAD_CLASS,
  PRODUCT_TABLE_HEAD_ROW_CLASS,
  PRODUCT_TABLE_HEADER_CLASS,
  PRODUCT_TABLE_ROW_CLASS,
  PRODUCT_TABLE_TOOLBAR_CLASS,
  ProductCardEmptyState,
  ProductChip,
} from "../ProductTabPrimitives";
import { Icon } from "@uprevit/ui/components/common/Icon";
import type { DiffItem } from "@/utils/deepDiff";
import { cn } from "@uprevit/ui/lib/utils";
import { RedlineStatusBadge } from "@/components/common/RedlineBadge";
import { RedlineCell } from "@/components/common/RedlineCell";
import {
  redlineCardAdded,
  redlineCardModified,
  redlineCardRemoved,
  redlineChipAdded,
  redlineChipRemoved,
} from "@/utils/redlineStyles";

const THUMB_CLASS = "size-10 rounded-lg border-stroke-primary";
const EMPTY_VALUE = <span className="text-[12.5px] text-faint-foreground">—</span>;

export type SymbolsGraphicsTableItem = {
  id: string;
  componentName: string;
  componentImage: string;
  key?: string;
  _redlineStatus?: "added" | "removed" | "modified" | "unchanged";
  _redlineDiffs?: DiffItem[];
  _redlineId?: string;
  _redlineBaseImage?: string;
};

type RenderDialog<TItem> = (
  item: TItem,
  open: boolean,
  onOpenChange: (open: boolean) => void,
) => ReactNode;

type TableMeta = {
  isContentLocked?: boolean;
  isRedlineView?: boolean;
  getFieldDiff?: (
    row: SymbolsGraphicsTableItem,
    field: string,
    value?: unknown,
  ) => DiffItem | null;
  getRowStatus?: (
    row: SymbolsGraphicsTableItem,
  ) => "added" | "removed" | "modified" | null;
  renderEditDialog?: RenderDialog<SymbolsGraphicsTableItem>;
  renderDeleteDialog?: RenderDialog<SymbolsGraphicsTableItem>;
};

export const getPersistentItemId = (item: SymbolsGraphicsTableItem): string =>
  item._redlineId || item.id || item.componentName;

export const getRedlineImagePresentation = (
  row: SymbolsGraphicsTableItem,
  meta?: TableMeta,
) => {
  const image =
    typeof row.componentImage === "string" ? row.componentImage.trim() : "";
  const rowStatus = meta?.getRowStatus?.(row);
  const diff = meta?.isRedlineView
    ? (meta.getFieldDiff?.(row, "componentImage", row.componentImage) ??
      row._redlineDiffs?.find((d) => d.path === "image") ??
      null)
    : null;
  const oldImage =
    row._redlineBaseImage ||
    (typeof diff?.old_value === "string" ? diff.old_value.trim() : "");
  const newImage =
    typeof diff?.new_value === "string" ? diff.new_value.trim() : "";

  if (rowStatus === "added") {
    return {
      src: image || newImage,
      badge: "NEW" as const,
      frameClassName: "border-diff-added/40",
      imageClassName: undefined,
    };
  }

  if (rowStatus === "removed") {
    return {
      src: image || oldImage,
      badge: "DEL" as const,
      frameClassName: "border-diff-removed/40",
      imageClassName: "opacity-70",
    };
  }

  if (diff?.status === "added") {
    return {
      src: image || newImage,
      badge: "NEW" as const,
      frameClassName: "border-diff-added/40",
      imageClassName: undefined,
    };
  }

  if (diff?.status === "removed") {
    return {
      src: oldImage,
      badge: "DEL" as const,
      frameClassName: "border-diff-removed/40",
      imageClassName: "opacity-70",
    };
  }

  if (diff?.status === "modified") {
    const modifiedImage = image || newImage || oldImage;
    const imageWasRemoved = !image && !newImage && Boolean(oldImage);
    return {
      src: modifiedImage,
      badge: "MOD" as const,
      frameClassName: "border-diff-previous/40",
      imageClassName: imageWasRemoved ? "opacity-70" : undefined,
    };
  }

  return {
    src: image,
    frameClassName: undefined as string | undefined,
    imageClassName: undefined as string | undefined,
  };
};

const getMeta = (table: { options: { meta?: unknown } }) =>
  table.options.meta as TableMeta | undefined;

export const graphicsImageColumn = <
  TItem extends SymbolsGraphicsTableItem,
>(): ColumnDef<TItem> => ({
  accessorKey: "componentImage",
  meta: { label: "Image" },
  enableGlobalFilter: false,
  header: () => (
    <div className="flex h-9 items-center text-label leading-4 font-medium text-muted-foreground">
      Image
    </div>
  ),
  cell: ({ row, table }) => {
    const imagePresentation = getRedlineImagePresentation(
      row.original,
      getMeta(table),
    );

    if (imagePresentation.badge && imagePresentation.src) {
      return (
        <div className="flex flex-col gap-1">
          <span
            className={`text-[9px] font-medium ${
              imagePresentation.badge === "NEW"
                ? "text-diff-added"
                : imagePresentation.badge === "DEL"
                  ? "text-diff-removed"
                  : "text-diff-previous"
            }`}
          >
            {imagePresentation.badge}
          </span>
          <ProductImageFrame
            src={imagePresentation.src}
            alt={row.original.componentName}
            frameClassName={cn(THUMB_CLASS, imagePresentation.frameClassName)}
            imageClassName={imagePresentation.imageClassName}
          />
        </div>
      );
    }

    return (
      <ProductImageFrame
        src={imagePresentation.src || undefined}
        alt={row.original.componentName}
        frameClassName={THUMB_CLASS}
      />
    );
  },
  size: 76,
});

export const graphicsNameColumn = <TItem extends SymbolsGraphicsTableItem>(
  label: string,
  getSubtitle?: (item: TItem) => string | undefined,
  accessorKey = "componentName",
  diffField = "text",
): ColumnDef<TItem> =>
  ({
    accessorKey,
    enableSorting: true,
    meta: { label },
    header: ({ column }) => <WorkspaceSortableHeader column={column} title={label} />,
    cell: ({ row, table }) => {
      const meta = getMeta(table);
      const value = row.getValue(accessorKey);
      const diff = meta?.isRedlineView
        ? meta.getFieldDiff?.(row.original, diffField, value)
        : null;
      const subtitle = getSubtitle?.(row.original);
      return (
        <div className="flex min-w-0 flex-col gap-px">
          {diff ? (
            <RedlineCell
              value={value}
              diff={diff}
              formatFn={(v) => (
                <span className="text-[13px] leading-4 font-medium">
                  {typeof v === "string" ? v : String(v ?? "")}
                </span>
              )}
            />
          ) : (
            <span className="truncate text-[13px] leading-4 font-medium text-foreground">
              {value as ReactNode}
            </span>
          )}
          {subtitle ? (
            <span className="truncate text-[11.5px] leading-[14px] text-muted-foreground">
              {subtitle}
            </span>
          ) : null}
        </div>
      );
    },
  }) as ColumnDef<TItem>;

export const graphicsDescriptionColumn = <
  TItem extends SymbolsGraphicsTableItem,
>(
  label: string,
  accessorKey = "componentDescription",
  diffField = "description",
): ColumnDef<TItem> =>
  ({
    accessorKey,
    enableSorting: true,
    meta: { label },
    header: ({ column }) => <WorkspaceSortableHeader column={column} title={label} />,
    cell: ({ row, table }) => {
      const meta = getMeta(table);
      const value = row.getValue(accessorKey);
      const diff = meta?.isRedlineView
        ? meta.getFieldDiff?.(row.original, diffField, value)
        : null;
      return diff ? (
        <RedlineCell
          value={value}
          diff={diff}
          formatFn={(v) => (
            <div className="line-clamp-2 text-[12.5px] leading-[18px] whitespace-pre-line">
              {typeof v === "string" ? v : v != null ? String(v) : "—"}
            </div>
          )}
        />
      ) : value ? (
        <div className="line-clamp-2 text-[12.5px] leading-[18px] whitespace-pre-line text-fg-secondary">
          {value as ReactNode}
        </div>
      ) : (
        EMPTY_VALUE
      );
    },
  }) as ColumnDef<TItem>;

export const graphicsPresenceColumn = <
  TItem extends SymbolsGraphicsTableItem,
>(
  label: string,
  accessorKey: "presentOnLabels" | "symbolsTextPresent",
): ColumnDef<TItem> =>
  ({
    accessorKey,
    enableSorting: true,
    meta: { label },
    header: ({ column }) => <WorkspaceSortableHeader column={column} title={label} />,
    cell: ({ row, table }) => {
      const meta = getMeta(table);
      const labels = row.getValue(accessorKey) as string[];

      let addedLabels: string[] = [];
      let removedLabels: string[] = [];
      if (meta?.isRedlineView) {
        const rowStatus = row.original._redlineStatus;
        const rowDiffs = row.original._redlineDiffs ?? [];
        if (rowStatus === "added") {
          addedLabels = labels;
        } else if (rowStatus === "removed") {
          removedLabels = labels;
        } else {
          const labelDiffs = rowDiffs.filter((d) =>
            d.path.startsWith("label_presence"),
          );
          addedLabels = labelDiffs
            .filter(
              (d) =>
                (d.status === "added" || d.status === "modified") &&
                d.new_value,
            )
            .map((d) => d.new_value as string);
          removedLabels = labelDiffs
            .filter(
              (d) =>
                (d.status === "removed" || d.status === "modified") &&
                d.old_value,
            )
            .map((d) => d.old_value as string);
        }
      }

      const displayLabels = meta?.isRedlineView
        ? [
            ...labels,
            ...addedLabels.filter((l) => !labels.includes(l)),
            ...removedLabels.filter((l) => !labels.includes(l)),
          ]
        : labels;

      return (
        <div className="flex flex-wrap gap-[5px]">
          {displayLabels && displayLabels.length > 0 ? (
            displayLabels.map((label, index) => {
              const isNewlyAdded = addedLabels.includes(label);
              const isRemoved = removedLabels.includes(label);
              return (
                <ProductChip
                  key={index}
                  className={cn(
                    isNewlyAdded && redlineChipAdded,
                    isRemoved && redlineChipRemoved,
                  )}
                >
                  {label}
                </ProductChip>
              );
            })
          ) : (
            EMPTY_VALUE
          )}
        </div>
      );
    },
  }) as ColumnDef<TItem>;

export const graphicsYesNoColumn = <TItem extends SymbolsGraphicsTableItem>(
  label: string,
  accessorKey = "textPresent",
  diffField = "text_present",
): ColumnDef<TItem> =>
  ({
    accessorKey,
    enableSorting: true,
    meta: { label },
    header: ({ column }) => <WorkspaceSortableHeader column={column} title={label} />,
    cell: ({ row, table }) => {
      const meta = getMeta(table);
      const value = row.getValue(accessorKey);
      const diff = meta?.isRedlineView
        ? meta.getFieldDiff?.(row.original, diffField, value)
        : null;

      if (diff) {
        return (
          <RedlineCell
            value={value}
            diff={diff}
            formatFn={(v, state) => (
              <YesNoChip
                value={Boolean(v)}
                className={cn(
                  state === "new" && redlineChipAdded,
                  state === "old" && redlineChipRemoved,
                )}
              />
            )}
          />
        );
      }

      return <YesNoChip value={Boolean(value)} />;
    },
    size: 150,
  }) as ColumnDef<TItem>;

export const graphicsCountColumn = <TItem extends SymbolsGraphicsTableItem>(
  label: string,
  accessorKey = "count",
  diffField = "count",
): ColumnDef<TItem> =>
  ({
    accessorKey,
    enableSorting: true,
    meta: { label },
    header: ({ column }) => <WorkspaceSortableHeader column={column} title={label} />,
    cell: ({ row, table }) => {
      const meta = getMeta(table);
      const count = row.getValue(accessorKey) as number;
      const diff = meta?.isRedlineView
        ? meta.getFieldDiff?.(row.original, diffField, count)
        : null;
      const displayCount = count ?? 1;

      return diff ? (
        <RedlineCell
          value={displayCount}
          diff={diff}
          formatFn={(v) => (
            <span className="text-[13px] font-medium tabular-nums">
              {typeof v === "string" ? v : String(v ?? "")}
            </span>
          )}
        />
      ) : (
        <span className="text-[13px] font-medium tabular-nums">{displayCount}</span>
      );
    },
    size: 100,
  }) as ColumnDef<TItem>;

function YesNoChip({ value, className }: { value: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center rounded-sm border px-[9px] text-label leading-4 font-medium",
        value
          ? "border-foreground bg-foreground text-background"
          : "border-stroke-primary bg-background text-foreground",
        className,
      )}
    >
      {value ? "Yes" : "No"}
    </span>
  );
}

const expanderColumn: ColumnDef<SymbolsGraphicsTableItem> = {
  id: "expander",
  enableHiding: false,
  meta: { label: "Expand" },
  header: () => null,
  cell: ({ row }) =>
    row.getCanExpand() ? (
      <Button
        className="size-[18px] text-faint-foreground shadow-none hover:text-foreground"
        onClick={row.getToggleExpandedHandler()}
        aria-expanded={row.getIsExpanded()}
        aria-label={
          row.getIsExpanded()
            ? `Collapse details for ${row.original.componentName}`
            : `Expand details for ${row.original.componentName}`
        }
        size="icon"
        variant="ghost"
      >
        <Icon
          icon={row.getIsExpanded() ? ArrowDown01Icon : ArrowRight01Icon}
          size={12}
          strokeWidth={2}
        />
      </Button>
    ) : undefined,
  size: 34,
};

const actionsColumn: ColumnDef<SymbolsGraphicsTableItem> = {
  id: "actions",
  meta: { label: "Actions" },
  header: () => <span className="sr-only">Actions</span>,
  cell: ({ row, table }) => <RowActions row={row} meta={getMeta(table)} />,
  size: 48,
  enableHiding: false,
};

export default function SymbolsGraphicsTable<
  TItem extends SymbolsGraphicsTableItem,
>({
  itemLabel,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  data,
  columns,
  filterColumns,
  isContentLocked = false,
  isRedlineView = false,
  renderEditDialog,
  renderDeleteDialog,
}: {
  itemLabel: { singular: string; plural: string };
  emptyIcon: IconSvgElement;
  emptyTitle: string;
  emptyDescription: string;
  data?: TItem[];
  columns: ColumnDef<TItem>[];
  filterColumns: ListFilterColumn[];
  isContentLocked?: boolean;
  isRedlineView?: boolean;
  renderEditDialog: RenderDialog<TItem>;
  renderDeleteDialog: RenderDialog<TItem>;
}) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<SortingState>([
    { id: "componentName", desc: false },
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [filters, setFilters] = useState<ListFilter[]>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState("");

  const hasExpandableRows = useMemo(
    () => (data ?? []).some((item) => Boolean(item.componentImage?.trim())),
    [data],
  );

  const allColumns = useMemo(
    () => [
      ...(hasExpandableRows ? [expanderColumn as ColumnDef<TItem>] : []),
      ...columns,
      actionsColumn as ColumnDef<TItem>,
    ],
    [columns, hasExpandableRows],
  );

  const getRowStatus = (row: SymbolsGraphicsTableItem) => {
    if (!isRedlineView) return null;
    const status = row._redlineStatus;
    if (!status || status === "unchanged") return null;
    return status === "modified" ? "modified" : status;
  };

  const getFieldDiff = (
    row: SymbolsGraphicsTableItem,
    field: string,
    value?: unknown,
  ) => {
    if (!isRedlineView) return null;
    const status = row._redlineStatus;
    const rawValue = value ?? (row as Record<string, unknown>)[field];
    if (status === "added") {
      return {
        path: field,
        status: "added",
        old_value: null,
        new_value: rawValue,
      } as DiffItem;
    }
    if (status === "removed") {
      return {
        path: field,
        status: "removed",
        old_value: rawValue,
        new_value: null,
      } as DiffItem;
    }
    return row._redlineDiffs?.find((d) => d.path === field) ?? null;
  };

  const meta: TableMeta = {
    isContentLocked,
    isRedlineView,
    getFieldDiff,
    getRowStatus,
    renderEditDialog: renderEditDialog as RenderDialog<SymbolsGraphicsTableItem>,
    renderDeleteDialog:
      renderDeleteDialog as RenderDialog<SymbolsGraphicsTableItem>,
  };

  const table = useReactTable({
    data: data || [],
    columns: allColumns,
    getRowId: (originalRow) => getPersistentItemId(originalRow),
    getRowCanExpand: (row) => Boolean(row.original.componentImage?.trim()),
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    enableSortingRemoval: false,
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    defaultColumn: { filterFn: advancedFilterFn<TItem>() },
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    state: { sorting, pagination, columnFilters, columnVisibility, globalFilter },
    meta,
  });

  const handleApplyFilters = (nextFilters: ListFilter[]) => {
    setFilters(nextFilters);
    setColumnFilters(
      nextFilters.map((filter) => ({
        id: filter.field,
        value: {
          operator: filter.operator,
          value: filter.value ?? "",
        },
      })),
    );
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  };

  const handleClearFilters = () => {
    setFilters([]);
    setColumnFilters([]);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  };

  const filteredRowCount = table.getFilteredRowModel().rows.length;
  const pageCount = Math.max(1, table.getPageCount());
  const currentPage = pagination.pageIndex + 1;

  const isFiltered = Boolean(globalFilter || filters.length);

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
      <div className={PRODUCT_TABLE_TOOLBAR_CLASS}>
        <div className="flex items-center gap-2">
          <WorkspaceTableSearchInput
            value={globalFilter}
            onChange={(value) => {
              setGlobalFilter(value);
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
            placeholder={`Search ${itemLabel.plural}`}
            matchCount={globalFilter ? filteredRowCount : undefined}
          />
          <WorkspaceListControls
            filters={filters}
            filterColumns={filterColumns}
            onApplyFilters={handleApplyFilters}
            onClearFilters={handleClearFilters}
            tooltip={`Filter ${itemLabel.plural}`}
          />
        </div>
        <ShowOrHideTableColumnsDropdown table={table} />
      </div>

      <div className="overflow-x-auto">
        <Table className="w-full table-fixed">
          <TableHeader className={PRODUCT_TABLE_HEADER_CLASS}>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className={PRODUCT_TABLE_HEAD_ROW_CLASS}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    style={{
                      width:
                        header.column.columnDef.size === undefined
                          ? undefined
                          : header.getSize(),
                    }}
                    className={PRODUCT_TABLE_HEAD_CLASS}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => {
                const rowStatus = getRowStatus(row.original);
                const itemId = getPersistentItemId(row.original);
                const imagePresentation = row.getIsExpanded()
                  ? getRedlineImagePresentation(row.original, meta)
                  : null;

                return (
                  <Fragment key={itemId}>
                    <TableRow
                      className={cn(
                        PRODUCT_TABLE_ROW_CLASS,
                        "h-[60px]",
                        rowStatus === "added" && redlineCardAdded,
                        rowStatus === "removed" && redlineCardRemoved,
                        rowStatus === "modified" && redlineCardModified,
                      )}
                    >
                      {row.getVisibleCells().map((cell, cellIdx) => (
                        <TableCell key={cell.id} className={PRODUCT_TABLE_CELL_CLASS}>
                          <div className="flex items-center gap-2">
                            {cellIdx === 0 && (
                              <RedlineStatusBadge status={rowStatus} inline className="rounded-full" />
                            )}
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </div>
                        </TableCell>
                      ))}
                    </TableRow>

                    {imagePresentation && (
                      <TableRow className="border-b border-separator bg-subtle hover:bg-subtle">
                        <TableCell colSpan={row.getVisibleCells().length}>
                          <div className="flex flex-col items-center py-2">
                            <ProductImageFrame
                              src={imagePresentation.src || undefined}
                              alt={row.original.componentName}
                              variant="preview"
                              frameClassName={cn("border-stroke-primary bg-card", imagePresentation.frameClassName)}
                              imageClassName={imagePresentation.imageClassName}
                              priority
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={table.getVisibleLeafColumns().length} className="p-0">
                  <ProductCardEmptyState
                    icon={emptyIcon}
                    title={isFiltered ? `No matching ${itemLabel.plural}` : emptyTitle}
                    description={
                      isFiltered ? "Try adjusting your search or filters." : emptyDescription
                    }
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {data?.length ? (
        <WorkspaceListPagination
          pagination={{
            currentPage,
            totalPages: pageCount,
            totalCount: filteredRowCount,
            limit: pagination.pageSize,
            hasNextPage: table.getCanNextPage(),
            hasPrevPage: table.getCanPreviousPage(),
          }}
          onPageChange={(page) => table.setPageIndex(page - 1)}
          itemLabel={itemLabel}
        />
      ) : null}
    </section>
  );
}

function RowActions({
  row,
  meta,
}: {
  row: Row<SymbolsGraphicsTableItem>;
  meta?: TableMeta;
}) {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const item = row.original;
  const actionsDisabled =
    meta?.isContentLocked || item._redlineStatus === "removed";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            className="size-7 rounded-sm text-muted-foreground shadow-none hover:bg-muted hover:text-foreground data-[state=open]:bg-muted"
            aria-label="More actions"
            disabled={actionsDisabled}
          >
            <Icon icon={MoreHorizontalIcon} size={16} strokeWidth={2} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem
              disabled={actionsDisabled}
              onSelect={() => setTimeout(() => setShowEditDialog(true), 100)}
            >
              <Icon icon={PropertyEditIcon} />
              <span>Edit</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={actionsDisabled}
            onSelect={() => setTimeout(() => setShowDeleteDialog(true), 100)}
            className="text-destructive focus:text-destructive"
          >
            <Icon icon={Delete02Icon} className="text-destructive" />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {meta?.renderEditDialog?.(item, showEditDialog, setShowEditDialog)}
      {meta?.renderDeleteDialog?.(item, showDeleteDialog, setShowDeleteDialog)}
    </>
  );
}
