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
import ProjectCreateDialog from "@/features/workspace/projects/ProjectCreateDialog";
import ShareProjectDialog from "@/features/workspace/projects/ShareProjectDialog";
import UpdateProjectDialog from "@/features/workspace/projects/UpdateProjectDialog";
import { useGetAllProjects } from "@/hooks/project/useGetAllProjects";
import {
  type ListFilter,
  type ListFilterColumn,
  useWorkspaceListQuery,
} from "@/lib/workspace-list-query";
import type { Project } from "@/types/project";
import { isAdminProfile } from "@/utils/isAdmin";
import { getNextImageSrc } from "@/utils/isNextImageSrc";
import { pluralize } from "@/utils/pluralize";
import {
  ArchiveIcon,
  ArrowUpRight01Icon,
  KanbanIcon,
  Link01Icon,
  MoreHorizontalIcon,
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

type ProjectListRow = Omit<Project, "users"> & {
  _id: string;
  users?: MemberUser[];
  productCount?: number;
  department?: { _id: string; department_name: string } | null;
  department_name?: string;
};

const PROJECT_FILTER_COLUMNS: ListFilterColumn[] = [
  { name: "project_name", label: "Project Name", type: "text" },
  { name: "project_description", label: "Description", type: "text" },
  { name: "project_manager", label: "Project Manager", type: "text" },
  { name: "lastChangedBy", label: "Last Changed By", type: "text" },
  { name: "lastChangedOn", label: "Last Changed On", type: "date" },
];

const PROJECT_SORT_FIELDS = [
  "project_number",
  "project_name",
  "project_description",
  "project_manager",
  "users",
  "createdOn",
  "actionAt",
];

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = {
  createdOn: false,
  project_manager: false,
};

type ActiveProjectOverlay =
  | { type: "edit"; project: ProjectListRow }
  | { type: "share"; project: ProjectListRow }
  | { type: "logs"; project: ProjectListRow }
  | { type: "archive"; project: ProjectListRow }
  | { type: "members"; project: ProjectListRow }
  | null;

function ProjectsPage() {
  const router = useRouter();
  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    DEFAULT_COLUMN_VISIBILITY,
  );
  const [activeOverlay, setActiveOverlay] =
    useState<ActiveProjectOverlay>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const listState = useWorkspaceListQuery({
    defaultSort: "actionAt",
    defaultOrder: "desc",
    allowedSortFields: PROJECT_SORT_FIELDS,
    filterColumns: PROJECT_FILTER_COLUMNS,
  });

  const mergedFilters = useMemo<ListFilter[]>(() => {
    const base = listState.query.filters;
    if (!debouncedSearch) return base;
    return [
      ...base,
      {
        field: "project_name",
        operator: "contains",
        value: debouncedSearch,
      },
    ];
  }, [debouncedSearch, listState.query.filters]);

  const {
    data: projectsData,
    isPending: isLoading,
    isError: isQueryError,
    refetch,
  } = useGetAllProjects({
    ...listState.query,
    filters: mergedFilters,
  });
  const isError = isQueryError && !projectsData;

  const projects: ProjectListRow[] = projectsData?.result?.projects ?? [];
  const pagination = projectsData?.result?.pagination;
  const totalCount = pagination?.totalCount ?? projects.length;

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

  const columns = useMemo<ColumnDef<ProjectListRow>[]>(
    () => [
      {
        accessorKey: "project_name",
        enableHiding: false,
        meta: { label: "Project Name" },
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Project Name"
            tooltip="Project name and description"
          />
        ),
        cell: ({ row }) => {
          const proj = row.original;
          const imageSrc = getNextImageSrc(proj.image);
          return (
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[9px] border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
                {imageSrc ? (
                  <Image
                    src={imageSrc}
                    alt={`${proj.project_name} cover`}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <Icon
                    icon={KanbanIcon}
                    size={16}
                    strokeWidth={1.8}
                    className="text-fg-secondary"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/projects/${proj._id}`}
                  onClick={(event) => event.stopPropagation()}
                  className="block truncate rounded-sm text-body-m leading-[18px] font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {proj.project_name}
                </Link>
                {proj.project_description ? (
                  <p className="mt-0.5 truncate text-body-s leading-4 text-muted-foreground">
                    {proj.project_description}
                  </p>
                ) : null}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "project_number",
        meta: { label: "Project No." },
        size: 124,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Project No."
            tooltip="Unique project identifier"
          />
        ),
        cell: ({ row }) => (
          <span className="block truncate font-mono text-label leading-4 text-icon">
            {row.original.project_number || "—"}
          </span>
        ),
      },
      {
        accessorKey: "department_name",
        meta: { label: "Department" },
        size: 148,
        enableSorting: false,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Department"
            tooltip="Department this project belongs to"
          />
        ),
        cell: ({ row }) => {
          const deptName =
            row.original.department?.department_name ??
            row.original.department_name;
          const deptId = row.original.department?._id ?? row.original.department_id;
          if (!deptName) {
            return <span className="text-label text-faint-foreground">—</span>;
          }
          return deptId ? (
            <Link
              href={`/departments/${deptId}`}
              onClick={(event) => event.stopPropagation()}
              className="block truncate text-body-s leading-4 text-fg-secondary hover:text-foreground"
            >
              {deptName}
            </Link>
          ) : (
            <span className="block truncate text-body-s leading-4 text-fg-secondary">
              {deptName}
            </span>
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
            tooltip="Products inside this project"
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
        size: 108,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Members"
            tooltip="Members assigned to this project"
          />
        ),
        cell: ({ row }) => {
          const proj = row.original;
          const users = Array.isArray(proj.users) ? proj.users : [];
          return (
            <MembersInlineTrigger
              users={users}
              titlePrefix={proj.project_name}
              location="project"
              max={2}
            />
          );
        },
      },
      {
        accessorKey: "actionAt",
        meta: { label: "Modified" },
        size: 144,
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
        accessorKey: "createdOn",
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
        accessorKey: "project_manager",
        meta: { label: "Project manager" },
        size: 140,
        header: ({ column }) => (
          <WorkspaceSortableHeader
            column={column}
            title="Project manager"
            tooltip="Project manager"
          />
        ),
        cell: ({ row }) => (
          <span className="block truncate text-body-s text-fg-secondary">
            {row.original.project_manager || "—"}
          </span>
        ),
      },
      {
        id: "actions",
        enableHiding: false,
        size: 44,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const proj = row.original;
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
                        aria-label={`Actions for ${proj.project_name}`}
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
                    onClick={() => router.push(`/projects/${proj._id}`)}
                  >
                    <Icon
                      icon={ArrowUpRight01Icon}
                      size={14}
                      strokeWidth={2}
                      className="text-icon"
                    />
                    Open project
                  </DropdownMenuItem>
                  {isAdmin ? (
                    <>
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={() =>
                          setActiveOverlay({ type: "edit", project: proj })
                        }
                      >
                        <Icon
                          icon={PropertyEditIcon}
                          size={14}
                          strokeWidth={2}
                          className="text-icon"
                        />
                        Edit project
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={() =>
                          setActiveOverlay({ type: "share", project: proj })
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
                          setActiveOverlay({ type: "logs", project: proj })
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
                          setActiveOverlay({ type: "archive", project: proj })
                        }
                      >
                        <Icon icon={ArchiveIcon} size={14} strokeWidth={2} />
                        Archive project
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={() =>
                          setActiveOverlay({ type: "share", project: proj })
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
                          setActiveOverlay({ type: "members", project: proj })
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

  const table = useReactTable<ProjectListRow>({
    data: projects,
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
            Projects
          </h1>
          <p className="text-[15px] leading-[22px] text-muted-foreground">
            {isLoading
              ? "Organize your product lines and regulatory submissions within departments."
              : `${pluralize(totalCount, "project")}. Organize your product lines and regulatory submissions within departments.`}
          </p>
        </div>
        <div className="relative flex shrink-0 items-center gap-2">
          <ProjectCreateDialog
            trigger={
              <Button size="default" className={PRIMARY_CTA_CLASS}>
                <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
                New project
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
                placeholder="Search projects"
                matchCount={
                  debouncedSearch && !isLoading ? totalCount : undefined
                }
                className="w-[260px]"
              />
              {!isError && (
                <WorkspaceListControls
                  filters={listState.query.filters}
                  filterColumns={PROJECT_FILTER_COLUMNS}
                  onApplyFilters={listState.setFilters}
                  onClearFilters={listState.clearFilters}
                  tooltip="Filter projects"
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
                  icon={KanbanIcon}
                  title="Failed to load projects"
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
                              header.id === "project_name"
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
                              <Skeleton className="h-3.5 w-40" />
                              <Skeleton className="h-3 w-56" />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-0">
                          <Skeleton className="h-3.5 w-16" />
                        </TableCell>
                        <TableCell className="px-4 py-0">
                          <Skeleton className="h-3.5 w-24" />
                        </TableCell>
                        <TableCell className="px-4 py-0">
                          <Skeleton className="ml-auto h-3.5 w-6" />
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
                          icon={KanbanIcon}
                          title={
                            hasActiveSearchOrFilters
                              ? "No matching projects"
                              : "No projects yet"
                          }
                          description={
                            hasActiveSearchOrFilters
                              ? "Try adjusting your search or filters."
                              : "Create your first project to organize product lines within departments."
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
                              <ProjectCreateDialog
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
                                    New project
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
                          router.push(`/projects/${row.original._id}`)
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

          {(isLoading || (!isError && projects.length > 0)) && (
            <div className="border-t border-separator">
              {isLoading ? (
                <div className="flex h-11 items-center px-4">
                  <WorkspaceListPaginationSkeleton />
                </div>
              ) : (
                <WorkspaceListPagination
                  pagination={pagination}
                  onPageChange={listState.setPage}
                  itemLabel={{ singular: "project", plural: "projects" }}
                />
              )}
            </div>
          )}
        </section>
      </div>

      {activeOverlay?.type === "edit" && (
        <UpdateProjectDialog
          key={activeOverlay.project._id}
          project={{
            ...activeOverlay.project,
            users: (activeOverlay.project.users ?? []).map((u) => ({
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
        <ShareProjectDialog
          project={activeOverlay.project}
          open
          hideTrigger
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
        />
      )}

      {activeOverlay?.type === "logs" && (
        <ActivityLogsSheet
          scopeType="project"
          scopeId={activeOverlay.project._id}
          title="Project Logs"
          entityName={activeOverlay.project.project_name}
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setActiveOverlay(null);
          }}
        />
      )}

      {activeOverlay?.type === "archive" && (
        <DialogArchiveEntity
          id={activeOverlay.project._id}
          entityName={activeOverlay.project.project_name}
          entityType="project"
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
          users={activeOverlay.project.users ?? []}
          titlePrefix={activeOverlay.project.project_name}
        />
      )}
    </div>
  );
}

export default ProjectsPage;
