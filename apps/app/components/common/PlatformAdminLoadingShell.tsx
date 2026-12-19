"use client";

import { usePathname } from "next/navigation";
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
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import {
  PLATFORM_TABLE_CELL_CLASS,
  PLATFORM_TABLE_HEAD_CLASS,
  PLATFORM_TABLE_HEADER_CLASS,
  PlatformStatGridSkeleton,
  PlatformWorkspacesTableBodySkeleton,
} from "@/features/platform-admin/PlatformAdminPrimitives";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";

type HeaderColumnSpec = {
  width?: number;
  labelWidth: string;
  align?: "right";
};

const OVERVIEW_WORKSPACE_COLUMNS: HeaderColumnSpec[] = [
  { width: 260, labelWidth: "w-20" },
  { labelWidth: "w-16" },
  { width: 100, labelWidth: "w-12" },
  { width: 160, labelWidth: "w-14" },
  { width: 140, labelWidth: "w-14" },
  { width: 56, labelWidth: "" },
];

const FULL_WORKSPACE_COLUMNS: HeaderColumnSpec[] = [
  ...OVERVIEW_WORKSPACE_COLUMNS.slice(0, 5),
  { width: 120, labelWidth: "w-16" },
  OVERVIEW_WORKSPACE_COLUMNS[5],
];

const USAGE_EVENT_COLUMNS: HeaderColumnSpec[] = [
  { width: 200, labelWidth: "w-16" },
  { width: 160, labelWidth: "w-12" },
  { width: 200, labelWidth: "w-24" },
  { labelWidth: "w-16" },
  { width: 96, labelWidth: "" },
];

const INVOICE_COLUMNS: HeaderColumnSpec[] = [
  { labelWidth: "w-16" },
  { width: 160, labelWidth: "w-12" },
  { width: 160, labelWidth: "w-14" },
  { width: 150, labelWidth: "w-12", align: "right" },
  { width: 150, labelWidth: "w-20", align: "right" },
];

