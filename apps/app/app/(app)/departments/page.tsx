"use client";

import { EmptyState } from "@/components/common/EmptyState";
import {
  ErrorState,
  TABLE_BODY_STATE_MIN_HEIGHT,
} from "@/components/common/ErrorState";
import {
  MembersDialog,
  MembersInlineTrigger,
  type User as MemberUser,
} from "@/components/common/MembersDialog";
import { WorkspaceListControls } from "@/components/table/WorkspaceListControls";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import DialogArchiveEntity from "@/features/workspace/archive/DialogArchiveEntity";
import ActivityLogsSheet from "@/features/workspace/common/ActivityLogsSheet";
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
import CreateDepartmentDialog from "@/features/workspace/departments/CreateDepartmentDialog";
import ShareDepartmentDialog from "@/features/workspace/departments/ShareDepartmentDialog";
import UpdateDepartmentDialog from "@/features/workspace/departments/UpdateDepartmentDialog";
import { useGetAllDepartments } from "@/hooks/department/useGetAllDepartments";
import {
  type ListFilter,
  type ListFilterColumn,
  useWorkspaceListQuery,
} from "@/lib/workspace-list-query";
import type { AuditLog } from "@/types/audit-log";
import { isAdminProfile } from "@/utils/isAdmin";
import { getNextImageSrc } from "@/utils/isNextImageSrc";
import { pluralize } from "@/utils/pluralize";
import {
  ArchiveIcon,
  ArrowUpRight01Icon,
  Link01Icon,
  MoreHorizontalIcon,
  NewOfficeIcon,
  PlusSignIcon,
  ProfileIcon,
  PropertyEditIcon,
  UserGroupIcon,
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
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "react-oidc-context";

interface DepartmentUser extends MemberUser {
  profileAvatar?: string;
}

export interface DepartmentsProps {
  _id: string;
  image?: string;
  imageKey?: string;
  department_name: string;
  department_description: string;
  date?: string;
  manager?: string;
  admin_id?: string;
  workspace_id?: string;
  users?: DepartmentUser[];
  members?: { name: string; src: string }[];
  membersCount?: number;
  projectCount?: number;
  productCount?: number;
  auditLogs?: AuditLog[];
}

const DEPARTMENT_FILTER_COLUMNS: ListFilterColumn[] = [
  { name: "department_name", label: "Department name", type: "text" },
  { name: "department_description", label: "Description", type: "text" },
  { name: "manager", label: "Manager", type: "text" },
  { name: "lastChangedBy", label: "Last changed by", type: "text" },
  { name: "lastChangedOn", label: "Last changed on", type: "date" },
];

const DEPARTMENT_SORT_FIELDS = [
  "department_name",
  "department_description",
  "manager",
  "users",
  "actionAt",
];

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = {
  manager: false,
};

type ActiveDepartmentOverlay =
  | { type: "edit"; department: DepartmentsProps }
  | { type: "share"; department: DepartmentsProps }
  | { type: "logs"; department: DepartmentsProps }
  | { type: "archive"; department: DepartmentsProps }
  | { type: "members"; department: DepartmentsProps }
  | null;

function DepartmentsPage() {
  const router = useRouter();
  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    DEFAULT_COLUMN_VISIBILITY,
  );
  const [activeOverlay, setActiveOverlay] =
    useState<ActiveDepartmentOverlay>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const listState = useWorkspaceListQuery({
    defaultSort: "actionAt",
    defaultOrder: "desc",
    allowedSortFields: DEPARTMENT_SORT_FIELDS,
    filterColumns: DEPARTMENT_FILTER_COLUMNS,
  });

  const mergedFilters = useMemo<ListFilter[]>(() => {
    const base = listState.query.filters;
    if (!debouncedSearch) return base;
    return [
      ...base,
      {
        field: "department_name",
        operator: "contains",
        value: debouncedSearch,
      },
    ];
  }, [debouncedSearch, listState.query.filters]);

  const {
    data: departmentsData,
    isPending: isLoading,
    isError: isQueryError,
    refetch,
  } = useGetAllDepartments({
    ...listState.query,
    filters: mergedFilters,
  });
  const isError = isQueryError && !departmentsData;

  const departments: DepartmentsProps[] =
    departmentsData?.result?.departments ?? [];
  const pagination = departmentsData?.result?.pagination;
  const totalCount = pagination?.totalCount ?? departments.length;

  useEffect(() => {
    if (
      pagination &&
      listState.query.page > Math.max(pagination.totalPages, 1)
    ) {
      listState.setPage(1);
    }
  }, [listState, pagination]);

  const sorting = useMemo<SortingState>(
    () => [
      { id: listState.query.sort, desc: listState.query.order === "desc" },
    ],
    [listState.query.order, listState.query.sort],
  );

  const columns = useMemo<ColumnDef<DepartmentsProps>[]>(
    () => [
      {
        accessorKey: "department_name",
        enableHiding: false,
        meta: { label: "Department" },
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Department"
            tooltip="Department name and description"
          />
        ),
        cell: ({ row }) => {
          const dept = row.original;
          const imageSrc = getNextImageSrc(dept.image);
          return (
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[9px] border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
                {imageSrc ? (
                  <Image
                    src={imageSrc}
                    alt={`${dept.department_name} cover`}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <Icon
                    icon={NewOfficeIcon}
                    size={16}
                    strokeWidth={1.8}
                    className="text-fg-secondary"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/departments/${dept._id}`}
                  onClick={(event) => event.stopPropagation()}
                  className="block truncate rounded-sm text-body-m leading-[18px] font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {dept.department_name}
                </Link>
                {dept.department_description ? (
                  <p className="mt-0.5 truncate text-body-s leading-4 text-muted-foreground">
                    {dept.department_description}
                  </p>
                ) : null}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "projectCount",
        meta: { label: "Projects" },
        size: 108,
        enableSorting: false,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Projects"
            tooltip="Projects inside this department"
            align="right"
          />
        ),
        cell: ({ row }) => {
          const count = row.original.projectCount ?? 0;
          return (
            <div
              className={cn(
                "text-right text-body-s leading-4 tabular-nums",
                count === 0 ? "text-faint-foreground" : "text-foreground",
              )}
            >
              {count}
            </div>
          );
        },
      },
      {
        accessorKey: "productCount",
        meta: { label: "Products" },
        size: 108,
        enableSorting: false,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Products"
            tooltip="Products inside this department"
            align="right"
          />
        ),
        cell: ({ row }) => {
          const count = row.original.productCount ?? 0;
          return (
            <div
              className={cn(
                "text-right text-body-s leading-4 tabular-nums",
                count === 0 ? "text-faint-foreground" : "text-foreground",
              )}
            >
              {count}
            </div>
          );
        },
      },
      {
        accessorKey: "users",
        meta: { label: "Members" },
        size: 112,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Members"
            tooltip="Members assigned to this department"
          />
        ),
        cell: ({ row }) => {
          const dept = row.original;
          return (
            <MembersInlineTrigger
              users={dept.users ?? []}
              titlePrefix={dept.department_name}
              location="department"
              max={2}
            />
          );
        },
      },
      {
        accessorKey: "createdOn",
        meta: { label: "Created" },
        size: 150,
        enableSorting: false,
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
            return (
              <span className="text-label text-faint-foreground">—</span>
            );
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
        accessorKey: "actionAt",
        meta: { label: "Modified" },
        size: 150,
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
            return (
              <div className="flex flex-col gap-0.5">
                <span className="text-body-s leading-4 text-faint-foreground">
                  —
                </span>
                <span className="text-label leading-4 text-faint-foreground">
                  No changes yet
                </span>
              </div>
            );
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
        accessorKey: "manager",
        meta: { label: "Manager" },
        size: 140,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Manager"
            tooltip="Department manager"
          />
        ),
        cell: ({ row }) => (
          <span className="block truncate text-body-s text-fg-secondary">
            {row.original.manager || "—"}
          </span>
        ),
      },
      {
        id: "actions",
        enableHiding: false,
        size: 44,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const dept = row.original;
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
                        aria-label={`Actions for ${dept.department_name}`}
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
                    onClick={() => router.push(`/departments/${dept._id}`)}
                  >
                    <Icon
                      icon={ArrowUpRight01Icon}
                      size={14}
                      strokeWidth={2}
                      className="text-icon"
                    />
                    Open department
                  </DropdownMenuItem>
                  {isAdmin ? (
                    <>
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={() =>
                          setActiveOverlay({ type: "edit", department: dept })
                        }
                      >
                        <Icon
                          icon={PropertyEditIcon}
                          size={14}
                          strokeWidth={2}
                          className="text-icon"
                        />
                        Edit department
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={() =>
                          setActiveOverlay({ type: "share", department: dept })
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
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={() =>
                          setActiveOverlay({ type: "logs", department: dept })
                        }
                      >
                        <Icon
                          icon={ProfileIcon}
                          size={14}
                          strokeWidth={2}
                          className="text-icon"
                        />
                        Activity logs
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="my-1 bg-separator" />
                      <DropdownMenuItem
                        variant="destructive"
                        className="gap-2 rounded-md text-body-s"
                        onClick={() =>
                          setActiveOverlay({
                            type: "archive",
                            department: dept,
                          })
                        }
                      >
                        <Icon icon={ArchiveIcon} size={14} strokeWidth={2} />
                        Archive department
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={() =>
                          setActiveOverlay({ type: "share", department: dept })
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
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={() =>
                          setActiveOverlay({
                            type: "members",
                            department: dept,
                          })
                        }
                      >
                        <Icon
                          icon={UserGroupIcon}
                          size={14}
                          strokeWidth={2}
                          className="text-icon"
                        />
                        View members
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

  const table = useReactTable<DepartmentsProps>({
    data: departments,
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
    <div className="flex min-w-0 flex-col">
      <header className="relative flex shrink-0 flex-col gap-4 overflow-hidden border-b border-separator px-5 pt-5 pb-4 md:flex-row md:items-end md:justify-between md:gap-8">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div className="relative flex min-w-0 flex-col gap-1.5">
          <h1 className="font-sans text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
            Departments
          </h1>
          <p className="text-[15px] leading-[22px] text-muted-foreground">
            {isLoading
              ? "Group your projects and products by function, site or product line."
              : `${pluralize(totalCount, "department")}. Group your projects and products by function, site or product line.`}
          </p>
        </div>
        <div className="relative flex shrink-0 items-center gap-2">
          <CreateDepartmentDialog
            trigger={
              <Button size="default" className={PRIMARY_CTA_CLASS}>
                <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
                New department
              </Button>
            }
          />
        </div>
      </header>

      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-3">
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <WorkspaceTableSearchInput
                value={searchInput}
                onChange={setSearchInput}
                placeholder="Search departments"
                matchCount={debouncedSearch && !isLoading ? totalCount : undefined}
                className="w-[260px]"
              />
              {!isError && (
                <WorkspaceListControls
                  filters={listState.query.filters}
                  filterColumns={DEPARTMENT_FILTER_COLUMNS}
                  onApplyFilters={listState.setFilters}
                  onClearFilters={listState.clearFilters}
                  tooltip="Filter departments"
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
            {isError ? (
              <div className="border-t border-separator">
                <ErrorState
                  variant="panel"
                  icon={NewOfficeIcon}
                  title="Failed to load departments"
                  onRetry={() => refetch()}
                  className={TABLE_BODY_STATE_MIN_HEIGHT}
                />
              </div>
            ) : (
              <Table className="w-full table-fixed">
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
                              header.id === "department_name"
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
                  {isLoading ? (
                    Array.from({ length: 6 }).map((_, idx) => (
                      <TableRow
                        key={idx}
                        className="h-16 border-b border-separator hover:bg-transparent"
                      >
                        <TableCell className="px-4 py-0">
                          <div className="flex items-center gap-3">
                            <Skeleton className="size-9 shrink-0 rounded-[9px]" />
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <Skeleton className="h-3.5 w-36" />
                              <Skeleton className="h-3 w-56" />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-0">
                          <Skeleton className="ml-auto h-3.5 w-6" />
                        </TableCell>
                        <TableCell className="px-4 py-0">
                          <Skeleton className="ml-auto h-3.5 w-8" />
                        </TableCell>
                        <TableCell className="px-4 py-0">
                          <div className="flex items-center -space-x-1.5">
                            <Skeleton className="size-6 rounded-full" />
                            <Skeleton className="size-6 rounded-full" />
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-0">
                          <div className="space-y-1.5">
                            <Skeleton className="h-3.5 w-16" />
                            <Skeleton className="h-3 w-20" />
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-0">
                          <div className="space-y-1.5">
                            <Skeleton className="h-3.5 w-16" />
                            <Skeleton className="h-3 w-20" />
                          </div>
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
                          icon={NewOfficeIcon}
                          title={
                            hasActiveSearchOrFilters
                              ? "No matching departments"
                              : "No departments yet"
                          }
                          description={
                            hasActiveSearchOrFilters
                              ? "Try adjusting your search or filters."
                              : "Create your first department to organize projects and products."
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
                              <CreateDepartmentDialog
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
                                    New department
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
                          router.push(`/departments/${row.original._id}`)
                        }
                        className="h-16 cursor-pointer border-b border-separator transition-colors duration-150 ease-out hover:bg-surface-hover"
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

          {(isLoading || (!isError && departments.length > 0)) && (
            <div className="border-t border-separator">
              {isLoading ? (
                <div className="flex h-11 items-center px-4">
                  <WorkspaceListPaginationSkeleton />
                </div>
              ) : (
                <WorkspaceListPagination
                  pagination={pagination}
                  onPageChange={listState.setPage}
                  itemLabel={{ singular: "department", plural: "departments" }}
                />
              )}
            </div>
          )}
        </section>
      </div>

      {activeOverlay?.type === "edit" && (
        <UpdateDepartmentDialog
          key={activeOverlay.department._id}
          department={{
            _id: activeOverlay.department._id,
            department_name: activeOverlay.department.department_name,
            department_description:
              activeOverlay.department.department_description,
            manager: activeOverlay.department.manager ?? "",
            image: activeOverlay.department.image,
            imageKey: activeOverlay.department.imageKey,
            admin_id: activeOverlay.department.admin_id ?? "",
            workspace_id: activeOverlay.department.workspace_id ?? "",
            users: (activeOverlay.department.users ?? []).map((u) => ({
              _id: u._id,
              name: u.name,
              profileAvatar: u.profileAvatar ?? "",
            })),
          }}
          open
          hideTrigger
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
        />
      )}

      {activeOverlay?.type === "share" && (
        <ShareDepartmentDialog
          department={activeOverlay.department}
          open
          hideTrigger
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
        />
      )}

      {activeOverlay?.type === "logs" && (
        <ActivityLogsSheet
          scopeType="department"
          scopeId={activeOverlay.department._id}
          title="Department Logs"
          entityName={activeOverlay.department.department_name}
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
        />
      )}

      {activeOverlay?.type === "archive" && (
        <DialogArchiveEntity
          id={activeOverlay.department._id}
          entityName={activeOverlay.department.department_name}
          entityType="department"
          open
          hideTrigger
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
        />
      )}

      {activeOverlay?.type === "members" && (
        <MembersDialog
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
          users={activeOverlay.department.users ?? []}
          titlePrefix={activeOverlay.department.department_name}
        />
      )}
    </div>
  );
}

export default DepartmentsPage;
