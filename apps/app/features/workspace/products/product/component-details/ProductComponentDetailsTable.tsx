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
import { cn } from "@uprevit/ui/lib/utils";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  Delete02Icon,
  Layers01Icon,
  MoreHorizontalIcon,
  PropertyEditIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";

import { RedlineTag } from "@/components/common/RedlineTag";
import { RedlineValue } from "@/components/common/RedlineValue";
import { getRedlineMark, REDLINE_TINT_CLASS } from "@/utils/redlineStyles";
import { WorkspaceListControls } from "@/components/table/WorkspaceListControls";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import ShowOrHideTableColumnsDropdown from "@/features/workspace/common/ShowOrHideTableColumnsDropdown";
import type { ListFilter, ListFilterColumn } from "@/lib/workspace-list-query";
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
import { advancedFilterFn } from "@/lib/table-filters";
import DeleteComponentDialog from "./DeleteComponentDialog";
import EditComponentDialog from "./EditComponentDialog";
import { getRedlineFieldDiff, type WithRedlineMeta } from "@/utils/redlineArray";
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
  ProductCodeChip,
} from "../ProductTabPrimitives";

const THUMB_CLASS = "size-[38px] rounded-md border-stroke-primary";
import {
  ProductRedlineChips,
  ProductRedlineImage,
  REDLINE_IMAGE_COLUMN_WIDTH,
} from "../ProductRedlineCells";

type ComponentItem = WithRedlineMeta<{
  _id: string;
  component_number: string;
  component_description: string;
  image: string;
  key?: string;
  label_type: string[];
  dimensions: string;
  component_type: string;
  print_direction?: string;
  _redlineBaseImage?: string;
}>;

const FILTER_COLUMNS: ListFilterColumn[] = [
  { name: "component_number", label: "Component #", type: "text" },
  { name: "component_description", label: "Description", type: "text" },
  { name: "label_type", label: "Label Type", type: "text" },
  { name: "dimensions", label: "Dimensions", type: "text" },
  { name: "component_type", label: "Component Type", type: "text" },
  { name: "print_direction", label: "Print Direction", type: "text" },
];

const getPersistentComponentId = (item: ComponentItem): string =>
  item._redlineId ||
  item._id ||
  `${item.component_number}-${item.component_type}`;

const columns: ColumnDef<ComponentItem>[] = [
  {
    id: "expander",
    enableHiding: false,
    meta: { label: "Expand" },
    header: () => null,
    cell: ({ row }) => {
      return row.getCanExpand() ? (
        <Button
          className="size-[18px] shadow-none text-faint-foreground hover:text-foreground"
          onClick={row.getToggleExpandedHandler()}
          aria-expanded={row.getIsExpanded()}
          aria-label={
            row.getIsExpanded()
              ? `Collapse details for ${row.original.component_number}`
              : `Expand details for ${row.original.component_number}`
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
      ) : undefined;
    },
    size: 34,
  },
  {
    accessorKey: "image",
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
        src={row.original.image?.trim()}
        alt={row.original.component_number}
        frameClassName={THUMB_CLASS}
      />
    ),
    size: 72,
  },
  {
    accessorKey: "label_type",
    enableSorting: true,
    meta: { label: "Label Type" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Label Type" />
    ),
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        <ProductRedlineChips
          item={row.original}
          field="label_type"
          values={row.original.label_type}
          emptyValue={
            <span className="text-[12.5px] text-faint-foreground">—</span>
          }
        />
      </div>
    ),
    size: 180,
  },
  {
    accessorKey: "component_number",
    enableSorting: true,
    meta: { label: "Component #" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Component #" />
    ),
    cell: ({ row }) => {
      const value = row.original.component_number;
      return (
        <div>
          <RedlineValue
            value={<ProductCodeChip>{value}</ProductCodeChip>}
            diff={getRedlineFieldDiff(row.original, "component_number", value)}
            formatFn={(v, className) => (
              <ProductCodeChip className={className}>{String(v)}</ProductCodeChip>
            )}
          />
        </div>
      );
    },
    size: 140,
  },
  {
    accessorKey: "component_description",
    enableSorting: true,
    meta: { label: "Description" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Description" />
    ),
    cell: ({ row }) => {
      const value = row.original.component_description;
      return (
        <div className="text-body-s leading-4 font-medium text-foreground">
          <RedlineValue
            value={<span className="whitespace-pre-line">{value}</span>}
            diff={getRedlineFieldDiff(row.original, "component_description", value)}
          />
        </div>
      );
    },
  },
  {
    accessorKey: "dimensions",
    enableSorting: true,
    meta: { label: "Dimensions" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Dimensions" />
    ),
    cell: ({ row }) => {
      const value = row.original.dimensions;
      return (
        <div className="text-[12.5px] leading-4 text-secondary-foreground tabular-nums">
          <RedlineValue
            value={value || "—"}
            diff={getRedlineFieldDiff(row.original, "dimensions", value)}
          />
        </div>
      );
    },
    size: 128,
  },
  {
    accessorKey: "component_type",
    enableSorting: true,
    meta: { label: "Component Type" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Component Type" />
    ),
    cell: ({ row }) => {
      const value = row.original.component_type;
      return (
        <div className="text-[12.5px] leading-4 text-secondary-foreground">
          <RedlineValue
            value={value || "—"}
            diff={getRedlineFieldDiff(row.original, "component_type", value)}
          />
        </div>
      );
    },
    size: 136,
  },
  {
    accessorKey: "print_direction",
    enableSorting: true,
    meta: { label: "Print Direction" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Print Direction" />
    ),
    cell: ({ row }) => {
      const value = row.original.print_direction;
      return (
        <div className="text-[12.5px] leading-4 text-icon">
          <RedlineValue
            value={value || "—"}
            diff={getRedlineFieldDiff(row.original, "print_direction", value)}
          />
        </div>
      );
    },
    size: 128,
  },
  {
    id: "actions",
    meta: { label: "Actions" },
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row, table }) => (
      <RowActions
        row={row}
        isContentLocked={
          (table.options.meta as { isContentLocked?: boolean })?.isContentLocked
        }
      />
    ),
    size: 52,
    enableHiding: false,
  },
];

