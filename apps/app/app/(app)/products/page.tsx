"use client";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { ProductProgressCell } from "@/components/common/ProductProgressCell";
import { WorkspaceListControls } from "@/components/table/WorkspaceListControls";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import DialogRemoveProductBookmark from "@/features/workspace/bookmarks/DialogRemoveProductBookmark";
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
import ExportJobsSheet from "@/features/workspace/exports/ExportJobsSheet";
import CreateProductDialog from "@/features/workspace/products/CreateProductDialog";
import DialogArchiveProduct from "@/features/workspace/products/DialogArchiveProduct";
import DialogBookmarkProduct from "@/features/workspace/products/DialogBookmarkProduct";
import DialogCreateVersion from "@/features/workspace/products/DialogCreateVersion";
import DialogExportProductPDF from "@/features/workspace/products/DialogExportProductPDF";
import DialogShareProduct from "@/features/workspace/products/DialogShareProduct";
import { ProductBookmarkMenuItem } from "@/features/workspace/products/ProductBookmarkMenuItem";
import {
  ProductStatusCell,
  ProductVersionCell,
} from "@/features/workspace/products/ProductLifecycleCells";
import { ProductOwnerCell } from "@/features/workspace/products/ProductMemberAvatar";
import type { ProductListItem } from "@/features/workspace/products/productListItem";
import UpdateProductDialog from "@/features/workspace/products/UpdateProductDialog";
import {
  ProductStageBadge,
  ProductStageMark,
} from "@/components/common/ProductStageBadge";
import { ProductStatusBadge } from "@/components/common/ProductStatusBadge";
import { PRODUCT_STAGE_HINT, PRODUCT_STATUS_HINT } from "@/utils/product/product-stage";
import { useGetAllBookmarkedProducts } from "@/hooks/product/useGetAllBookmarkedProducts";
import { useGetAllProducts } from "@/hooks/product/useGetAllProducts";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { useProductStages } from "@/hooks/workspace/useProductStages";
import {
  type ListFilter,
  type ListFilterColumn,
  useWorkspaceListQuery,
} from "@/lib/workspace-list-query";
import type { ProductStatus } from "@/types/product";
import { pluralize } from "@/utils/pluralize";
import { PRODUCT_STATUS_LABELS } from "@/utils/product/product-lifecycle";
import {
  Alert02Icon,
  ArchiveIcon,
  Bookmark01Icon,
  File01Icon,
  GitBranchIcon,
  Layers01Icon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
  PlusSignIcon,
  Share08Icon,
  Upload04Icon,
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
  DropdownMenuGroup,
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
  ToggleGroup,
  ToggleGroupItem,
} from "@uprevit/ui/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const PRODUCTS_TABS = ["all", "bookmarked"] as const;
type ProductsTab = (typeof PRODUCTS_TABS)[number];
const DEFAULT_PRODUCTS_TAB: ProductsTab = "all";

function isProductsTab(value: string | null): value is ProductsTab {
  return PRODUCTS_TABS.includes(value as ProductsTab);
}

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = {
  department_name: false,
  createdOn: false,
};

const PRODUCT_FILTER_COLUMNS: ListFilterColumn[] = [
  { name: "product_name", label: "Product Name", type: "text" },
  { name: "product_plan_number", label: "Product Plan Number", type: "text" },
  { name: "project_name", label: "Project", type: "text" },
  { name: "department_name", label: "Department", type: "text" },
  { name: "owner_name", label: "Owner", type: "text" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: (Object.keys(PRODUCT_STATUS_LABELS) as ProductStatus[]).map(
      (status) => ({
        value: status,
        label: <ProductStatusBadge status={status} className="py-px" />,
      }),
    ),
  },
  { name: "stage", label: "Stage", type: "select" },
  { name: "version", label: "Version", type: "number" },
  { name: "complete_count", label: "Progress", type: "number" },
  { name: "createdBy", label: "Created By", type: "text" },
  { name: "createdOn", label: "Created On", type: "date" },
  { name: "modifiedBy", label: "Modified By", type: "text" },
  { name: "modifiedOn", label: "Modified On", type: "date" },
];

const PRODUCT_SORT_FIELDS = PRODUCT_FILTER_COLUMNS.map((column) => column.name).filter((name) => name !== "stage");