function WorkspacesTablePanelSkeleton({ showCadence }: { showCadence: boolean }) {
  const columns = showCadence ? FULL_WORKSPACE_COLUMNS : OVERVIEW_WORKSPACE_COLUMNS;

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex shrink-0 flex-col")}>
      <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 py-2 pr-3 pl-4">
        {showCadence ? (
          <>
            <Skeleton className="h-8 w-60 rounded-md" />
            <Skeleton className="size-7 rounded-sm" />
          </>
        ) : (
          <>
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-[18px] w-36 rounded" />
              <Skeleton className="h-5 w-7 rounded-sm" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-60 rounded-md" />
              <Skeleton className="h-8 w-24 rounded-md" />
            </div>
          </>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <Table className="w-full min-w-[860px] table-fixed">
          <TableHeader className={PLATFORM_TABLE_HEADER_CLASS}>
            <TableRow className="border-b-0 hover:bg-transparent">
              {columns.map((column, index) => (
                <TableHead
                  key={index}
                  style={column.width ? { width: `${column.width}px` } : undefined}
                  className={PLATFORM_TABLE_HEAD_CLASS}
                >
                  {column.labelWidth ? (
                    <Skeleton className={cn("h-3.5 rounded", column.labelWidth)} />
                  ) : null}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            <PlatformWorkspacesTableBodySkeleton showCadence={showCadence} />
          </TableBody>
        </Table>
      </div>

      <WorkspaceListPaginationSkeleton />
    </section>
  );
}

function SubPageTablePanelSkeleton({ isInvoices }: { isInvoices: boolean }) {
  const columns = isInvoices ? INVOICE_COLUMNS : USAGE_EVENT_COLUMNS;

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex shrink-0 flex-col")}>
      <div className="flex min-h-12 shrink-0 items-center justify-between gap-2 py-2 pr-3 pl-4">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-[18px] w-40 rounded" />
          <Skeleton className="h-5 w-7 rounded-sm" />
        </div>
        {isInvoices ? <Skeleton className="h-8 w-20 rounded-md" /> : null}
      </div>

      <div className="w-full overflow-x-auto">
        <Table className={cn("w-full table-fixed", isInvoices ? "min-w-[640px]" : "min-w-[820px]")}>
          <TableHeader className={PLATFORM_TABLE_HEADER_CLASS}>
            <TableRow className="border-b-0 hover:bg-transparent">
              {columns.map((column, index) => (
                <TableHead
                  key={index}
                  style={column.width ? { width: `${column.width}px` } : undefined}
                  className={PLATFORM_TABLE_HEAD_CLASS}
                >
                  {column.labelWidth ? (
                    <Skeleton
                      className={cn(
                        "h-3.5 rounded",
                        column.labelWidth,
                        column.align === "right" && "ml-auto",
                      )}
                    />
                  ) : null}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, rowIndex) => (
              <TableRow
                key={rowIndex}
                className="h-14 border-b border-separator last:border-b-0 hover:bg-transparent"
              >
                {isInvoices ? (
                  <>
                    <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                      <div className="flex items-center gap-2.5">
                        <Skeleton className="size-[26px] shrink-0 rounded-md" />
                        <Skeleton className="h-3.5 w-28 rounded" />
                      </div>
                    </TableCell>
                    <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                      <Skeleton className="h-3.5 w-24 rounded" />
                    </TableCell>
                    <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                      <Skeleton className="h-6 w-20 rounded-sm" />
                    </TableCell>
                    <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                      <Skeleton className="ml-auto h-3.5 w-16 rounded" />
                    </TableCell>
                    <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                      <Skeleton className="ml-auto h-3.5 w-16 rounded" />
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                      <Skeleton className="h-3.5 w-32 rounded" />
                    </TableCell>
                    <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                      <Skeleton className="h-3.5 w-24 rounded" />
                    </TableCell>
                    <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                      <Skeleton className="h-6 w-20 rounded-sm" />
                    </TableCell>
                    <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                      <Skeleton className="h-3.5 w-48 max-w-full rounded" />
                    </TableCell>
                    <TableCell className={PLATFORM_TABLE_CELL_CLASS} />
                  </>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {isInvoices ? null : <WorkspaceListPaginationSkeleton />}
    </section>
  );
}

export function PlatformAdminLoadingShell() {
  const pathname = usePathname() ?? "/platform-admin";
  const isWorkspacesList = pathname === "/platform-admin/workspaces";
  const isSubRoute = pathname.startsWith("/platform-admin/workspaces/") && !isWorkspacesList;
  const isInvoices = isSubRoute && pathname.includes("/invoices");
  const isUsageEvents = isSubRoute && pathname.includes("/usage-events");
  const isInvoicesOrEvents = isInvoices || isUsageEvents;
  const isWorkspaceDetail = isSubRoute && !isInvoicesOrEvents;
  const hasTabs = !isInvoicesOrEvents;

  const actionWidths = isWorkspaceDetail
    ? ["w-[74px]", "w-28", "w-20", "w-32"]
    : isWorkspacesList
      ? ["w-[74px]", "w-44"]
      : isInvoicesOrEvents
        ? ["w-[74px]", "w-36"]
        : ["w-[74px]", "w-32", "w-44"];

  const tabSpecs = isWorkspaceDetail
    ? [
        { width: "w-16", active: true },
        { width: "w-12" },
        { width: "w-20" },
        { width: "w-14", hasCount: true },
      ]
    : [
        { width: "w-16", active: !isWorkspacesList },
        { width: "w-20", active: isWorkspacesList, hasCount: true },
      ];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <header
        className={cn(
          "relative flex shrink-0 flex-col overflow-hidden",
          hasTabs
            ? "shadow-[inset_0_-1px_0_var(--color-separator)]"
            : "border-b border-separator",
        )}
      >
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div
          className={cn(
            "relative flex flex-col gap-2 px-5 pt-5",
            hasTabs ? "pb-3.5" : "pb-5",
          )}
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-[34px] w-48 rounded-md" />
                {isWorkspaceDetail ? <Skeleton className="h-6 w-16 rounded-sm" /> : null}
              </div>
              <Skeleton className="h-[19px] w-96 max-w-full rounded" />
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {actionWidths.map((width, index) => (
                <Skeleton key={index} className={cn("h-9 rounded-md", width)} />
              ))}
            </div>
          </div>
        </div>
        {hasTabs ? (
          <div className="relative flex h-[42px] items-center gap-5 px-5">
            {tabSpecs.map((tab, index) => (
              <div
                key={index}
                className={cn(
                  "relative flex h-[42px] items-center gap-1.5 px-[2px]",
                  tab.active &&
                    "after:absolute after:inset-x-0 after:bottom-0 after:z-10 after:h-0.5 after:bg-foreground",
                )}
              >
                <Skeleton className="size-3.5 rounded-xs" />
                <Skeleton className={cn("h-3.5 rounded", tab.width)} />
                {tab.hasCount ? <Skeleton className="h-[18px] w-5 rounded-sm" /> : null}
              </div>
            ))}
          </div>
        ) : null}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        <div className="flex flex-col gap-5">
          {isWorkspaceDetail ? (
            <>
              <PlatformStatGridSkeleton count={4} />
              <div className="flex flex-col gap-5 lg:flex-row">
                <Skeleton className="h-[372px] flex-1 rounded-xl" />
                <Skeleton className="h-[372px] rounded-xl lg:w-[420px]" />
              </div>
            </>
          ) : isInvoicesOrEvents ? (
            <SubPageTablePanelSkeleton isInvoices={isInvoices} />
          ) : isWorkspacesList ? (
            <WorkspacesTablePanelSkeleton showCadence />
          ) : (
            <>
              <PlatformStatGridSkeleton count={5} />
              <WorkspacesTablePanelSkeleton showCadence={false} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
