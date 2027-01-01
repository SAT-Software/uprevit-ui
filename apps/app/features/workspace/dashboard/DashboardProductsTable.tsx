"use client";

import { EmptyState } from "@/components/common/EmptyState";
import { ProductProgressCell } from "@/components/common/ProductProgressCell";
import {
  Column,
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";

import { TableBodySkeleton } from "@/components/table/TableBodySkeleton";
import { useGetAllProducts } from "@/hooks/product/useGetAllProducts";
import type {
  AuditLog,
  ProductActiveWorkflow,
  ProductReleasedVersion,
  ProductStageRef,
  ProductStatus,
  ProductTeam,
} from "@/types/product";
import { ProductOwnerCell } from "@/features/workspace/products/ProductMemberAvatar";
import {
  Alert02Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  Blockchain03Icon,
  SearchSquareIcon,
  UnfoldMoreIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useAuth } from "react-oidc-context";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@uprevit/ui/components/ui/toggle-group";
import ShowOrHideTableColumnsDropdown from "../common/ShowOrHideTableColumnsDropdown";
import {
  ErrorState,
  TABLE_BODY_STATE_MIN_HEIGHT,
} from "@/components/common/ErrorState";
import {
  ProductStatusCell,
  ProductVersionCell,
} from "@/features/workspace/products/ProductLifecycleCells";
import { ProductStageBadge } from "@/components/common/ProductStageBadge";
import { PRODUCT_STAGE_HINT } from "@/utils/product/product-stage";
import { IMPORT_TEMPLATE_URL } from "@/features/workspace/products/import/ProductImportUpload";
import {
  DashboardPanel,
  DashboardPanelHeader,
  DashboardViewAllLink,
} from "./DashboardPanel";

const PRODUCT_FILTER_OPTIONS = [
  { value: "all", label: "Show all products", icon: Blockchain03Icon },
  { value: "mine", label: "Show products owned by me", icon: UserIcon },
  { value: "in_review", label: "Show products in review", icon: SearchSquareIcon },
] as const;

type ProductFilter = (typeof PRODUCT_FILTER_OPTIONS)[number]["value"];

const EMPTY_DESCRIPTIONS: Record<ProductFilter, string> = {
  all: "Create one with New product, or bring many in from the Uprevit import template.",
  mine: "You don't own any products yet.",
  in_review: "No products are in review right now.",
};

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
  product_plan_number: string;
  project_id: string;
  project_name?: string;
  department_name?: string;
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

const columnHeaderMap = [
  {
    title: "PPN",
    info: "Product Plan Number - Unique identifier for the product plan",
  },
  {
    title: "Product name",
    info: "Name of the product",
  },
  {
    title: "Project",
    info: "Name of the project this product belongs to",
  },
  { title: "Owner", info: "Product Owner accountable for this product" },
  {
    title: "Status",
    info: "Lifecycle status of the product: Draft, Submitted, In Review, Released or Obsolete",
  },
  {
    title: "Version",
    info: "Latest version number of the product",
  },
  {
    title: "Progress",
    info: "Completion progress in percentage of the product. How many tabs are completed out of 7",
  },
];

const SortableHeader = ({
  column,
  title,
}: {
  column: Column<Item, unknown>;
  title: string;
}) => {
  const sorted = column.getIsSorted();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => column.toggleSorting(sorted === "asc")}
          className="group flex h-[34px] w-full cursor-pointer items-center gap-1 text-label leading-4 font-medium text-muted-foreground outline-none transition-colors duration-150 ease-out hover:text-foreground focus-visible:text-foreground"
        >
          <span className="truncate">{title}</span>
          <Icon
            icon={
              sorted === "desc"
                ? ArrowDown01Icon
                : sorted === "asc"
                  ? ArrowUp01Icon
                  : UnfoldMoreIcon
            }
            size={10}
            strokeWidth={2.5}
            className="shrink-0 text-faint-foreground transition-colors duration-150 ease-out group-hover:text-foreground"
          />
        </button>
      </TooltipTrigger>
      <TooltipContent>
        {columnHeaderMap.find((col) => col.title === title)?.info}
      </TooltipContent>
    </Tooltip>
  );
};

