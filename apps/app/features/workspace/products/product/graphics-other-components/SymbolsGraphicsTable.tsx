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
import {
  ProductRedlineChips,
  ProductRedlineImage,
  REDLINE_IMAGE_COLUMN_WIDTH,
} from "../ProductRedlineCells";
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
} from "../ProductTabPrimitives";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { RedlineTag } from "@/components/common/RedlineTag";
import { RedlineValue } from "@/components/common/RedlineValue";
import { getRedlineFieldDiff, type WithRedlineMeta } from "@/utils/redlineArray";
import {
  getRedlineMark,
  getRedlineStatusClass,
  REDLINE_TINT_CLASS,
} from "@/utils/redlineStyles";

const THUMB_CLASS = "size-10 rounded-lg border-stroke-primary";
const EMPTY_VALUE = <span className="text-[12.5px] text-faint-foreground">—</span>;

export type SymbolsGraphicsTableItem = WithRedlineMeta<{
  id: string;
  componentName: string;
  componentImage: string;
  key?: string;
  _redlineBaseImage?: string;
}>;

type RenderDialog<TItem> = (
  item: TItem,
  open: boolean,
  onOpenChange: (open: boolean) => void,
) => ReactNode;

type TableMeta = {
  isContentLocked?: boolean;
  renderEditDialog?: RenderDialog<SymbolsGraphicsTableItem>;
  renderDeleteDialog?: RenderDialog<SymbolsGraphicsTableItem>;
};

export const getPersistentItemId = (item: SymbolsGraphicsTableItem): string =>
  item._redlineId || item.id || item.componentName;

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
  cell: ({ row }) => (
    <ProductRedlineImage
      item={row.original}
      src={row.original.componentImage?.trim()}
      alt={row.original.componentName}
      frameClassName={THUMB_CLASS}
    />
  ),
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
    cell: ({ row }) => {
      const value = row.getValue(accessorKey);
      const subtitle = getSubtitle?.(row.original);
      return (
        <div className="flex min-w-0 flex-col gap-px">
          <span
            className={cn(
              "text-[13px] leading-4 font-medium text-foreground",
              !row.original._redlineStatus && "truncate",
            )}
          >
            <RedlineValue
              value={value as ReactNode}
              diff={getRedlineFieldDiff(row.original, diffField, value)}
            />
          </span>
          {subtitle ? (
            <span
              className={cn(
                "truncate text-[11.5px] leading-[14px] text-muted-foreground",
                getRedlineStatusClass(row.original._redlineStatus),
              )}
            >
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
    cell: ({ row }) => {
      const value = row.getValue(accessorKey);
      const diff = getRedlineFieldDiff(row.original, diffField, value);
      return value || diff ? (
        <div
          className={cn(
            "text-[12.5px] leading-[18px] whitespace-pre-line text-fg-secondary",
            !row.original._redlineStatus && "line-clamp-2",
          )}
        >
          <RedlineValue value={value as ReactNode} diff={diff} />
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
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-[5px]">
        <ProductRedlineChips
          item={row.original}
          field="label_presence"
          values={row.getValue(accessorKey)}
          emptyValue={EMPTY_VALUE}
        />
      </div>
    ),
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
    cell: ({ row }) => {
      const value = Boolean(row.getValue(accessorKey));
      return (
        <RedlineValue
          value={<YesNoChip value={value} />}
          diff={getRedlineFieldDiff(row.original, diffField, value)}
          formatFn={(v, className) => (
            <YesNoChip value={Boolean(v)} className={className} />
          )}
        />
      );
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
    cell: ({ row }) => {
      const count = (row.getValue(accessorKey) as number) ?? 1;
      return (
        <span className="text-[13px] font-medium tabular-nums">
          <RedlineValue
            value={count}
            diff={getRedlineFieldDiff(row.original, diffField, count)}
          />
        </span>
      );
    },
    size: 100,
  }) as ColumnDef<TItem>;

function YesNoChip({ value, className }: { value: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center rounded-sm border px-[9px] text-label leading-4 font-medium",
        value && !className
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

  const meta: TableMeta = {
    isContentLocked,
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
                          : header.id === "componentImage" && isRedlineView
                            ? REDLINE_IMAGE_COLUMN_WIDTH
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
                const itemId = getPersistentItemId(row.original);

                return (
                  <Fragment key={itemId}>
                    <TableRow
                      data-redline={getRedlineMark(row.original._redlineStatus)}
                      className={cn(PRODUCT_TABLE_ROW_CLASS, "h-[60px]", REDLINE_TINT_CLASS)}
                    >
                      {row.getVisibleCells().map((cell, index) => (
                        <TableCell
                          key={cell.id}
                          className={cn(PRODUCT_TABLE_CELL_CLASS, "relative")}
                        >
                          {index === 0 && (
                            <RedlineTag status={row.original._redlineStatus} />
                          )}
                          <div className="flex items-center gap-2">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </div>
                        </TableCell>
                      ))}
                    </TableRow>

                    {row.getIsExpanded() && (
                      <TableRow className="border-b border-separator bg-subtle hover:bg-subtle">
                        <TableCell colSpan={row.getVisibleCells().length}>
                          <div className="flex flex-col items-center py-2">
                            <ProductRedlineImage
                              item={row.original}
                              src={row.original.componentImage?.trim()}
                              alt={row.original.componentName}
                              variant="preview"
                              frameClassName="w-[280px] border-stroke-primary bg-card"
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
