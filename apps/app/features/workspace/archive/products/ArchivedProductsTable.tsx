"use client";

import { useMemo, useState } from "react";
import { useAuth } from "react-oidc-context";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  OnChangeFn,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { Blockchain03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@uprevit/ui/components/ui/table";
import { cn } from "@uprevit/ui/lib/utils";

import { EmptyState } from "@/components/common/EmptyState";
import {
  ErrorState,
  TABLE_BODY_STATE_MIN_HEIGHT,
} from "@/components/common/ErrorState";
import { TableBodySkeleton } from "@/components/table/TableBodySkeleton";
import { WorkspaceListControls } from "@/components/table/WorkspaceListControls";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import ShowOrHideTableColumnsDropdown from "@/features/workspace/common/ShowOrHideTableColumnsDropdown";
import {
  WORKSPACE_PANEL_CLASS,
  WorkspaceSortableHeader,
  WorkspaceTableSearchInput,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { ProductCodeChip } from "@/features/workspace/products/product/ProductTabPrimitives";
import {
  ArchiveDateCell,
  ArchivePersonCell,
  ArchiveRestoreButton,
  useWorkspaceUserAvatarLookup,
} from "@/features/workspace/archive/ArchiveTablePrimitives";
import type { ListFilterColumn } from "@/lib/workspace-list-query";
import { isAdminProfile } from "@/utils/isAdmin";

export type ProductArchiveRow = {
  _id: string;
  product_name?: string;
  auditLogs?: {
    actionBy: string;
    actionAt: string;
  }[];
  version?: string | number;
  product_plan_number?: string;
  department?: {
    _id: string;
    department_name: string;
  }[];
  project?: {
    _id: string;
    project_name: string;
  }[];
};

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = {
  project_name: false,
  department_name: false,
};

interface ArchivedProductsTableProps {
  data: ProductArchiveRow[];
  searchValue: string;
  onSearchChange: (value: string) => void;
  onRestore: (item: ProductArchiveRow) => void;
  loadingRowId?: string | null;
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  filters: Parameters<typeof WorkspaceListControls>[0]["filters"];
  filterColumns: ListFilterColumn[];
  onApplyFilters: Parameters<typeof WorkspaceListControls>[0]["onApplyFilters"];
  onClearFilters: Parameters<typeof WorkspaceListControls>[0]["onClearFilters"];
  onClearSearchAndFilters: () => void;
  hasSearchOrFilters: boolean;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  hasItemsToList?: boolean;
  pagination?: Parameters<typeof WorkspaceListPagination>[0]["pagination"];
  onPageChange: (page: number) => void;
}

export function ArchivedProductsTable({
  data,
  searchValue,
  onSearchChange,
  onRestore,
  loadingRowId,
  sorting,
  onSortingChange,
  filters,
  filterColumns,
  onApplyFilters,
  onClearFilters,
  onClearSearchAndFilters,
  hasSearchOrFilters,
  isLoading = false,
  isError = false,
  onRetry,
  hasItemsToList = true,
  pagination,
  onPageChange,
}: ArchivedProductsTableProps) {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    DEFAULT_COLUMN_VISIBILITY,
  );

  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);
  const getUserAvatar = useWorkspaceUserAvatarLookup();

  const columns: ColumnDef<ProductArchiveRow>[] = useMemo(() => {
    return [
      {
        accessorKey: "product_name",
        enableHiding: false,
        meta: { label: "Product" },
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Product"
            tooltip="Name of the archived product"
          />
        ),
        cell: ({ row }) => {
          const product = row.original;
          const subtitle = [
            product.project?.[0]?.project_name,
            product.department?.[0]?.department_name,
          ]
            .filter(Boolean)
            .join(" · ");

          return (
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-[9px] border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.05)] dark:border-edge-2 dark:bg-surface-2">
                <Icon
                  icon={Blockchain03Icon}
                  size={16}
                  strokeWidth={1.8}
                  className="text-fg-secondary"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="truncate text-body-m leading-[18px] font-medium text-foreground">
                  {product.product_name || "Untitled product"}
                </p>
                {subtitle ? (
                  <p className="truncate text-body-s leading-4 text-muted-foreground">
                    {subtitle}
                  </p>
                ) : null}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "product_plan_number",
        enableHiding: true,
        meta: { label: "PPN" },
        size: 120,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="PPN"
            tooltip="Product Plan Number"
          />
        ),
        cell: ({ row }) => (
          <span className="block truncate text-body-s leading-4 font-medium text-fg-secondary tabular-nums">
            {row.original.product_plan_number || "—"}
          </span>
        ),
      },
      {
        accessorKey: "version",
        enableHiding: true,
        meta: { label: "Version" },
        size: 80,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Version"
            tooltip="Version number of the archived product"
          />
        ),
        cell: ({ row }) =>
          row.original.version !== undefined && row.original.version !== null ? (
            <ProductCodeChip>v{row.original.version}</ProductCodeChip>
          ) : (
            <span className="text-body-s text-faint-foreground">—</span>
          ),
      },
      {
        id: "project_name",
        accessorFn: (row) => row.project?.[0]?.project_name ?? "",
        enableHiding: true,
        meta: { label: "Project" },
        size: 156,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Project"
            tooltip="Project this archived product belongs to"
          />
        ),
        cell: ({ row }) => (
          <span className="block truncate text-body-s text-fg-secondary">
            {row.original.project?.[0]?.project_name || "—"}
          </span>
        ),
      },
      {
        id: "department_name",
        accessorFn: (row) => row.department?.[0]?.department_name ?? "",
        enableHiding: true,
        meta: { label: "Department" },
        size: 156,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Department"
            tooltip="Department this archived product belongs to"
          />
        ),
        cell: ({ row }) => (
          <span className="block truncate text-body-s text-fg-secondary">
            {row.original.department?.[0]?.department_name || "—"}
          </span>
        ),
      },
      {
        id: "archivedBy",
        accessorFn: (row) => row.auditLogs?.[0]?.actionBy ?? "",
        enableHiding: true,
        meta: { label: "Archived by" },
        size: 132,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Archived by"
            tooltip="User who archived this product"
          />
        ),
        cell: ({ row }) => {
          const actionBy = row.original.auditLogs?.[0]?.actionBy;
          return (
            <ArchivePersonCell
              name={actionBy}
              avatar={getUserAvatar(actionBy)}
            />
          );
        },
      },
      {
        id: "archivedOn",
        accessorFn: (row) => row.auditLogs?.[0]?.actionAt ?? "",
        enableHiding: true,
        meta: { label: "Archived on" },
        size: 130,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Archived on"
            tooltip="Date and time archived"
          />
        ),
        cell: ({ row }) => (
          <ArchiveDateCell date={row.original.auditLogs?.[0]?.actionAt} />
        ),
      },
      {
        id: "restore",
        header: () => <span className="sr-only">Restore</span>,
        size: 108,
        enableHiding: false,
        cell: ({ row }) => (
          <ArchiveRestoreButton
            entityLabel="product"
            isAdmin={isAdmin}
            isLoading={loadingRowId === row.original._id}
            onClick={() => onRestore(row.original)}
          />
        ),
      },
    ];
  }, [getUserAvatar, isAdmin, loadingRowId, onRestore]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    onSortingChange,
    enableSortingRemoval: false,
    initialState: {
      columnVisibility: DEFAULT_COLUMN_VISIBILITY,
    },
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnVisibility,
    },
  });

  const visibleColumnCount = table.getVisibleLeafColumns().length;

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
      <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <WorkspaceTableSearchInput
            value={searchValue}
            onChange={onSearchChange}
            placeholder="Search archived products"
            className="w-full max-w-[260px] min-w-0"
          />
          <WorkspaceListControls
            filters={filters}
            filterColumns={filterColumns}
            onApplyFilters={onApplyFilters}
            onClearFilters={onClearFilters}
            tooltip="Filter archived items"
          />
        </div>
        <ShowOrHideTableColumnsDropdown
          table={table}
          onResetDefault={() => setColumnVisibility(DEFAULT_COLUMN_VISIBILITY)}
        />
      </div>

      {isError ? (
        <ErrorState
          variant="panel"
          embedded
          icon={Blockchain03Icon}
          title="Failed to load archived products"
          onRetry={onRetry}
          className={cn(TABLE_BODY_STATE_MIN_HEIGHT, "border-t border-separator")}
        />
      ) : hasItemsToList ? (
        <div className="flex flex-col">
          <div className="w-full overflow-x-auto">
            <Table className="w-full min-w-[820px] table-fixed">
              <TableHeader className="border-y border-separator bg-muted/60">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-b-0 hover:bg-transparent"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        style={
                          header.column.columnDef.size
                            ? { width: `${header.getSize()}px` }
                            : undefined
                        }
                        className="h-9 px-3 py-0 first:pl-4 last:pr-4"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableBodySkeleton columnCount={visibleColumnCount} />
                ) : table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => {
                    const isRowLoading = loadingRowId === row.original._id;
                    return (
                      <TableRow
                        key={row.id}
                        className={cn(
                          "h-16 border-b border-separator last:border-b-0 transition-colors hover:bg-subtle dark:hover:bg-surface-2",
                          isRowLoading && "pointer-events-none opacity-60",
                        )}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className="px-3 py-2 first:pl-4 last:pr-4"
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={visibleColumnCount} className="p-0">
                      <EmptyState
                        embedded
                        icon={Blockchain03Icon}
                        title="No archived products found"
                        description="Try changing your search or filters"
                        action={
                          hasSearchOrFilters ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={onClearSearchAndFilters}
                            >
                              Clear filters
                            </Button>
                          ) : null
                        }
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          {isLoading ? (
            <WorkspaceListPaginationSkeleton />
          ) : (
            <WorkspaceListPagination
              pagination={pagination}
              onPageChange={onPageChange}
              itemLabel={{
                singular: "archived product",
                plural: "archived products",
              }}
            />
          )}
        </div>
      ) : (
        <EmptyState
          embedded
          icon={Blockchain03Icon}
          title="No archived products"
          description="Archived products will appear here"
          className="border-t border-separator"
        />
      )}
    </section>
  );
}