const columns: ColumnDef<Item>[] = [
  {
    accessorKey: "product_plan_number",
    enableHiding: false,
    meta: { label: "PPN" },
    size: 96,
    header: ({ column }) => <SortableHeader column={column} title="PPN" />,
    cell: ({ row }) => {
      const ppn = row.getValue("product_plan_number");
      return (
        <div className="truncate font-ui tabular-nums text-label leading-4 text-muted-foreground">
          {ppn as string}
        </div>
      );
    },
  },
  {
    accessorKey: "product_name",
    enableHiding: false,
    meta: { label: "Product name" },
    size: 250,
    minSize: 150,
    header: ({ column }) => (
      <SortableHeader column={column} title="Product name" />
    ),
    cell: ({ row }) => {
      return (
        <Link
        href={`/products/${row.original._id}/product-information`}
        className="block truncate rounded-sm text-body-s leading-4 font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title={row.getValue("product_name")}
        onClick={(event) => event.stopPropagation()}
      >
        {row.getValue("product_name")}
      </Link>
      );
    },
  },
  {
    accessorKey: "project_name",
    meta: { label: "Project" },
    size: 150,
    header: ({ column }) => <SortableHeader column={column} title="Project" />,
    cell: ({ row }) => {
      const project_name = row.original?.project?.[0]?.project_name;

      return (
        <div className="truncate text-body-s leading-4 text-fg-secondary">
          {project_name}
        </div>
      );
    },
  },
  {
    id: "owner_name",
    accessorFn: (row) => row.owner?.name ?? "",
    meta: { label: "Owner" },
    size: 140,
    header: ({ column }) => <SortableHeader column={column} title="Owner" />,
    cell: ({ row }) => <ProductOwnerCell owner={row.original.owner} />,
  },
  {
    accessorKey: "status",
    meta: { label: "Status" },
    size: 132,
    minSize: 120,
    maxSize: 170,
    header: ({ column }) => <SortableHeader column={column} title="Status" />,
    cell: ({ row }) => (
      <ProductStatusCell
        status={row.original?.status}
        activeWorkflow={row.original?.active_workflow}
      />
    ),
  },
  {
    id: "stage",
    accessorFn: (row) => row.stage?.name ?? "",
    meta: { label: "Stage" },
    size: 140,
    minSize: 110,
    maxSize: 200,
    enableSorting: false,
    header: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="flex h-[34px] w-full items-center text-label leading-4 font-medium text-muted-foreground">
            Stage
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-64">{PRODUCT_STAGE_HINT}</TooltipContent>
      </Tooltip>
    ),
    cell: ({ row }) => <ProductStageBadge stage={row.original?.stage} className="max-w-full" showEmpty />,
  },
  {
    accessorKey: "version",
    meta: { label: "Version" },
    size: 80,
    minSize: 80,
    maxSize: 110,
    header: ({ column }) => <SortableHeader column={column} title="Version" />,
    cell: ({ row }) => (
      <ProductVersionCell
        productId={row.original._id}
        version={row.original.version}
        releasedVersion={row.original?.released_version}
      />
    ),
  },
  {
    accessorKey: "complete_count",
    meta: { label: "Progress" },
    size: 90,
    minSize: 90,
    maxSize: 90,
    header: ({ column }) => <SortableHeader column={column} title="Progress" />,
    cell: ({ row }) => <ProductProgressCell product={row.original} />,
  },
];

