"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowUpRight01Icon,
  Invoice01Icon,
  MoreHorizontalIcon,
  NewOfficeIcon,
  RefreshIcon,
  TimelineEventIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { EmptyState } from "@/components/common/EmptyState";
import {
  ErrorState,
  TABLE_BODY_STATE_MIN_HEIGHT,
} from "@/components/common/ErrorState";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import {
  PLATFORM_TABLE_CELL_CLASS,
  PLATFORM_TABLE_HEADER_CLASS,
  PLATFORM_TABLE_ROW_CLASS,
  PlatformBillingChip,
  PlatformPanelTitle,
  PlatformWorkspaceTile,
  PlatformWorkspacesTableBodySkeleton,
} from "@/features/platform-admin/PlatformAdminPrimitives";
import {
  WORKSPACE_PANEL_CLASS,
  WorkspaceSortableHeader,
  WorkspaceTableSearchInput,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  SETTINGS_BUTTON_CLASS,
  SettingsDotChip,
} from "@/features/workspace/settings/SettingsPrimitives";
import { useGetPlatformWorkspaces } from "@/hooks/platform-admin/useGetPlatformWorkspaces";
import {
  mapPlatformPagination,
  usePlatformAdminListQuery,
} from "@/lib/platform-admin-list-query";
import type { PlatformWorkspaceListItem } from "@/types/platform-admin";

const WORKSPACE_SORT_FIELDS = ["workspaceName", "companyName", "memberCount"];

const WORKSPACE_FILTER_COLUMNS = [
  { name: "workspaceName", label: "Workspace", type: "text" as const },
  { name: "companyName", label: "Company", type: "text" as const },
];

const EMPTY_VALUE = <span className="text-body-s text-faint-foreground">—</span>;

function WorkspaceRowActions({ workspaceId }: { workspaceId: string }) {
  const base = `/platform-admin/workspaces/${workspaceId}`;

  return (
    <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Workspace actions"
            className="size-7 rounded-sm text-icon hover:bg-surface-hover hover:text-foreground data-[state=open]:border data-[state=open]:border-border data-[state=open]:bg-card data-[state=open]:text-foreground"
          >
            <Icon icon={MoreHorizontalIcon} size={15} strokeWidth={2} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem asChild>
            <Link href={base}>
              <Icon icon={NewOfficeIcon} size={14} strokeWidth={1.8} />
              Open workspace
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`${base}/usage-events`}>
              <Icon icon={TimelineEventIcon} size={14} strokeWidth={1.8} />
              Usage events
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`${base}/invoices`}>
              <Icon icon={Invoice01Icon} size={14} strokeWidth={1.8} />
              Invoices
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function getColumns(showCadence: boolean): ColumnDef<PlatformWorkspaceListItem>[] {
  const columns: ColumnDef<PlatformWorkspaceListItem>[] = [
    {
      accessorKey: "workspaceName",
      size: 260,
      header: ({ column }) => (
        <WorkspaceSortableHeader column={column} title="Workspace" />
      ),
      cell: ({ row }) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <PlatformWorkspaceTile
            name={row.original.workspaceName}
            logo={row.original.logo}
          />
          <div className="grid min-w-0">
            <Link
              href={`/platform-admin/workspaces/${row.original.id}`}
              onClick={(event) => event.stopPropagation()}
              className="truncate rounded-sm text-body-s leading-4 font-medium text-foreground outline-none hover:underline hover:underline-offset-2 focus-visible:ring-2 focus-visible:ring-ring"
            >
              {row.original.workspaceName}
            </Link>
            {(!!row.original.offboardingRequests || row.original.deleteBy) && (
              <Link
                href={`/platform-admin/workspaces/${row.original.id}?tab=offboarding`}
                onClick={(event) => event.stopPropagation()}
                className="mt-1 rounded-sm text-label text-fg-secondary underline-offset-2 hover:text-foreground hover:underline focus-visible:ring-2"
              >
                {!!row.original.offboardingRequests && `${row.original.offboardingRequests} pending · `}
                {row.original.deleteBy ? `Delete by ${row.original.deleteBy.slice(0, 10)}` : "Review offboarding"}
              </Link>
            )}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "companyName",
      header: ({ column }) => (
        <WorkspaceSortableHeader column={column} title="Company" />
      ),
      cell: ({ row }) => (
        <span className="block truncate text-body-s leading-4 text-fg-secondary">
          {row.original.companyName || "—"}
        </span>
      ),
    },
    {
      accessorKey: "memberCount",
      size: 100,
      header: ({ column }) => (
        <WorkspaceSortableHeader column={column} title="Users" />
      ),
      cell: ({ row }) => (
        <span className="text-body-s leading-4 text-foreground tabular-nums">
          {row.original.memberCount}
        </span>
      ),
    },
    {
      id: "billing",
      size: 160,
      enableSorting: false,
      header: ({ column }) => (
        <WorkspaceSortableHeader column={column} title="Billing" />
      ),
      cell: ({ row }) => (
        <PlatformBillingChip
          status={row.original.billing.status}
          pastDue={row.original.billing.pastDue}
        />
      ),
    },
    {
      id: "limits",
      size: 140,
      enableSorting: false,
      header: ({ column }) => (
        <WorkspaceSortableHeader column={column} title="Limits" />
      ),
      cell: ({ row }) =>
        row.original.billing.status === "not_set" ? (
          EMPTY_VALUE
        ) : (
          <SettingsDotChip tone={row.original.billing.limitsEnabled ? "info" : "neutral"}>
            {row.original.billing.limitsEnabled ? "Limits on" : "Limits off"}
          </SettingsDotChip>
        ),
    },
  ];

  if (showCadence) {
    columns.push({
      id: "cadence",
      size: 120,
      enableSorting: false,
      header: ({ column }) => (
        <WorkspaceSortableHeader column={column} title="Cadence" />
      ),
      cell: ({ row }) =>
        row.original.billing.billingCadence ? (
          <span className="text-body-s leading-4 text-fg-secondary capitalize">
            {row.original.billing.billingCadence}
          </span>
        ) : (
          EMPTY_VALUE
        ),
    });
  }

  columns.push({
    id: "actions",
    size: 56,
    enableSorting: false,
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <WorkspaceRowActions workspaceId={row.original.id} />,
  });

  return columns;
}

