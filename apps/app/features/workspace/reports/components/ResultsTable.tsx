"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  Search01Icon,
} from "@hugeicons/core-free-icons";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@uprevit/ui/components/ui/table";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { PanelState } from "@/components/common/PanelState";
import { ProductCodeChip } from "@/features/workspace/products/product/ProductTabPrimitives";
import { REPORT_TOOLBAR_BUTTON_CLASS } from "@/features/workspace/reports/components/ExportButtons";
import { ReportsProduct } from "@/types/reports";
import {
  NEUTRAL_BADGE_SURFACE,
  ProductStatusBadge,
} from "@/components/common/ProductStatusBadge";
import { ProductStageBadge } from "@/components/common/ProductStageBadge";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";
import { useRouter } from "next/navigation";
import { cn } from "@uprevit/ui/lib/utils";

interface ResultsTableProps {
  products: ReportsProduct[];
  isLoading?: boolean;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  onPageChange: (page: number) => void;
  headerActions?: React.ReactNode;
  onClear: () => void;
}

type ReportColumn = {
  key: string;
  title: string;
  width: number;
  render: (product: ReportsProduct) => ReactNode;
};

const productHref = (product: ReportsProduct) =>
  `/products/${product._id}/product-information`;

const text = (value?: string | null) => (
  <span className="text-muted-foreground">{value || "—"}</span>
);
const date = (value?: string | null) => text(formatToLocalDate(value));

const REPORT_COLUMNS: ReportColumn[] = [
  {
    key: "product_plan_number",
    title: "PPN",
    width: 110,
    render: (product) => (
      <span className="text-[12.5px] font-medium text-muted-foreground tabular-nums">
        {product.product_plan_number}
      </span>
    ),
  },
  {
    key: "product_name",
    title: "Product Name",
    width: 190,
    render: (product) => (
      <Link
        href={productHref(product)}
        className="rounded-sm font-medium text-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={(event) => event.stopPropagation()}
      >
        {product.product_name}
      </Link>
    ),
  },
  { key: "project_name", title: "Project", width: 150, render: (product) => text(product.project_name) },
  { key: "department_name", title: "Department", width: 150, render: (product) => text(product.department_name) },
  {
    key: "status",
    title: "Status",
    width: 124,
    render: (product) => (
      <div className="flex items-center gap-1">
        <ProductStatusBadge status={product.status} />
        {product.is_archived ? (
          <span
            className={cn(
              NEUTRAL_BADGE_SURFACE,
              "inline-flex h-[22px] items-center rounded-sm px-2 text-label leading-4 font-medium text-muted-foreground",
            )}
          >
            Archived
          </span>
        ) : null}
      </div>
    ),
  },
  {
    key: "stage",
    title: "Stage",
    width: 140,
    render: (product) => <ProductStageBadge stage={product.stage} className="max-w-full" showEmpty />,
  },
  {
    key: "version",
    title: "Version",
    width: 80,
    render: (product) => (
      <ProductCodeChip>v{product.version || 1}</ProductCodeChip>
    ),
  },
  { key: "owner_name", title: "Owner", width: 150, render: (product) => text(product.owner_name) },
  { key: "target_date", title: "Target Date", width: 120, render: (product) => date(product.target_date) },
];

export function ResultsTable({
  products,
  isLoading,
  pagination,
  onPageChange,
  headerActions,
  onClear,
}: ResultsTableProps) {
  const router = useRouter();
    const tableWidth =
    REPORT_COLUMNS.reduce((total, column) => total + column.width, 0);
  const isEmpty = !isLoading && products.length === 0;

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex shrink-0 flex-col")}>
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 pr-3.5 pl-[18px]">
        {isLoading || !pagination ? (
          <Skeleton className="h-4 w-32" />
        ) : (
          <div className="flex items-baseline gap-1.5">
            <span className="font-sans text-[15px] leading-5 font-medium text-foreground tabular-nums">
              {pagination.total}
            </span>
            <span className="text-body-s leading-4 text-muted-foreground">
              {pagination.total === 1 ? "product found" : "products found"}
            </span>
          </div>
        )}
        {headerActions}
      </div>

      {isEmpty ? (
        <div className="border-t border-separator">
          <PanelState
            icon={Search01Icon}
            title="No products match your criteria"
            description="Try adjusting your conditions or clearing some of them."
            className="min-h-[280px]"
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClear}
                className={REPORT_TOOLBAR_BUTTON_CLASS}
              >
                Clear conditions
              </Button>
            }
          />
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <Table
            className="table-fixed"
            style={{ width: "100%", minWidth: `${tableWidth}px` }}
          >
            <colgroup>
              {REPORT_COLUMNS.map((column) => (
                <col key={column.key} style={{ width: `${column.width}px` }} />
              ))}
            </colgroup>
            <TableHeader className="border-y border-separator bg-muted/60">
              <TableRow className="border-0 hover:bg-transparent">
                {REPORT_COLUMNS.map((column) => (
                  <TableHead
                    key={column.key}
                    className="h-9 px-3 text-label leading-4 font-medium text-muted-foreground first:pl-[18px] last:pr-[18px]"
                  >
                    {column.title}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading
                ? Array.from({ length: 10 }, (_, row) => (
                    <TableRow key={row} className="h-[50px] border-separator hover:bg-transparent">
                      {REPORT_COLUMNS.map((column, index) => (
                        <TableCell key={column.key} className="px-3 first:pl-[18px] last:pr-[18px]">
                          <Skeleton className={cn("h-3.5", index === 1 ? "w-3/4" : "w-1/2")} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                : products.map((product) => (
                    <TableRow
                      key={product._id}
                      className="h-[50px] cursor-pointer border-separator transition-colors duration-150 ease-out hover:bg-subtle"
                      onClick={() => router.push(productHref(product))}
                    >
                      {REPORT_COLUMNS.map((column) => (
                        <TableCell
                          key={column.key}
                          className="truncate px-3 text-body-s leading-4 first:pl-[18px] last:pr-[18px]"
                        >
                          {column.render(product)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </div>
      )}

      {isEmpty ? null : isLoading || !pagination ? (
        <WorkspaceListPaginationSkeleton className="px-[18px]" />
      ) : (
        <WorkspaceListPagination
          className="px-[18px]"
          pagination={{
            currentPage: pagination.page,
            totalPages: pagination.totalPages,
            totalCount: pagination.total,
            limit: pagination.limit,
            hasNextPage: pagination.page < pagination.totalPages,
            hasPrevPage: pagination.page > 1,
          }}
          onPageChange={onPageChange}
          itemLabel={{
            singular: "matching product",
            plural: "matching products",
          }}
        />
      )}
    </section>
  );
}