export default function DashboardProductsTable() {
  const auth = useAuth();
  const router = useRouter();
  const [filter, setFilter] = useState<ProductFilter>("all");
  const [sorting, setSorting] = useState<SortingState>([]);
  const userId = auth.user?.profile?.userId as string | undefined;
  const { data, isPending, error, refetch } = useGetAllProducts(
    {
      limit: 5,
      sort: "actionAt",
      order: "desc",
      ownerId: filter === "mine" ? userId : undefined,
      status: filter === "in_review" ? ["in_review"] : undefined,
    },
    filter !== "mine" || Boolean(userId),
  );
  const isError = !!error && !data;
  const isInitialLoading = isPending && filter === "all" && !data;

  const recentProductsData = useMemo<Item[]>(
    () =>
      Array.isArray(data?.result?.products)
        ? (data.result.products as Item[])
        : [],
    [data],
  );

  const table = useReactTable({
    data: recentProductsData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
  });
  const rows = table.getRowModel().rows;
  const columnCount = table.getVisibleLeafColumns().length;

  function renderBody() {
    if (isPending) {
      return <TableBodySkeleton columnCount={columnCount} rowCount={5} />;
    }

    if (rows.length === 0) {
      return (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={columnCount} className="p-0">
            <EmptyState
              embedded
              icon={Blockchain03Icon}
              title={filter === "all" ? "No products yet" : "No products found"}
              description={EMPTY_DESCRIPTIONS[filter]}
              action={
                filter === "all" ? (
                  <Button asChild variant="outline" size="sm">
                    <a href={IMPORT_TEMPLATE_URL} download>
                      Download template
                    </a>
                  </Button>
                ) : undefined
              }
              className={TABLE_BODY_STATE_MIN_HEIGHT}
            />
          </TableCell>
        </TableRow>
      );
    }

    return rows.map((row) => (
      <TableRow
        key={row.id}
        className="h-12 border-separator hover:bg-surface-hover"
        onClick={() =>
          row.original._id &&
          router.push(`/products/${row.original._id}/product-information`)
        }
      >
        {row.getVisibleCells().map((cell, index) => (
          <TableCell
            key={cell.id}
            style={{ width: `${cell.column.getSize()}px` }}
            className={cn("py-0 pr-0 pl-3", index === 0 && "pl-4")}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        ))}
      </TableRow>
    ));
  }

  return (
    <DashboardPanel>
      <DashboardPanelHeader
        title="Recent products"
        className={cn("h-12 pr-2.5", !isError && "border-b-0")}
      >
        {isInitialLoading ? (
          <>
            <Skeleton className="h-7 w-[82px] rounded-sm" />
            <Skeleton className="size-7 rounded-sm" />
          </>
        ) : (
          (!isError || filter !== "all") && (
            <>
              <ToggleGroup
                type="single"
                value={filter}
                onValueChange={(value) =>
                  value && setFilter(value as ProductFilter)
                }
                aria-label="Filter recent products"
                className="h-7 gap-0.5 rounded-sm border border-stroke-primary bg-muted p-0.5"
              >
                {PRODUCT_FILTER_OPTIONS.map((option) => {
                  const isActive = filter === option.value;
                  return (
                    <Tooltip key={option.value}>
                      <TooltipTrigger asChild>
                        <ToggleGroupItem
                          value={option.value}
                          aria-label={option.label}
                          className={cn(
                            "h-[22px] w-6 min-w-0 rounded-tile border border-transparent p-0 text-faint-foreground hover:bg-transparent hover:text-foreground",
                            isActive &&
                              "border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-card dark:bg-surface-3 dark:hover:bg-surface-3",
                          )}
                        >
                          <Icon icon={option.icon} size={14} strokeWidth={2} />
                        </ToggleGroupItem>
                      </TooltipTrigger>
                      <TooltipContent>{option.label}</TooltipContent>
                    </Tooltip>
                  );
                })}
              </ToggleGroup>
              {!isError && <ShowOrHideTableColumnsDropdown table={table} />}
            </>
          )
        )}
        <DashboardViewAllLink href="/products" label="View all products" />
      </DashboardPanelHeader>
      {isError ? (
        <ErrorState
          variant="panel"
          embedded
          icon={Alert02Icon}
          title="Couldn't load products"
          description="Something went wrong while fetching recent products. Please try again."
          onRetry={() => refetch()}
          className={cn(TABLE_BODY_STATE_MIN_HEIGHT, "bg-transparent")}
        />
      ) : (
        <Table>
          <TableHeader className="h-[34px] border-y border-file-line bg-muted">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-0 hover:bg-transparent"
              >
                {headerGroup.headers.map((header, index) => (
                  <TableHead
                    key={header.id}
                    style={{ width: `${header.getSize()}px` }}
                    className={cn(
                      "h-[34px] py-0 pr-0 pl-3",
                      index === 0 && "pl-4",
                    )}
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
          <TableBody>{renderBody()}</TableBody>
        </Table>
      )}
    </DashboardPanel>
  );
}