type ActiveProductOverlay =
  | { type: "edit"; product: ProductListItem }
  | { type: "version"; product: ProductListItem }
  | { type: "export-pdf"; product: ProductListItem }
  | { type: "archive"; product: ProductListItem }
  | { type: "share"; product: ProductListItem }
  | { type: "bookmark"; product: ProductListItem }
  | { type: "remove-bookmark"; product: ProductListItem; folderId: string }
  | null;

function formatTimeOnly(isoDate?: string | Date | null) {
  if (!isoDate) return "";
  const date = isoDate instanceof Date ? isoDate : new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function ProductsPage() {
  const { canManageWorkspace, canEdit } = useWorkspaceAccess();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab: ProductsTab = isProductsTab(tabParam)
    ? tabParam
    : DEFAULT_PRODUCTS_TAB;
  const isBookmarkedTab = activeTab === "bookmarked";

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

  const handleTabChange = (value: string) => {
    if (!isProductsTab(value)) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", value);
    params.set("page", "1");

    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname);
  };

  const listState = useWorkspaceListQuery({
    defaultSort: "modifiedOn",
    defaultOrder: "desc",
    allowedSortFields: PRODUCT_SORT_FIELDS,
    filterColumns: PRODUCT_FILTER_COLUMNS,
  });

  const {
    stages,
    isPending: isStagesPending,
    isLoadingError: isStagesError,
  } = useProductStages();
  const filterColumns = useMemo(
    () =>
      PRODUCT_FILTER_COLUMNS.map((column) =>
        column.name === "stage"
          ? {
              ...column,
              options: stages.map((stage) => ({
                value: stage.name,
                label: <ProductStageMark name={stage.name} color={stage.color} />,
              })),
              emptyOptionsMessage: isStagesPending
                ? "Loading stages…"
                : isStagesError
                  ? "Couldn't load stages"
                  : "No stages in this workspace",
            }
          : column,
      ),
    [stages, isStagesPending, isStagesError],
  );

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

  const effectiveQuery = useMemo(
    () => ({
      ...listState.query,
      filters: mergedFilters,
    }),
    [listState.query, mergedFilters],
  );

  const {
    data: allProductsData,
    isPending: isAllProductsPending,
    isError: isAllProductsError,
    refetch: refetchAllProducts,
  } = useGetAllProducts(effectiveQuery, !isBookmarkedTab);
  const {
    data: bookmarkedProductsData,
    isPending: isBookmarkedProductsPending,
    isError: isBookmarkedProductsError,
    refetch: refetchBookmarkedProducts,
  } = useGetAllBookmarkedProducts(effectiveQuery, isBookmarkedTab);

  const data = isBookmarkedTab ? bookmarkedProductsData : allProductsData;
  const isPending = isBookmarkedTab
    ? isBookmarkedProductsPending
    : isAllProductsPending;
  const isError =
    (isBookmarkedTab ? isBookmarkedProductsError : isAllProductsError) &&
    !data;
  const refetch = isBookmarkedTab
    ? refetchBookmarkedProducts
    : refetchAllProducts;

  const products: ProductListItem[] = data?.result?.products ?? [];
  const paginationInfo = data?.result?.pagination;
  const totalCount = paginationInfo?.totalCount ?? products.length;
  const hasActiveSearchOrFilters =
    listState.query.filters.length > 0 || debouncedSearch.length > 0;

  const sorting = useMemo<SortingState>(
    () => [
      { id: listState.query.sort, desc: listState.query.order === "desc" },
    ],
    [listState.query.order, listState.query.sort],
  );

  useEffect(() => {
    if (!paginationInfo) return;
    if (paginationInfo.totalPages === 0) {
      if (listState.query.page !== 1) listState.setPage(1);
      return;
    }
    if (listState.query.page > paginationInfo.totalPages) {
      listState.setPage(1);
    }
  }, [listState.query.page, listState, paginationInfo]);

  const columns = useMemo<ColumnDef<ProductListItem>[]>(
    () => [
      {
        accessorKey: "product_plan_number",
        enableHiding: false,
        meta: { label: "PPN" },
        size: 108,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="PPN"
            tooltip="Product Plan Number · Unique identifier"
          />
        ),
        cell: ({ row }) => (
          <span className="block truncate font-ui text-label leading-4 text-muted-foreground tabular-nums">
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
          <Link
            href={`/products/${row.original._id}/product-information`}
            className="block truncate rounded-sm text-body-s leading-4 font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title={row.original.product_name}
            onClick={(event) => event.stopPropagation()}
          >
            {row.original.product_name}
          </Link>
        ),
      },
      {
        id: "project_name",
        accessorFn: (row) => row?.project?.[0]?.project_name ?? "",
        meta: { label: "Project" },
        size: 152,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Project"
            tooltip="Name of the project this product belongs to"
          />
        ),
        cell: ({ row }) => {
          const projectName = row.original.project?.[0]?.project_name;
          if (!projectName) {
            return <span className="text-body-s text-faint-foreground">—</span>;
          }
          return (
            <span
              className="block truncate text-body-s leading-4 text-fg-secondary"
              title={projectName}
            >
              {projectName}
            </span>
          );
        },
      },
      {
        id: "modifiedOn",
        accessorFn: (row) => {
          const { updatedLog, createdLog } = getAuditEntries(row.auditLogs);
          return (
            row.modifiedOn ??
            updatedLog?.actionAt ??
            row.createdOn ??
            createdLog?.actionAt ??
            ""
          );
        },
        meta: { label: "Last updated" },
        size: 128,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Last updated"
            tooltip="Date and time of last update"
          />
        ),
        cell: ({ row }) => {
          const { updatedLog, createdLog } = getAuditEntries(
            row.original.auditLogs,
          );
          const dateValue =
            row.original.modifiedOn ??
            updatedLog?.actionAt ??
            row.original.createdOn ??
            createdLog?.actionAt;
          if (!dateValue) {
            return <span className="text-body-s text-faint-foreground">—</span>;
          }
          return (
            <div className="flex min-w-0 flex-col gap-px">
              <span className="truncate text-[12.5px] leading-4 text-foreground tabular-nums">
                {formatShortDate(dateValue)}
              </span>
              <span className="truncate text-[11.5px] leading-[14px] text-muted-foreground tabular-nums">
                {formatTimeOnly(dateValue)}
              </span>
            </div>
          );
        },
      },
      {
        id: "owner_name",
        accessorFn: (row) => row.owner?.name ?? "",
        meta: { label: "Owner" },
        size: 124,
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
        size: 136,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Status"
            tooltip={PRODUCT_STATUS_HINT}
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
          <WorkspaceSortableHeader
            column={column}
            title="Stage"
            tooltip={PRODUCT_STAGE_HINT}
          />
        ),
        cell: ({ row }) => <ProductStageBadge stage={row.original.stage} className="max-w-full" showEmpty />,
      },
      {
        accessorKey: "version",
        meta: { label: "Version" },
        size: 82,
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
        size: 94,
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
        id: "department_name",
        accessorFn: (row) => row?.department?.[0]?.department_name ?? "",
        meta: { label: "Department" },
        size: 148,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Department"
            tooltip="Name of the department this product belongs to"
          />
        ),
        cell: ({ row }) => {
          const departmentName = row.original.department?.[0]?.department_name;
          if (!departmentName) {
            return <span className="text-body-s text-faint-foreground">—</span>;
          }
          return (
            <span
              className="block truncate text-body-s leading-4 text-fg-secondary"
              title={departmentName}
            >
              {departmentName}
            </span>
          );
        },
      },
      {
        id: "createdOn",
        accessorFn: (row) => {
          const { createdLog } = getAuditEntries(row.auditLogs);
          return row.createdOn ?? createdLog?.actionAt ?? "";
        },
        meta: { label: "Created" },
        size: 144,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Created"
            tooltip="User and date of creation"
          />
        ),
        cell: ({ row }) => {
          const { createdLog } = getAuditEntries(row.original.auditLogs);
          const createdAt = row.original.createdOn ?? createdLog?.actionAt;
          const createdBy = row.original.createdBy ?? createdLog?.actionBy;
          if (!createdAt && !createdBy) {
            return <span className="text-body-s text-faint-foreground">—</span>;
          }
          return (
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-body-s leading-4 font-medium text-foreground">
                {formatShortName(createdBy) || "—"}
              </span>
              {createdAt ? (
                <span className="truncate text-label leading-4 text-muted-foreground tabular-nums">
                  {formatShortDate(createdAt)}
                </span>
              ) : null}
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
          const capabilities = product.capabilities;
          const canArchive = canEdit && !!capabilities?.canArchive;
          const canCreateVersion = canEdit && !!capabilities?.canCreateVersion;
          const isContentLocked = !canEdit || !capabilities?.canEdit;
          const canSetStage = canEdit && !!capabilities?.canSetStage;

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
                  className="w-[220px] rounded-xl border border-border bg-popover p-1.5 shadow-lg"
                >
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      disabled={isContentLocked && !canSetStage}
                      className="gap-2 rounded-md text-body-s"
                      onSelect={() => {
                        setTimeout(
                          () => setActiveOverlay({ type: "edit", product }),
                          100,
                        );
                      }}
                    >
                      <Icon
                        icon={PencilEdit02Icon}
                        size={14}
                        strokeWidth={1.9}
                        className="text-icon"
                      />
                      Edit
                    </DropdownMenuItem>
                    {canCreateVersion ? (
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onSelect={() => {
                          setTimeout(
                            () =>
                              setActiveOverlay({ type: "version", product }),
                            100,
                          );
                        }}
                      >
                        <Icon
                          icon={GitBranchIcon}
                          size={14}
                          strokeWidth={1.9}
                          className="text-icon"
                        />
                        New version
                      </DropdownMenuItem>
                    ) : null}
                    {canEdit ? (
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onSelect={() => {
                          setTimeout(
                            () =>
                              setActiveOverlay({
                                type: "export-pdf",
                                product,
                              }),
                            100,
                          );
                        }}
                      >
                        <Icon
                          icon={File01Icon}
                          size={14}
                          strokeWidth={1.9}
                          className="text-icon"
                        />
                        Export to PDF
                      </DropdownMenuItem>
                    ) : null}
                  </DropdownMenuGroup>
                  {canArchive ? (
                    <>
                      <DropdownMenuSeparator className="my-1 bg-separator" />
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          variant="destructive"
                          className="gap-2 rounded-md text-body-s"
                          onSelect={() => {
                            setTimeout(
                              () =>
                                setActiveOverlay({ type: "archive", product }),
                              100,
                            );
                          }}
                        >
                          <Icon
                            icon={ArchiveIcon}
                            size={14}
                            strokeWidth={1.9}
                          />
                          Archive
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </>
                  ) : null}
                  <DropdownMenuSeparator className="my-1 bg-separator" />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      className="gap-2 rounded-md text-body-s"
                      onSelect={() => {
                        setTimeout(
                          () => setActiveOverlay({ type: "share", product }),
                          100,
                        );
                      }}
                    >
                      <Icon
                        icon={Share08Icon}
                        size={14}
                        strokeWidth={1.9}
                        className="text-icon"
                      />
                      Share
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
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [canEdit],
  );

  const table = useReactTable<ProductListItem>({
    data: products,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    manualPagination: true,
    pageCount: paginationInfo?.totalPages ?? 1,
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

  const visibleColumns = table.getVisibleLeafColumns();
  const hasExtraColumns =
    columnVisibility.department_name !== false ||
    columnVisibility.createdOn !== false;

  const headerSubtitle =
    isPending || isError
      ? "Manage labeling records, versions, and compliance readiness."
      : isBookmarkedTab
        ? `${pluralize(totalCount, "bookmarked product")}. Manage labeling records, versions, and compliance readiness.`
        : `${pluralize(totalCount, "product")}. Manage labeling records, versions, and compliance readiness.`;

  return (
    <div className="flex min-w-0 flex-col">
      <header className="relative flex shrink-0 flex-col gap-4 overflow-hidden border-b border-separator px-5 pt-5 pb-4 md:flex-row md:items-end md:justify-between md:gap-8">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div className="relative flex min-w-0 flex-col gap-1.5">
          <h1 className="font-sans text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
            Products
          </h1>
          <p className="text-[15px] leading-[22px] text-muted-foreground">
            {headerSubtitle}
          </p>
        </div>
        <div className="relative flex shrink-0 items-center gap-2">
          <ExportJobsSheet resource="products" />
          {canManageWorkspace ? (
            <Button
              asChild
              variant="outline"
              size="default"
              className={cn(
                SECONDARY_ACTION_CLASS,
                "gap-1.5 text-body-m leading-[18px]",
              )}
            >
              <Link href="/products/import">
                <Icon
                  icon={Upload04Icon}
                  size={15}
                  strokeWidth={2}
                  className="text-fg-secondary"
                />
                Import
              </Link>
            </Button>
          ) : null}
          <CreateProductDialog
            trigger={
              <Button size="default" className={PRIMARY_CTA_CLASS}>
                <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
                New product
              </Button>
            }
          />
        </div>
      </header>

      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-3">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <ToggleGroup
                type="single"
                value={activeTab}
                onValueChange={(value) => {
                  if (value) handleTabChange(value);
                }}
                aria-label="Product view"
                className="h-7 shrink-0 gap-0.5 rounded-sm border border-stroke-primary bg-muted p-0.5 dark:border-edge-2 dark:bg-surface-2"
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem
                      value="all"
                      aria-label="All products"
                      className={cn(
                        "h-[22px] w-7 min-w-0 rounded-tile border border-transparent p-0 text-icon hover:bg-transparent hover:text-foreground",
                        activeTab === "all" &&
                          "border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-card dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-3",
                      )}
                    >
                      <Icon icon={Layers01Icon} size={13} strokeWidth={2} />
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>All products</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <ToggleGroupItem
                      value="bookmarked"
                      aria-label="Bookmarked"
                      className={cn(
                        "h-[22px] w-7 min-w-0 rounded-tile border border-transparent p-0 text-icon hover:bg-transparent hover:text-foreground",
                        activeTab === "bookmarked" &&
                          "border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-card dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-3",
                      )}
                    >
                      <Icon icon={Bookmark01Icon} size={13} strokeWidth={2} />
                    </ToggleGroupItem>
                  </TooltipTrigger>
                  <TooltipContent>Bookmarked</TooltipContent>
                </Tooltip>
              </ToggleGroup>

              <div
                aria-hidden
                className="h-4 w-px shrink-0 bg-separator"
              />

              <WorkspaceTableSearchInput
                value={searchInput}
                onChange={(next) => {
                  setSearchInput(next);
                  if (listState.query.page !== 1) listState.setPage(1);
                }}
                placeholder="Search products"
                matchCount={
                  debouncedSearch && !isPending ? totalCount : undefined
                }
                className="w-[220px]"
              />

              {!isError && (
                <WorkspaceListControls
                  filters={listState.query.filters}
                  filterColumns={filterColumns}
                  onApplyFilters={listState.setFilters}
                  onClearFilters={listState.clearFilters}
                  tooltip="Filter products"
                />
              )}
            </div>

            {!isError && (
              <ShowOrHideTableColumnsDropdown
                table={table}
                onResetDefault={() =>
                  setColumnVisibility(DEFAULT_COLUMN_VISIBILITY)
                }
              />
            )}
          </div>

          <div className="overflow-x-auto">
            <Table
              className={cn(
                hasExtraColumns
                  ? "w-max min-w-full table-auto"
                  : "w-full min-w-[1240px] table-fixed",
              )}
            >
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
                              ? hasExtraColumns
                                ? 220
                                : undefined
                              : header.getSize(),
                        }}
                        className="h-9 px-3 py-0 first:pl-4 last:pr-3"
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
                {isError ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={visibleColumns.length} className="p-0">
                      <ErrorState
                        variant="panel"
                        embedded
                        icon={Alert02Icon}
                        title={
                          isBookmarkedTab
                            ? "Couldn't load bookmarked products"
                            : "Couldn't load products"
                        }
                        description="Something went wrong while fetching your products. Please try again."
                        onRetry={() => refetch()}
                        className="min-h-[380px] bg-transparent"
                      />
                    </TableCell>
                  </TableRow>
                ) : isPending ? (
                  Array.from({ length: 8 }).map((_, idx) => (
                    <TableRow
                      key={idx}
                      className="h-[56px] border-b border-separator last:border-b-0 hover:bg-transparent"
                    >
                      {visibleColumns.map((column) => (
                        <TableCell
                          key={column.id}
                          className="px-3 py-0 first:pl-4 last:pr-3"
                        >
                          {column.id === "product_plan_number" ? (
                            <Skeleton className="h-3.5 w-20" />
                          ) : column.id === "product_name" ? (
                            <Skeleton className="h-3.5 w-44" />
                          ) : column.id === "project_name" ||
                            column.id === "department_name" ? (
                            <Skeleton className="h-3.5 w-28" />
                          ) : column.id === "modifiedOn" ||
                            column.id === "createdOn" ? (
                            <div className="space-y-1.5">
                              <Skeleton className="h-3 w-20" />
                              <Skeleton className="h-2.5 w-14" />
                            </div>
                          ) : column.id === "owner_name" ? (
                            <div className="flex items-center gap-2">
                              <Skeleton className="size-5 shrink-0 rounded-full" />
                              <Skeleton className="h-3.5 w-16" />
                            </div>
                          ) : column.id === "status" ? (
                            <Skeleton className="h-[22px] w-20 rounded-sm" />
                          ) : column.id === "version" ? (
                            <Skeleton className="h-5 w-8 rounded-sm" />
                          ) : column.id === "complete_count" ? (
                            <div className="flex items-center gap-2">
                              <Skeleton className="size-[18px] shrink-0 rounded-full" />
                              <Skeleton className="h-3.5 w-9" />
                            </div>
                          ) : (
                            <Skeleton className="ml-auto size-6 rounded-sm" />
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : table.getRowModel().rows.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={visibleColumns.length} className="p-0">
                      <EmptyState
                        embedded
                        icon={isBookmarkedTab ? Bookmark01Icon : Layers01Icon}
                        title={
                          hasActiveSearchOrFilters
                            ? isBookmarkedTab
                              ? "No matching bookmarked products"
                              : "No matching products"
                            : isBookmarkedTab
                              ? "No bookmarked products"
                              : "No products yet"
                        }
                        description={
                          hasActiveSearchOrFilters
                            ? "Try adjusting your search or filters."
                            : isBookmarkedTab
                              ? "Bookmark products from the All products view to see them here."
                              : "Get started by creating a product to manage its labeling records and compliance."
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
                          ) : isBookmarkedTab ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="default"
                              className={SECONDARY_ACTION_CLASS}
                              onClick={() => handleTabChange("all")}
                            >
                              View all products
                            </Button>
                          ) : (
                            <CreateProductDialog
                              trigger={
                                <Button
                                  size="default"
                                  className="h-9 gap-1.5 rounded-md bg-invert px-3.5 text-body-s font-medium text-invert-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12)] transition-[color,background-color,transform] duration-150 ease-out hover:bg-invert/90 active:scale-[0.97]"
                                >
                                  <Icon
                                    icon={PlusSignIcon}
                                    size={14}
                                    strokeWidth={2.25}
                                  />
                                  Create product
                                </Button>
                              }
                            />
                          )
                        }
                        className="min-h-[380px] bg-transparent"
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                      className="h-[56px] cursor-pointer border-b border-separator last:border-b-0 transition-colors duration-150 ease-out hover:bg-surface-hover"
                      onClick={() => {
                        router.push(
                          `/products/${row.original._id}/product-information`,
                        );
                      }}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className="px-3 py-0 first:pl-4 last:pr-3"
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
          </div>

          {(isPending || (!isError && products.length > 0)) &&
            (isPending ? (
              <WorkspaceListPaginationSkeleton />
            ) : (
              <WorkspaceListPagination
                pagination={paginationInfo}
                onPageChange={listState.setPage}
                itemLabel={{ singular: "product", plural: "products" }}
              />
            ))}
        </section>
      </div>

      {activeOverlay?.type === "edit" && (
        <UpdateProductDialog
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
          product={activeOverlay.product}
          contentLocked={!canEdit || !activeOverlay.product.capabilities?.canEdit}
          canSetStage={canEdit && !!activeOverlay.product.capabilities?.canSetStage}
        />
      )}

      {activeOverlay?.type === "version" && (
        <DialogCreateVersion
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
          product={activeOverlay.product}
        />
      )}

      {activeOverlay?.type === "export-pdf" && (
        <DialogExportProductPDF
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
          product={activeOverlay.product}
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
    </div>
  );
}