export default function ProductComponentDetailsTable({
  data,
  isContentLocked = false,
  isRedlineView = false,
}: {
  data: ComponentItem[];
  isContentLocked?: boolean;
  isRedlineView?: boolean;
}) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<SortingState>([
    {
      id: "component_number",
      desc: false,
    },
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [filters, setFilters] = useState<ListFilter[]>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState("");

  const table = useReactTable({
    data,
    columns,
    getRowId: (originalRow) => getPersistentComponentId(originalRow),
    getRowCanExpand: (row) => Boolean(row.original.image?.trim()),
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    enableSortingRemoval: false,
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    defaultColumn: { filterFn: advancedFilterFn<ComponentItem>() },
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    state: { sorting, pagination, columnFilters, columnVisibility, globalFilter },
    meta: { isContentLocked },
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
            placeholder="Search components"
            matchCount={globalFilter ? filteredRowCount : undefined}
          />
          <WorkspaceListControls
            filters={filters}
            filterColumns={FILTER_COLUMNS}
            onApplyFilters={handleApplyFilters}
            onClearFilters={handleClearFilters}
            tooltip="Filter components"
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
                        header.id === "component_description"
                          ? undefined
                          : header.id === "image" && isRedlineView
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
                const componentId = getPersistentComponentId(row.original);

                return (
                  <Fragment key={componentId}>
                    <TableRow
                      data-redline={getRedlineMark(row.original._redlineStatus)}
                      className={cn(PRODUCT_TABLE_ROW_CLASS, REDLINE_TINT_CLASS)}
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
                              src={row.original.image?.trim()}
                              alt={row.original.component_number}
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
                    icon={Layers01Icon}
                    title={
                      globalFilter || filters.length
                        ? "No matching components"
                        : "No label components yet"
                    }
                    description={
                      globalFilter || filters.length
                        ? "Try adjusting your search or filters."
                        : "Add label substrates with their component numbers, dimensions and print specifications."
                    }
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {data.length > 0 ? (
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
          itemLabel={{ singular: "component", plural: "components" }}
        />
      ) : null}
    </section>
  );
}

function RowActions({
  row,
  isContentLocked = false,
}: {
  row: Row<ComponentItem>;
  isContentLocked?: boolean;
}) {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const componentId = getPersistentComponentId(row.original);
  const actionsDisabled =
    isContentLocked || row.original._redlineStatus === "removed";

  const pathname = usePathname();
  const getProductId = (): string => {
    if (!pathname) return "";
    const match = pathname.match(/\/products\/([^\/]+)/);
    return match ? match[1] : "";
  };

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
              onSelect={() => {
                setTimeout(() => setShowEditDialog(true), 100);
              }}
            >
              <Icon icon={PropertyEditIcon} />
              <span>Edit</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={actionsDisabled}
            onSelect={() => {
              setTimeout(() => setShowDeleteDialog(true), 100);
            }}
            className="text-destructive focus:text-destructive"
          >
            <Icon icon={Delete02Icon} className="text-destructive" />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditComponentDialog
        key={`edit-${componentId}-${showEditDialog}`}
        productId={getProductId()}
        component={row.original}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
      />
      <DeleteComponentDialog
        key={`delete-${componentId}`}
        productId={getProductId()}
        component={row.original}
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
      />
    </>
  );
}
