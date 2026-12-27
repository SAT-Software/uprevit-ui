"use client";

import { EmptyState } from "@/components/common/EmptyState";
import {
  ErrorState,
  TABLE_BODY_STATE_MIN_HEIGHT,
} from "@/components/common/ErrorState";
import { ProductProgressCell } from "@/components/common/ProductProgressCell";
import { WorkspaceListControls } from "@/components/table/WorkspaceListControls";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import ShowOrHideTableColumnsDropdown from "@/features/workspace/common/ShowOrHideTableColumnsDropdown";
import {
  formatShortDate,
  formatShortName,
  getAuditEntries,
  PRIMARY_CTA_CLASS,
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
  WorkspaceSortableHeader,
  WorkspaceTableSearchInput,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import DialogRemoveProductBookmark from "@/features/workspace/bookmarks/DialogRemoveProductBookmark";
import CreateProductDialog from "@/features/workspace/products/CreateProductDialog";
import DialogArchiveProduct from "@/features/workspace/products/DialogArchiveProduct";
import DialogBookmarkProduct from "@/features/workspace/products/DialogBookmarkProduct";
import DialogShareProduct from "@/features/workspace/products/DialogShareProduct";
import { ProductBookmarkMenuItem } from "@/features/workspace/products/ProductBookmarkMenuItem";
import {
  ProductStatusCell,
  ProductVersionCell,
} from "@/features/workspace/products/ProductLifecycleCells";
import { ProductStageBadge } from "@/components/common/ProductStageBadge";
import { PRODUCT_STAGE_HINT } from "@/utils/product/product-stage";
import { ProductOwnerCell } from "@/features/workspace/products/ProductMemberAvatar";
import { useGetAllProducts } from "@/hooks/product/useGetAllProducts";
import {
  type ListFilter,
  type ListFilterColumn,
  useWorkspaceListQuery,
} from "@/lib/workspace-list-query";
import type {
  AuditLog,
  ProductActiveWorkflow,
  ProductReleasedVersion,
  ProductStageRef,
  ProductStatus,
  ProductTeam,
} from "@/types/product";
import { isAdminProfile } from "@/utils/isAdmin";
import {
  ArchiveIcon,
  ArrowUpRight01Icon,
  Blockchain03Icon,
  Link01Icon,
  MoreHorizontalIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@uprevit/ui/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "react-oidc-context";

export type Item = ProductTeam & {
  _id: string;
  productId?: string;
  auditLogs?: Array<AuditLog>;
  action: string;
  action_at: string;
  action_by: string;
  department_id: string;
  version: number;
  product_name: string;
  product_description?: string;
  product_plan_number: string;
  project_id: string;
  status: ProductStatus;
  stage?: ProductStageRef | null;
  active_workflow?: ProductActiveWorkflow | null;
  released_version?: ProductReleasedVersion | null;
  department: Array<{
    _id: string;
    department_name: string;
  }>;
  project: Array<{
    _id: string;
    project_name: string;
  }>;
  complete_count: number;
};

const PROJECT_PRODUCT_FILTER_COLUMNS: ListFilterColumn[] = [
  { name: "product_plan_number", label: "PPN", type: "text" },
  { name: "product_name", label: "Product Name", type: "text" },
  { name: "department_name", label: "Department", type: "text" },
  { name: "owner_name", label: "Owner", type: "text" },
  { name: "status", label: "Status", type: "text" },
  { name: "stage", label: "Stage", type: "text" },
  { name: "version", label: "Version", type: "number" },
  { name: "complete_count", label: "Progress", type: "number" },
  { name: "createdBy", label: "Created By", type: "text" },
  { name: "createdOn", label: "Created On", type: "date" },
  { name: "modifiedBy", label: "Modified By", type: "text" },
  { name: "modifiedOn", label: "Modified On", type: "date" },
];

const PROJECT_PRODUCT_SORT_FIELDS = [
  "product_name",
  "product_plan_number",
  "department_name",
  "owner_name",
  "version",
  "status",
  "complete_count",
  "createdBy",
  "createdOn",
  "modifiedBy",
  "modifiedOn",
  "actionAt",
  "_id",
];

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = {
  department_name: false,
  createdOn: false,
  modifiedOn: false,
};

type ActiveProductOverlay =
  | { type: "share"; product: Item }
  | { type: "bookmark"; product: Item }
  | { type: "remove-bookmark"; product: Item; folderId: string }
  | { type: "archive"; product: Item }
  | null;

export default function ProjectPageProductsTable({
  projectId,
  projectName,
  departmentId,
  departmentName,
}: {
  projectId: string;
  projectName?: string;
  departmentId?: string;
  departmentName?: string;
}) {
  const router = useRouter();
  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    DEFAULT_COLUMN_VISIBILITY,
  );
  const [activeOverlay, setActiveOverlay] =
    useState<ActiveProductOverlay>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const listState = useWorkspaceListQuery({
    defaultSort: "product_name",
    allowedSortFields: PROJECT_PRODUCT_SORT_FIELDS,
    filterColumns: PROJECT_PRODUCT_FILTER_COLUMNS,
  });

  const mergedFilters = useMemo<ListFilter[]>(() => {
    const base = listState.query.filters;
    if (!debouncedSearch) return base;
    return [
      ...base,
      {
        field: "product_name",
        operator: "contains",
        value: debouncedSearch,
      },
    ];
  }, [debouncedSearch, listState.query.filters]);

  const {
    data: productsData,
    isPending: isProductsPending,
    isError: isProductsQueryError,
    refetch: refetchProducts,
  } = useGetAllProducts({
    ...listState.query,
    filters: mergedFilters,
    projectId,
  });

  const data = (productsData?.result?.products ?? []) as Item[];
  const productsPagination = productsData?.result?.pagination;
  const totalCount = productsPagination?.totalCount ?? data.length;
  const isProductsError = isProductsQueryError && !productsData;

  const sorting = useMemo<SortingState>(
    () => [
      { id: listState.query.sort, desc: listState.query.order === "desc" },
    ],
    [listState.query.order, listState.query.sort],
  );

  useEffect(() => {
    if (!productsPagination) return;
    if (productsPagination.totalPages === 0) {
      if (listState.query.page !== 1) listState.setPage(1);
      return;
    }
    if (listState.query.page > productsPagination.totalPages) {
      listState.setPage(1);
    }
  }, [listState.query.page, listState, productsPagination]);

  const columns = useMemo<ColumnDef<Item>[]>(
    () => [
      {
        accessorKey: "product_plan_number",
        enableHiding: false,
        meta: { label: "PPN" },
        size: 104,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="PPN"
            tooltip="Product Plan Number - Unique identifier"
          />
        ),
        cell: ({ row }) => (
          <span className="block truncate font-ui text-label leading-4 text-fg-secondary tabular-nums">
            {row.original.product_plan_number}
          </span>
        ),
      },
      {
        accessorKey: "product_name",
        enableHiding: false,
        meta: { label: "Product Name" },
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Product Name"
            tooltip="Name of the product"
          />
        ),
        cell: ({ row }) => (
          <div className="flex min-w-0 flex-col gap-0.5">
            <Link
              href={`/products/${row.original._id}/product-information`}
              onClick={(event) => event.stopPropagation()}
              className="block truncate rounded-sm text-body-s leading-4 font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title={row.original.product_name}
            >
              {row.original.product_name}
            </Link>
            {row.original.product_description ? (
              <p className="truncate text-label leading-4 text-muted-foreground">
                {row.original.product_description}
              </p>
            ) : null}
          </div>
        ),
      },
      {
        id: "owner_name",
        accessorFn: (row) => row.owner?.name ?? "",
        meta: { label: "Owner" },
        size: 140,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Owner"
            tooltip="Product Owner accountable for this product"
          />
        ),
        cell: ({ row }) => <ProductOwnerCell owner={row.original.owner} />,
      },
      {
        accessorKey: "status",
        meta: { label: "Status" },
        size: 132,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Status"
            tooltip="Lifecycle status of the product"
          />
        ),
        cell: ({ row }) => (
          <ProductStatusCell
            status={row.original.status}
            activeWorkflow={row.original.active_workflow}
          />
        ),
      },
      {
        id: "stage",
        accessorFn: (row) => row.stage?.name ?? "",
        meta: { label: "Stage" },
        size: 150,
        enableSorting: false,
        header: ({ column }) => (
          <WorkspaceSortableHeader column={column} title="Stage" tooltip={PRODUCT_STAGE_HINT} />
        ),
        cell: ({ row }) => <ProductStageBadge stage={row.original.stage} className="max-w-full" showEmpty />,
      },
      {
        accessorKey: "version",
        meta: { label: "Version" },
        size: 104,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Version"
            tooltip="Latest version number of the product"
          />
        ),
        cell: ({ row }) => (
          <ProductVersionCell
            productId={row.original._id}
            version={row.original.version}
            releasedVersion={row.original.released_version}
          />
        ),
      },
      {
        accessorKey: "complete_count",
        meta: { label: "Progress" },
        size: 104,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Progress"
            tooltip="Completion progress across the 7 product tabs"
          />
        ),
        cell: ({ row }) => <ProductProgressCell product={row.original} />,
      },
      {
        accessorKey: "department_name",
        meta: { label: "Department" },
        size: 140,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Department"
            tooltip="Department this product belongs to"
          />
        ),
        cell: ({ row }) => (
          <span className="block truncate text-body-s text-fg-secondary">
            {row.original.department?.[0]?.department_name || "—"}
          </span>
        ),
      },
      {
        accessorKey: "createdOn",
        meta: { label: "Created" },
        size: 140,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Created"
            tooltip="User and date of creation"
          />
        ),
        cell: ({ row }) => {
          const { createdLog } = getAuditEntries(row.original.auditLogs);
          if (!createdLog) {
            return <span className="text-label text-faint-foreground">—</span>;
          }
          return (
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-body-s leading-4 font-medium text-foreground">
                {formatShortName(createdLog.actionBy)}
              </span>
              <span className="truncate text-label leading-4 text-muted-foreground">
                {formatShortDate(createdLog.actionAt)}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "modifiedOn",
        meta: { label: "Modified" },
        size: 140,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Modified"
            tooltip="User and date of last change"
          />
        ),
        cell: ({ row }) => {
          const { updatedLog } = getAuditEntries(row.original.auditLogs);
          if (!updatedLog) {
            return <span className="text-label text-faint-foreground">—</span>;
          }
          return (
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-body-s leading-4 font-medium text-foreground">
                {formatShortName(updatedLog.actionBy)}
              </span>
              <span className="truncate text-label leading-4 text-muted-foreground">
                {formatShortDate(updatedLog.actionAt)}
              </span>
            </div>
          );
        },
      },
      {
        id: "actions",
        enableHiding: false,
        size: 44,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const product = row.original;
          return (
            <div
              className="flex justify-end"
              onClick={(event) => event.stopPropagation()}
            >
              <DropdownMenu>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Actions for ${product.product_name}`}
                        className="size-7 rounded-sm text-icon hover:bg-surface-selected hover:text-foreground"
                      >
                        <Icon
                          icon={MoreHorizontalIcon}
                          size={15}
                          strokeWidth={2}
                        />
                      </Button>
                    </DropdownMenuTrigger>
                  </TooltipTrigger>
                  <TooltipContent>Row actions</TooltipContent>
                </Tooltip>
                <DropdownMenuContent
                  align="end"
                  className="w-48 rounded-xl border border-border bg-popover p-1 shadow-lg"
                >
                  <DropdownMenuItem
                    className="gap-2 rounded-md text-body-s"
                    onClick={() =>
                      router.push(
                        `/products/${product._id}/product-information`,
                      )
                    }
                  >
                    <Icon
                      icon={ArrowUpRight01Icon}
                      size={14}
                      strokeWidth={2}
                      className="text-icon"
                    />
                    Open product
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-2 rounded-md text-body-s"
                    onClick={() =>
                      setActiveOverlay({ type: "share", product })
                    }
                  >
                    <Icon
                      icon={Link01Icon}
                      size={14}
                      strokeWidth={2}
                      className="text-icon"
                    />
                    Share link
                  </DropdownMenuItem>
                  <ProductBookmarkMenuItem
                    productId={product._id}
                    onAddBookmark={() =>
                      setActiveOverlay({ type: "bookmark", product })
                    }
                    onRemoveBookmark={(folderId) => {
                      setActiveOverlay({
                        type: "remove-bookmark",
                        product,
                        folderId,
                      });
                    }}
                  />
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator className="my-1 bg-separator" />
                      <DropdownMenuItem
                        variant="destructive"
                        className="gap-2 rounded-md text-body-s"
                        onClick={() =>
                          setActiveOverlay({ type: "archive", product })
                        }
                      >
                        <Icon icon={ArchiveIcon} size={14} strokeWidth={2} />
                        Archive product
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [isAdmin, router],
  );

  const table = useReactTable<Item>({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    enableSortingRemoval: false,
    onSortingChange: (updater) => {
      const nextSorting =
        typeof updater === "function" ? updater(sorting) : updater;
      const next = nextSorting[0];
      if (!next) return;
      listState.setSort(next.id, next.desc ? "desc" : "asc");
    },
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnVisibility,
    },
  });

  const hasActiveSearchOrFilters =
    listState.query.filters.length > 0 || debouncedSearch.length > 0;

  return (
    <>
      <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 pr-3 pl-4">
          <div className="flex min-w-0 items-center gap-2">
            <h2 className="text-body-m leading-[18px] font-medium text-foreground">
              Products
            </h2>
            {!isProductsPending && !isProductsError && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-sm bg-muted px-1.5 text-label font-medium text-icon tabular-nums">
                {totalCount}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <WorkspaceTableSearchInput
              value={searchInput}
              onChange={(next) => {
                setSearchInput(next);
                if (listState.query.page !== 1) listState.setPage(1);
              }}
              placeholder="Search products"
              matchCount={
                debouncedSearch && !isProductsPending ? totalCount : undefined
              }
            />
            {!isProductsError && (
              <>
                <WorkspaceListControls
                  filters={listState.query.filters}
                  filterColumns={PROJECT_PRODUCT_FILTER_COLUMNS}
                  onApplyFilters={listState.setFilters}
                  onClearFilters={listState.clearFilters}
                  tooltip="Filter products"
                  align="end"
                />
                <ShowOrHideTableColumnsDropdown
                  table={table}
                  onResetDefault={() =>
                    setColumnVisibility(DEFAULT_COLUMN_VISIBILITY)
                  }
                />
              </>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          {isProductsError ? (
            <div className="border-t border-separator">
              <ErrorState
                variant="panel"
                icon={Blockchain03Icon}
                title="Failed to load products"
                onRetry={() => refetchProducts()}
                className={TABLE_BODY_STATE_MIN_HEIGHT}
              />
            </div>
          ) : (
            <Table className="w-full min-w-[1240px] table-fixed">
              <TableHeader className="border-y border-separator bg-muted/50">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-b-0 hover:bg-transparent"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        style={{
                          width:
                            header.id === "product_name"
                              ? undefined
                              : header.getSize(),
                        }}
                        className="h-9 px-4 py-0 first:pl-4 last:pr-3"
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
                {isProductsPending ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow
                      key={idx}
                      className="h-[60px] border-b border-separator hover:bg-transparent"
                    >
                      <TableCell className="px-4 py-0">
                        <Skeleton className="h-3.5 w-16" />
                      </TableCell>
                      <TableCell className="px-4 py-0">
                        <div className="space-y-1.5">
                          <Skeleton className="h-3.5 w-48" />
                          <Skeleton className="h-3 w-64" />
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-0">
                        <div className="flex items-center gap-2">
                          <Skeleton className="size-[22px] rounded-full" />
                          <Skeleton className="h-3.5 w-16" />
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-0">
                        <Skeleton className="h-5 w-20 rounded-sm" />
                      </TableCell>
                      <TableCell className="px-4 py-0">
                        <Skeleton className="h-5 w-8 rounded-sm" />
                      </TableCell>
                      <TableCell className="px-4 py-0">
                        <Skeleton className="h-4 w-14" />
                      </TableCell>
                      <TableCell className="px-3 py-0">
                        <Skeleton className="ml-auto size-7 rounded-sm" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : table.getRowModel().rows.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={table.getVisibleLeafColumns().length}
                      className="p-0"
                    >
                      <EmptyState
                        icon={Blockchain03Icon}
                        title={
                          hasActiveSearchOrFilters
                            ? "No matching products"
                            : "No products yet"
                        }
                        description={
                          hasActiveSearchOrFilters
                            ? "Try adjusting your search or filters."
                            : "Create your first product inside this project."
                        }
                        action={
                          hasActiveSearchOrFilters ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="default"
                              className={SECONDARY_ACTION_CLASS}
                              onClick={() => {
                                setSearchInput("");
                                setDebouncedSearch("");
                                listState.clearFilters();
                              }}
                            >
                              Clear filters
                            </Button>
                          ) : (
                            <CreateProductDialog
                              defaultDepartmentId={departmentId}
                              defaultDepartmentName={departmentName}
                              defaultProjectId={projectId}
                              defaultProjectName={projectName}
                              trigger={
                                <Button
                                  size="default"
                                  className={PRIMARY_CTA_CLASS}
                                >
                                  <Icon
                                    icon={PlusSignIcon}
                                    size={15}
                                    strokeWidth={2.25}
                                  />
                                  New product
                                </Button>
                              }
                            />
                          )
                        }
                        className={TABLE_BODY_STATE_MIN_HEIGHT}
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      onClick={() =>
                        router.push(
                          `/products/${row.original._id}/product-information`,
                        )
                      }
                      className="h-[60px] cursor-pointer border-b border-separator transition-colors duration-150 ease-out hover:bg-surface-hover"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className="px-4 py-0 first:pl-4 last:pr-3"
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>

        {(isProductsPending || (!isProductsError && data.length > 0)) &&
          (isProductsPending ? (
            <WorkspaceListPaginationSkeleton />
          ) : (
            <WorkspaceListPagination
              pagination={productsPagination}
              onPageChange={listState.setPage}
              itemLabel={{ singular: "product", plural: "products" }}
            />
          ))}
      </section>

      {activeOverlay?.type === "share" && (
        <DialogShareProduct
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
          product={activeOverlay.product}
        />
      )}

      {activeOverlay?.type === "bookmark" && (
        <DialogBookmarkProduct
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
          product={activeOverlay.product}
        />
      )}

      {activeOverlay?.type === "remove-bookmark" && (
        <DialogRemoveProductBookmark
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
          productId={activeOverlay.product._id}
          productName={activeOverlay.product.product_name}
          folderId={activeOverlay.folderId}
        />
      )}

      {activeOverlay?.type === "archive" && (
        <DialogArchiveProduct
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
          product={activeOverlay.product}
        />
      )}
    </>
  );
}
