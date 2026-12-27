"use client";

import Link from "next/link";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "react-oidc-context";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { toast } from "sonner";
import {
  Alert02Icon,
  ArrowLeft01Icon,
  Blockchain03Icon,
} from "@hugeicons/core-free-icons";
import {
  type ColumnDef,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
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
import { ErrorState } from "@/components/common/ErrorState";
import {
  NEUTRAL_BADGE_SURFACE,
  ProductStatusBadge,
} from "@/components/common/ProductStatusBadge";
import { WorkspaceListControls } from "@/components/table/WorkspaceListControls";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import {
  ANALYTICS_METRIC_TITLES,
  STAGE_META,
  TAB_LABELS,
} from "@/data/analytics-config";
import ShowOrHideTableColumnsDropdown from "@/features/workspace/common/ShowOrHideTableColumnsDropdown";
import {
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
  WorkspaceSortableHeader,
  WorkspaceTableSearchInput,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { ExportFormatButton } from "@/features/workspace/exports/ExportFormatButton";
import { ProductCodeChip } from "@/features/workspace/products/product/ProductTabPrimitives";
import { analyticsSearchParams } from "@/hooks/analytics/useGetAnalytics";
import {
  getAnalyticsProducts,
  useGetAnalyticsProducts,
} from "@/hooks/analytics/useGetAnalyticsProducts";
import {
  type ListFilter,
  type ListFilterColumn,
  useWorkspaceListQuery,
} from "@/lib/workspace-list-query";
import type { AnalyticsFilters, AnalyticsProduct } from "@/types/analytics";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";
import { pluralize } from "@/utils/pluralize";
import { PRODUCT_STATUS_LABELS } from "@/utils/product/product-lifecycle";
import { ProductStageBadge } from "@/components/common/ProductStageBadge";
import { useProductStages } from "@/hooks/workspace/useProductStages";

const FILTER_COLUMNS: ListFilterColumn[] = [
  { name: "product_name", label: "Product Name", type: "text" },
  { name: "product_plan_number", label: "Product Plan Number", type: "text" },
  { name: "project_name", label: "Project", type: "text" },
  { name: "department_name", label: "Department", type: "text" },
  { name: "status", label: "Status", type: "text" },
  { name: "stage", label: "Stage", type: "text" },
  { name: "version", label: "Version", type: "number" },
  { name: "target_date", label: "Target Date", type: "date" },
  { name: "released_at", label: "Released On", type: "date" },
];

const SORT_FIELDS = FILTER_COLUMNS.map((column) => column.name);

type ExportColumn = {
  id: string;
  label: string;
  value: (product: AnalyticsProduct) => string;
};

const EXPORT_COLUMNS: ExportColumn[] = [
  { id: "product_plan_number", label: "PPN", value: (p) => p.product_plan_number ?? "" },
  { id: "product_name", label: "Product Name", value: (p) => p.product_name },
  { id: "project_name", label: "Project", value: (p) => p.project_name ?? "" },
  { id: "department_name", label: "Department", value: (p) => p.department_name ?? "" },
  { id: "status", label: "Status", value: (p) => PRODUCT_STATUS_LABELS[p.status] },
  { id: "stage", label: "Stage", value: (p) => p.stage?.name ?? "" },
  { id: "version", label: "Version", value: (p) => `v${p.version}` },
  { id: "target_date", label: "Target Date", value: (p) => formatToLocalDate(p.target_date) },
  { id: "released_at", label: "Released On", value: (p) => formatToLocalDate(p.released_at) },
];

function valueLabel(metric: string, value?: string) {
  if (!value) return null;
  if (metric === "status")
    return STAGE_META[value as keyof typeof STAGE_META]?.label;
  if (metric === "tab") return TAB_LABELS[value as keyof typeof TAB_LABELS];
  if (metric === "due") return formatToLocalDate(`${value}T00:00:00`);
  if (metric === "created" || metric === "released")
    return new Date(`${value}-01T00:00:00`).toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    });
  return null;
}

function TextCell({ value }: { value?: string | null }) {
  return (
    <span className="block truncate text-[12.5px] leading-4 text-muted-foreground">
      {value || "—"}
    </span>
  );
}

function DateCell({ value }: { value?: string | null }) {
  return (
    <span className="block truncate text-[12.5px] leading-4 text-foreground tabular-nums">
      {formatToLocalDate(value) || "—"}
    </span>
  );
}

