"use client";

import { useEffect, useMemo } from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { CheckListIcon, RefreshIcon } from "@hugeicons/core-free-icons";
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
import {
  ErrorState,
  TABLE_BODY_STATE_MIN_HEIGHT,
} from "@/components/common/ErrorState";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import {
  PLATFORM_TABLE_CELL_CLASS,
  PLATFORM_TABLE_HEAD_CLASS,
  PLATFORM_TABLE_HEADER_CLASS,
  PLATFORM_TABLE_ROW_CLASS,
  PlatformPanelTitle,
} from "@/features/platform-admin/PlatformAdminPrimitives";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  SETTINGS_BUTTON_CLASS,
  SettingsDotChip,
  type SettingsDotTone,
} from "@/features/workspace/settings/SettingsPrimitives";
import { useGetUsageEvents } from "@/hooks/platform-admin/useGetUsageEvents";
import { useRetryUsageEventSync } from "@/hooks/platform-admin/useRetryUsageEventSync";
import { mapPlatformPagination } from "@/lib/platform-admin-list-query";
import {
  useWorkspaceListQuery,
  WORKSPACE_LIST_LIMIT,
} from "@/lib/workspace-list-query";
import type {
  UsageEvent,
  UsageEventChargebeeSyncStatus,
  UsageEventSource,
} from "@/types/billing";
import { formatToLocalDateTime } from "@/utils/formatDateAndTimeLocal";

const SOURCE_LABELS: Record<UsageEventSource, string> = {
  user_activation: "Seat activation",
  export_job: "Export",
  upload_commit: "Upload",
  storage_snapshot: "Storage snapshot",
  platform_adjustment: "Adjustment",
};

const SYNC_TONES: Record<UsageEventChargebeeSyncStatus, SettingsDotTone> = {
  synced: "success",
  failed: "destructive",
  pending: "warning",
  pending_link: "neutral",
  manual_correction_required: "destructive",
};

const RETRYABLE_SYNC_STATUSES = new Set([
  "pending",
  "failed",
  "pending_link",
  "manual_correction_required",
]);

function eventTypeLabel(event: UsageEvent): string {
  return SOURCE_LABELS[event.source] ?? event.metric.replace(/_/g, " ");
}

function deduplicationId(event: UsageEvent): string {
  return event.chargebeeSync?.deduplicationId ?? event.sourceId;
}

export function PlatformUsageEventsTable({ workspaceId }: { workspaceId: string }) {
  const listState = useWorkspaceListQuery({
    defaultSort: "occurredAt",
    defaultOrder: "desc",
    allowedSortFields: ["occurredAt"],
    filterColumns: [],
  });

  const { data, isPending, isError, refetch } = useGetUsageEvents(workspaceId, {
    page: listState.query.page,
    limit: WORKSPACE_LIST_LIMIT,
  });
  const { retryEvent } = useRetryUsageEventSync(workspaceId);

  const paginationInfo = mapPlatformPagination(data?.pagination);

  useEffect(() => {
    if (!paginationInfo) return;
    if (paginationInfo.totalPages === 0) {
      if (listState.query.page !== 1) listState.setPage(1);
      return;
    }
    if (listState.query.page > paginationInfo.totalPages) {
      listState.setPage(1);
    }
  }, [listState, paginationInfo]);

  const columns = useMemo<ColumnDef<UsageEvent>[]>(
    () => [
      {
        accessorKey: "occurredAt",
        header: "Occurred",
        cell: ({ row }) => (
          <span className="text-body-s leading-4 whitespace-nowrap text-fg-secondary tabular-nums">
            {formatToLocalDateTime(row.original.occurredAt)}
          </span>
        ),
        size: 200,
      },
      {
        id: "event",
        header: "Event",
        cell: ({ row }) => (
          <span className="text-body-s leading-4 font-medium text-foreground">
            {eventTypeLabel(row.original)}
          </span>
        ),
        size: 160,
      },
      {
        id: "chargebeeSync",
        header: "Chargebee sync",
        cell: ({ row }) => {
          const status = row.original.chargebeeSync?.status;
          if (!status) {
            return <span className="text-body-s text-faint-foreground">—</span>;
          }
          return (
            <SettingsDotChip tone={SYNC_TONES[status] ?? "neutral"} className="capitalize">
              {status.replace(/_/g, " ")}
            </SettingsDotChip>
          );
        },
        size: 200,
      },
      {
        id: "dedupId",
        header: "Dedup ID",
        cell: ({ row }) => (
          <span
            className="block truncate text-label leading-4 text-muted-foreground tabular-nums"
            title={deduplicationId(row.original)}
          >
            {deduplicationId(row.original)}
          </span>
        ),
      },
      {
        id: "actions",
        header: () => null,
        cell: ({ row }) => {
          const status = row.original.chargebeeSync?.status;
          if (!status || !RETRYABLE_SYNC_STATUSES.has(status)) return null;
          return (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                className={cn(SETTINGS_BUTTON_CLASS, "h-7 px-2.5")}
                onClick={() => retryEvent.mutate(row.original.id)}
                disabled={retryEvent.isPending}
              >
                <Icon icon={RefreshIcon} size={12.5} strokeWidth={1.8} />
                Retry
              </Button>
            </div>
          );
        },
        size: 96,
      },
    ],
    [retryEvent],
  );

  const table = useReactTable({
    data: data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: paginationInfo?.totalPages ?? 1,
  });

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex shrink-0 flex-col")}>
      <div className="flex min-h-12 shrink-0 items-center py-2 pr-3 pl-4">
        <PlatformPanelTitle title="Metered usage ledger" count={paginationInfo?.totalCount} />
      </div>

      {isError && !data ? (
        <ErrorState
          variant="panel"
          embedded
          icon={CheckListIcon}
          title="Failed to load usage events"
          onRetry={() => refetch()}
          className={cn(TABLE_BODY_STATE_MIN_HEIGHT, "border-t border-separator")}
        />
      ) : (
        <>
          <div className="w-full overflow-x-auto">
            <Table className="w-full min-w-[820px] table-fixed">
              <TableHeader className={PLATFORM_TABLE_HEADER_CLASS}>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="border-b-0 hover:bg-transparent">
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        style={
                          header.column.id === "dedupId"
                            ? undefined
                            : { width: `${header.getSize()}px` }
                        }
                        className={PLATFORM_TABLE_HEAD_CLASS}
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
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow
                      key={index}
                      className="h-14 border-b border-separator last:border-b-0 hover:bg-transparent"
                    >
                      <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                        {index === 0 ? (
                          <span role="status" className="sr-only">
                            Loading…
                          </span>
                        ) : null}
                        <Skeleton aria-hidden="true" className="h-3.5 w-32 rounded" />
                      </TableCell>
                      <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                        <Skeleton aria-hidden="true" className="h-3.5 w-24 rounded" />
                      </TableCell>
                      <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                        <Skeleton aria-hidden="true" className="h-6 w-20 rounded-sm" />
                      </TableCell>
                      <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                        <Skeleton aria-hidden="true" className="h-3.5 w-48 max-w-full rounded" />
                      </TableCell>
                      <TableCell className={PLATFORM_TABLE_CELL_CLASS} />
                    </TableRow>
                  ))
                ) : table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id} className={PLATFORM_TABLE_ROW_CLASS}>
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
                        icon={CheckListIcon}
                        title="No usage events recorded yet"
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
              itemLabel={{ singular: "event", plural: "events" }}
            />
          )}
        </>
      )}
    </section>
  );
}