export function PlatformWorkspacesTable({
  variant = "full",
}: {
  variant?: "overview" | "full";
}) {
  const router = useRouter();
  const isOverview = variant === "overview";
  const listState = usePlatformAdminListQuery({
    defaultSort: "workspaceName",
    defaultOrder: "asc",
    allowedSortFields: WORKSPACE_SORT_FIELDS,
    filterColumns: WORKSPACE_FILTER_COLUMNS,
  });

  const { data, isPending, isError, isFetching, refetch } =
    useGetPlatformWorkspaces({
      page: listState.query.page,
      limit: listState.query.limit,
      sort: listState.query.sort,
      order: listState.query.order,
      search: listState.query.search,
    });

  const paginationInfo = mapPlatformPagination(data?.pagination);
  const columns = useMemo(() => getColumns(!isOverview), [isOverview]);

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

  const table = useReactTable({
    data: data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    manualPagination: true,
    pageCount: paginationInfo?.totalPages ?? 1,
    enableSortingRemoval: false,
    state: { sorting },
    onSortingChange: (updater) => {
      const next = (typeof updater === "function" ? updater(sorting) : updater)[0];
      if (next) listState.setSort(next.id, next.desc ? "desc" : "asc");
    },
  });

  const search = (
    <WorkspaceTableSearchInput
      value={listState.searchDraft}
      onChange={listState.setSearchDraft}
      placeholder={isOverview ? "Search workspaces…" : "Search workspace or company…"}
    />
  );

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex shrink-0 flex-col")}>
      <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 py-2 pr-3 pl-4">
        {isOverview ? (
          <>
            <PlatformPanelTitle title="Customer workspaces" count={paginationInfo?.totalCount} />
            <div className="flex items-center gap-2">
              {search}
              <Button asChild variant="outline" className={SETTINGS_BUTTON_CLASS}>
                <Link href="/platform-admin/workspaces">
                  Show all
                  <Icon icon={ArrowUpRight01Icon} size={12} strokeWidth={1.8} />
                </Link>
              </Button>
            </div>
          </>
        ) : (
          <>
            {search}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Refresh workspaces"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="size-7 rounded-sm border-border bg-card text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground"
                >
                  <Icon
                    icon={RefreshIcon}
                    size={14}
                    strokeWidth={1.8}
                    className={cn(isFetching && "animate-spin")}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Refresh</TooltipContent>
            </Tooltip>
          </>
        )}
      </div>

      {isError && !data ? (
        <ErrorState
          variant="panel"
          embedded
          icon={NewOfficeIcon}
          title="Failed to load workspaces"
          onRetry={() => refetch()}
          className={cn(TABLE_BODY_STATE_MIN_HEIGHT, "border-t border-separator")}
        />
      ) : (
        <>
          <div className="w-full overflow-x-auto">
            <Table className="w-full min-w-[860px] table-fixed">
              <TableHeader className={PLATFORM_TABLE_HEADER_CLASS}>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="border-b-0 hover:bg-transparent">
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        style={
                          header.column.id === "companyName"
                            ? undefined
                            : { width: `${header.getSize()}px` }
                        }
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
                {isPending ? (
                  <PlatformWorkspacesTableBodySkeleton showCadence={!isOverview} />
                ) : table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      onClick={() => router.push(`/platform-admin/workspaces/${row.original.id}`)}
                      className={cn(PLATFORM_TABLE_ROW_CLASS, "cursor-pointer")}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className={PLATFORM_TABLE_CELL_CLASS}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={columns.length} className="p-0">
                      <EmptyState
                        embedded
                        icon={NewOfficeIcon}
                        title="No workspaces found"
                        description={listState.query.search ? "Try a different search" : undefined}
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          {isPending ? (
            <WorkspaceListPaginationSkeleton />
          ) : (
            <WorkspaceListPagination
              pagination={paginationInfo}
              onPageChange={listState.setPage}
              itemLabel={{ singular: "workspace", plural: "workspaces" }}
            />
          )}
        </>
      )}
    </section>
  );
}