export default function AnalyticsDrillDownPage() {
  const auth = useAuth();
  const { metric } = useParams<{ metric: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const value = searchParams.get("value") ?? undefined;
  const analyticsFilters: AnalyticsFilters = {
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    departmentId: searchParams.get("departmentId") ?? undefined,
    projectId: searchParams.get("projectId") ?? undefined,
  };
  const showReleased = metric === "released";
  const { stages } = useProductStages();

  const debouncedSearch = searchParams.get("q") ?? "";
  const [searchInput, setSearchInput] = useState(debouncedSearch);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [isExporting, setIsExporting] = useState(false);

  const listState = useWorkspaceListQuery({
    defaultSort: showReleased ? "released_at" : "product_name",
    defaultOrder: showReleased ? "desc" : "asc",
    allowedSortFields: SORT_FIELDS,
    filterColumns: FILTER_COLUMNS,
  });

  useEffect(() => {
    const next = searchInput.trim();
    if (next === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      if (next) params.set("q", next);
      else params.delete("q");
      params.set("page", "1");
      router.replace(`${pathname}?${params}`);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [debouncedSearch, pathname, router, searchInput, searchParams]);

  const filters = useMemo<ListFilter[]>(
    () =>
      debouncedSearch
        ? [
            ...listState.query.filters,
            { field: "product_name", operator: "contains", value: debouncedSearch },
          ]
        : listState.query.filters,
    [debouncedSearch, listState.query.filters],
  );

  const baseQuery = {
    ...analyticsFilters,
    metric,
    value,
    sort: listState.query.sort,
    order: listState.query.order,
    filters,
  };

  const { data, isPending, isError: isQueryError, refetch } =
    useGetAnalyticsProducts({
      ...baseQuery,
      page: listState.query.page,
      limit: listState.query.limit,
    });
  const isError = isQueryError && !data;
  const products = data?.data ?? [];
  const pagination = data?.pagination;
  const totalCount = pagination?.totalCount ?? 0;
  const hasActiveSearchOrFilters = filters.length > 0;

  useEffect(() => {
    if (!pagination) return;
    if (listState.query.page > Math.max(1, pagination.totalPages)) {
      listState.setPage(1);
    }
  }, [listState, pagination]);

  const sorting = useMemo<SortingState>(
    () => [{ id: listState.query.sort, desc: listState.query.order === "desc" }],
    [listState.query.order, listState.query.sort],
  );

  const columns = useMemo<ColumnDef<AnalyticsProduct>[]>(
    () => [
      {
        accessorKey: "product_plan_number",
        enableHiding: false,
        meta: { label: "PPN" },
        size: 120,
        header: ({ column }) => (
          <WorkspaceSortableHeader column={column} title="PPN" tooltip="Product Plan Number" />
        ),
        cell: ({ row }) => (
          <span className="block truncate text-label leading-4 text-muted-foreground tabular-nums">
            {row.original.product_plan_number || "—"}
          </span>
        ),
      },
      {
        accessorKey: "product_name",
        enableHiding: false,
        meta: { label: "Product Name" },
        header: ({ column }) => (
          <WorkspaceSortableHeader column={column} title="Product Name" />
        ),
        cell: ({ row }) => (
          <Link
            href={`/products/${row.original._id}/product-information`}
            title={row.original.product_name}
            onClick={(event) => event.stopPropagation()}
            className="block truncate rounded-sm text-body-s leading-4 font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {row.original.product_name}
          </Link>
        ),
      },
      {
        accessorKey: "project_name",
        meta: { label: "Project" },
        size: 160,
        header: ({ column }) => <WorkspaceSortableHeader column={column} title="Project" />,
        cell: ({ row }) => <TextCell value={row.original.project_name} />,
      },
      {
        accessorKey: "department_name",
        meta: { label: "Department" },
        size: 160,
        header: ({ column }) => <WorkspaceSortableHeader column={column} title="Department" />,
        cell: ({ row }) => <TextCell value={row.original.department_name} />,
      },
      {
        accessorKey: "status",
        meta: { label: "Status" },
        size: 136,
        header: ({ column }) => <WorkspaceSortableHeader column={column} title="Status" />,
        cell: ({ row }) => <ProductStatusBadge status={row.original.status} />,
      },
      {
        id: "stage",
        accessorFn: (row) => row.stage?.name ?? "",
        meta: { label: "Stage" },
        size: 150,
        header: ({ column }) => <WorkspaceSortableHeader column={column} title="Stage" />,
        cell: ({ row }) => <ProductStageBadge stage={row.original.stage} className="max-w-full" showEmpty />,
      },
      {
        accessorKey: "version",
        meta: { label: "Version" },
        size: 96,
        header: ({ column }) => <WorkspaceSortableHeader column={column} title="Version" />,
        cell: ({ row }) => <ProductCodeChip>v{row.original.version}</ProductCodeChip>,
      },
      {
        accessorKey: "target_date",
        meta: { label: "Target Date" },
        size: 128,
        header: ({ column }) => <WorkspaceSortableHeader column={column} title="Target Date" />,
        cell: ({ row }) => <DateCell value={row.original.target_date} />,
      },
      ...(showReleased
        ? [
            {
              accessorKey: "released_at",
              meta: { label: "Released On" },
              size: 128,
              header: ({ column }) => (
                <WorkspaceSortableHeader column={column} title="Released On" />
              ),
              cell: ({ row }) => <DateCell value={row.original.released_at} />,
            } satisfies ColumnDef<AnalyticsProduct>,
          ]
        : []),
    ],
    [showReleased],
  );

  const table = useReactTable<AnalyticsProduct>({
    data: products,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    manualPagination: true,
    pageCount: pagination?.totalPages ?? 1,
    enableSortingRemoval: false,
    onSortingChange: (updater) => {
      const next = (typeof updater === "function" ? updater(sorting) : updater)[0];
      if (next) listState.setSort(next.id, next.desc ? "desc" : "asc");
    },
    onColumnVisibilityChange: setColumnVisibility,
    state: { sorting, columnVisibility },
  });

  const visibleColumns = table.getVisibleLeafColumns();
  const { canEdit: canExport } = useWorkspaceAccess();
  const title = ANALYTICS_METRIC_TITLES[metric] ?? "Products";
  const subtitle =
    metric === "stage"
      ? value === "none"
        ? "No stage"
        : (stages.find((stage) => stage.id === value)?.name ?? null)
      : valueLabel(metric, value);
  const backQuery = analyticsSearchParams(analyticsFilters).toString();
  const badges = [isError ? null : pluralize(totalCount, "product"), subtitle].filter(
    (badge): badge is string => Boolean(badge),
  );

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const [{ data: rows }, { exportTableToWorkbook }] = await Promise.all([
        getAnalyticsProducts({ auth, query: baseQuery }),
        import("@/lib/import-export"),
      ]);
      const visibleIds = new Set(visibleColumns.map((column) => column.id));
      const exportColumns = EXPORT_COLUMNS.filter((column) => visibleIds.has(column.id));
      const cells: Record<string, string> = {};
      rows.forEach((product, row) =>
        exportColumns.forEach((column, col) => {
          cells[`${row},${col}`] = column.value(product);
        }),
      );
      exportTableToWorkbook(
        {
          headers: Object.fromEntries(exportColumns.map((column, col) => [col, column.label])),
          columnTypes: {},
          cells,
          columnCount: exportColumns.length,
          columnSizing: Object.fromEntries(
            exportColumns.map((column, col) => [
              `col-${col}`,
              column.id === "product_name" ? 280 : 150,
            ]),
          ),
        },
        `${title.toLowerCase().replaceAll(" ", "-")}-${new Date().toISOString().split("T")[0]}.xlsx`,
      );
      if (totalCount > rows.length) {
        toast.info(
          `Exported the first ${rows.length} of ${totalCount} matching products.`,
        );
      }
    } catch {
      toast.error("Couldn't export products. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const clearSearchAndFilters = () => {
    setSearchInput("");
    const params = new URLSearchParams(searchParams);
    params.delete("q");
    params.delete("filters");
    params.set("page", "1");
    router.replace(`${pathname}?${params}`);
  };

  return (
    <div className="flex min-w-0 flex-col">
      <header className="relative flex shrink-0 flex-col gap-4 overflow-hidden border-b border-separator px-5 pt-5 pb-4">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div className="relative flex min-w-0 items-start gap-3">
          <Link
            href={`/analytics${backQuery ? `?${backQuery}` : ""}`}
            aria-label="Back to analytics"
            className="mt-1.5 flex size-[30px] shrink-0 items-center justify-center rounded-md border border-border bg-card text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-colors duration-150 ease-out hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon icon={ArrowLeft01Icon} size={15} strokeWidth={2} />
          </Link>
          <div className="flex min-w-0 flex-col gap-2">
            <h1 className="font-sans text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
              {title}
            </h1>
            {isPending ? (
              <div className="flex h-[22px] items-center gap-1.5">
                <Skeleton className="h-[22px] w-20 rounded-sm" />
                <Skeleton className="h-[22px] w-24 rounded-sm" />
              </div>
            ) : badges.length ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {badges.map((badge) => (
                  <span
                    key={badge}
                    className={cn(
                      NEUTRAL_BADGE_SURFACE,
                      "rounded-sm px-2 py-[3px] text-label leading-4 font-medium tabular-nums",
                    )}
                  >
                    {badge}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-3">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <WorkspaceTableSearchInput
                value={searchInput}
                onChange={setSearchInput}
                placeholder="Search products"
                matchCount={debouncedSearch && !isPending ? totalCount : undefined}
              />
              {!isError && (
                <WorkspaceListControls
                  filters={listState.query.filters}
                  filterColumns={FILTER_COLUMNS}
                  onApplyFilters={listState.setFilters}
                  onClearFilters={listState.clearFilters}
                  tooltip="Filter products"
                />
              )}
            </div>
            {!isError && (
              <div className="flex shrink-0 items-center gap-2">
                {canExport ? (
                  <ExportFormatButton
                    format="excel"
                    tooltip="Export list as Excel"
                    onClick={handleExport}
                    disabled={isPending || !totalCount}
                    isPending={isExporting}
                  />
                ) : null}
                <ShowOrHideTableColumnsDropdown
                  table={table}
                  onResetDefault={() => setColumnVisibility({})}
                />
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <Table className="w-full min-w-[1300px] table-fixed">
              <TableHeader className="border-y border-separator bg-muted/50">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="border-b-0 hover:bg-transparent">
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        style={{
                          width: header.id === "product_name" ? undefined : header.getSize(),
                        }}
                        className="h-9 px-3 py-0 first:pl-4 last:pr-4"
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
                {isError ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={visibleColumns.length} className="p-0">
                      <ErrorState
                        variant="panel"
                        embedded
                        icon={Alert02Icon}
                        title="Couldn't load products"
                        description="Something went wrong while fetching these products. Please try again."
                        onRetry={() => refetch()}
                        className="min-h-[380px] bg-transparent"
                      />
                    </TableCell>
                  </TableRow>
                ) : isPending ? (
                  Array.from({ length: 8 }, (_, index) => (
                    <TableRow
                      key={index}
                      className="h-[56px] border-b border-separator last:border-b-0 hover:bg-transparent"
                    >
                      {visibleColumns.map((column) => (
                        <TableCell key={column.id} className="px-3 py-0 first:pl-4 last:pr-4">
                          {column.id === "status" ? (
                            <Skeleton className="h-[22px] w-20 rounded-sm" />
                          ) : column.id === "version" ? (
                            <Skeleton className="h-5 w-8 rounded-sm" />
                          ) : (
                            <Skeleton
                              className={cn(
                                "h-3.5",
                                column.id === "product_name" ? "w-44" : "w-20",
                              )}
                            />
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : products.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={visibleColumns.length} className="p-0">
                      <EmptyState
                        embedded
                        icon={Blockchain03Icon}
                        title={
                          hasActiveSearchOrFilters
                            ? "No matching products"
                            : "No products match this selection"
                        }
                        description={
                          hasActiveSearchOrFilters
                            ? "Try adjusting your search or filters."
                            : "Try a different period or scope on the analytics page."
                        }
                        action={
                          hasActiveSearchOrFilters ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="default"
                              className={SECONDARY_ACTION_CLASS}
                              onClick={clearSearchAndFilters}
                            >
                              Clear filters
                            </Button>
                          ) : null
                        }
                        className="min-h-[380px] bg-transparent"
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      className="h-[56px] cursor-pointer border-b border-separator last:border-b-0 transition-colors duration-150 ease-out hover:bg-surface-hover"
                      onClick={() =>
                        router.push(`/products/${row.original._id}/product-information`)
                      }
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="px-3 py-0 first:pl-4 last:pr-4">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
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
                pagination={pagination}
                onPageChange={listState.setPage}
                itemLabel={{ singular: "product", plural: "products" }}
              />
            ))}
        </section>
      </div>
    </div>
  );
}
