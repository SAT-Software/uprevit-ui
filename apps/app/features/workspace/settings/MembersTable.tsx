"use client";

import { useMemo, useState } from "react";
import { useAuth } from "react-oidc-context";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import {
  Mail01Icon,
  MoreHorizontalIcon,
  UserCheck01Icon,
  UserEdit01Icon,
  UserMultiple02Icon,
  UserMultipleIcon,
  UserRemove01Icon,
  UserSearch01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@uprevit/ui/components/ui/avatar";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
import { TableBodySkeleton } from "@/components/table/TableBodySkeleton";
import { WorkspaceListControls } from "@/components/table/WorkspaceListControls";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { WorkspaceListPaginationSkeleton } from "@/components/table/WorkspaceListPaginationSkeleton";
import {
  WORKSPACE_PANEL_CLASS,
  WorkspaceSortableHeader,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { useGetAllUsersByWorkspace } from "@/hooks/user/useGetAllUsersByWorkspace";
import {
  ADMIN_USER_TYPE_FILTER,
  USER_FILTER_COLUMNS,
  USER_SORT_OPTIONS,
} from "@/lib/user-list-config";
import {
  type ListFilter,
  useWorkspaceListQuery,
} from "@/lib/workspace-list-query";
import type { User } from "@/types/user";
import { DialogChangeMemberAccess } from "./DialogChangeMemberAccess";
import DialogRemoveUser from "./DialogRemoveUser";
import { DialogRequestErasure } from "./DialogRequestErasure";
import {
  SettingsDotChip,
  SettingsRoleChips,
  getInitials,
} from "./SettingsPrimitives";
import { useMemberListIncludeInactive } from "./useMemberListIncludeInactive";

type MembersTableMode = "members" | "admins";
type StatusView = "all" | "active" | "invited";

const STATUS_VIEWS: { value: StatusView; label: string; icon: IconSvgElement }[] = [
  { value: "all", label: "All members", icon: UserMultiple02Icon },
  { value: "active", label: "Active members", icon: UserCheck01Icon },
  { value: "invited", label: "Invited members", icon: Mail01Icon },
];

const STATUS_CHIPS: Record<
  User["status"],
  { label: string; tone: "success" | "warning" | "neutral" }
> = {
  active: { label: "Active", tone: "success" },
  invited: { label: "Invited", tone: "warning" },
  inactive: { label: "Removed", tone: "neutral" },
};

const ADMIN_FILTER_COLUMNS = USER_FILTER_COLUMNS.filter(
  (column) => column.name !== "userType",
);

const ICON_TOGGLE_CLASS =
  "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-border bg-card text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors duration-150 ease-out hover:bg-surface-hover hover:text-foreground aria-pressed:border-ring aria-pressed:text-foreground";

function MemberRowActions({ user }: { user: User }) {
  const [dialog, setDialog] = useState<"access" | "remove" | "erase" | null>(null);
  const close = (open: boolean) => {
    if (!open) setDialog(null);
  };

  return (
    <div className="flex justify-end">
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Actions for ${user.name}`}
            className="size-7 rounded-sm text-icon hover:bg-surface-hover hover:text-foreground data-[state=open]:border data-[state=open]:border-border data-[state=open]:bg-card data-[state=open]:text-foreground"
          >
            <Icon icon={MoreHorizontalIcon} size={15} strokeWidth={2} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {user.status === "inactive" ? user._id && (
            <DropdownMenuItem variant="destructive" onSelect={() => setDialog("erase")}>
              <Icon icon={UserRemove01Icon} size={14} strokeWidth={1.8} />
              Request data deletion
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem onSelect={() => setDialog("access")}>
                <Icon icon={UserEdit01Icon} size={14} strokeWidth={1.8} />
                Change access role
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setDialog("remove")}
              >
                <Icon icon={UserRemove01Icon} size={14} strokeWidth={1.8} />
                Remove member
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {dialog === "erase" && user._id && (
        <DialogRequestErasure key={user._id} user={user} onOpenChange={close} />
      )}
      {dialog === "access" ? (
        <DialogChangeMemberAccess user={user} open onOpenChange={close} />
      ) : null}
      {dialog === "remove" && user._id ? (
        <DialogRemoveUser
          userId={user._id}
          userName={user.name}
          open
          onOpenChange={close}
        />
      ) : null}
    </div>
  );
}

function getColumns({
  mode,
  isAdmin,
  currentUserSub,
}: {
  mode: MembersTableMode;
  isAdmin: boolean;
  currentUserSub?: string;
}): ColumnDef<User>[] {
  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <WorkspaceSortableHeader
          column={column}
          title={mode === "admins" ? "Administrator" : "Member"}
        />
      ),
      cell: ({ row }) => {
        const { name, email, profileAvatar, status, cognitoSub } = row.original;
        const isYou = Boolean(cognitoSub) && cognitoSub === currentUserSub;
        return (
          <div className="flex min-w-0 items-center gap-[11px]">
            <Avatar
              className={cn(
                "size-8 shrink-0 border border-stroke-primary dark:border-edge-2",
                isYou && "border-[1.5px] border-foreground dark:border-foreground",
              )}
            >
              {profileAvatar ? <AvatarImage src={profileAvatar} alt={name} /> : null}
              <AvatarFallback
                className={cn(
                  "text-[11.5px] font-medium text-foreground",
                  status === "invited" ? "bg-card" : "bg-muted dark:bg-surface-3",
                )}
              >
                {getInitials(name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col gap-px">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-body-s leading-4 font-medium text-foreground">
                  {name}
                </span>
                {isYou ? (
                  <span className="shrink-0 rounded-[5px] bg-muted px-1.5 py-px text-[10.5px] leading-[14px] font-medium text-muted-foreground dark:bg-surface-3">
                    You
                  </span>
                ) : null}
              </div>
              <span className="truncate text-label leading-4 text-muted-foreground">
                {email}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "designation",
      size: 200,
      header: ({ column }) => (
        <WorkspaceSortableHeader column={column} title="Designation" />
      ),
      cell: ({ row }) =>
        row.original.designation ? (
          <span className="block truncate text-body-s leading-4 text-foreground">
            {row.original.designation}
          </span>
        ) : (
          <span className="text-body-s text-faint-foreground">—</span>
        ),
    },
    {
      accessorKey: "location",
      size: 150,
      header: ({ column }) => (
        <WorkspaceSortableHeader column={column} title="Location" />
      ),
      cell: ({ row }) =>
        row.original.location ? (
          <span className="block truncate text-body-s leading-4 text-fg-secondary">
            {row.original.location}
          </span>
        ) : (
          <span className="text-body-s text-faint-foreground">—</span>
        ),
    },
    {
      accessorKey: "userType",
      size: 180,
      header: ({ column }) => (
        <WorkspaceSortableHeader column={column} title="Access role" />
      ),
      cell: ({ row }) => (
        <SettingsRoleChips
          userType={row.original.userType}
          isManager={row.original.isManager}
        />
      ),
    },
    {
      accessorKey: "status",
      size: 120,
      header: ({ column }) => (
        <WorkspaceSortableHeader column={column} title="Status" />
      ),
      cell: ({ row }) => {
        const chip = STATUS_CHIPS[row.original.status];
        return chip ? (
          <SettingsDotChip tone={chip.tone}>{chip.label}</SettingsDotChip>
        ) : null;
      },
    },
  ];

  if (!isAdmin) return columns;

  return [
    ...columns,
    {
      id: "actions",
      size: 56,
      enableSorting: false,
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => <MemberRowActions user={row.original} />,
    },
  ];
}

export function MembersTable({ mode }: { mode: MembersTableMode }) {
  const auth = useAuth();
  const isAdminsMode = mode === "admins";
  const filterColumns = isAdminsMode ? ADMIN_FILTER_COLUMNS : USER_FILTER_COLUMNS;
  const listState = useWorkspaceListQuery({
    defaultSort: "name",
    allowedSortFields: USER_SORT_OPTIONS.map((option) => option.value),
    filterColumns,
  });
  const { isAdmin, canManageWorkspace, includeInactive, toggleIncludeInactive } =
    useMemberListIncludeInactive();
  const [statusView, setStatusView] = useState<StatusView>("all");

  const listQuery = useMemo(() => {
    const scopedFilters: ListFilter[] = [
      ...(isAdminsMode ? [ADMIN_USER_TYPE_FILTER] : []),
      ...(statusView === "all"
        ? []
        : [{ field: "status", operator: "eq" as const, value: statusView }]),
    ];
    const scopedFields = new Set(scopedFilters.map((filter) => filter.field));
    return {
      ...listState.query,
      includeInactive: statusView === "all" && includeInactive,
      filters: [
        ...scopedFilters,
        ...listState.query.filters.filter(
          (filter) => !scopedFields.has(filter.field),
        ),
      ],
    };
  }, [includeInactive, isAdminsMode, listState.query, statusView]);

  const { data, isPending, isError, refetch } =
    useGetAllUsersByWorkspace(listQuery);
  const users = useMemo(() => data?.result?.users ?? [], [data]);
  const pagination = data?.result?.pagination;

  const columns = useMemo(
    () =>
      getColumns({
        mode,
        isAdmin: canManageWorkspace,
        currentUserSub: auth.user?.profile?.sub,
      }),
    [auth.user?.profile?.sub, canManageWorkspace, mode],
  );

  const sorting = useMemo<SortingState>(
    () => [
      {
        id: listState.query.sort ?? "name",
        desc: listState.query.order === "desc",
      },
    ],
    [listState.query.order, listState.query.sort],
  );

  const table = useReactTable({
    data: users,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    enableSortingRemoval: false,
    state: { sorting },
    onSortingChange: (updater) => {
      const next = (typeof updater === "function" ? updater(sorting) : updater)[0];
      if (next) listState.setSort(next.id, next.desc ? "desc" : "asc");
    },
  });

  const hasFilters = listState.query.filters.length > 0 || statusView !== "all";
  const clearFilters = () => {
    setStatusView("all");
    listState.clearFilters();
  };
  const entityLabel = isAdminsMode ? "admin" : "member";

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
      <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          {isAdminsMode ? null : (
            <>
              <div
                role="radiogroup"
                aria-label="Member status"
                className="flex h-7 items-center gap-0.5 rounded-sm border border-stroke-primary bg-muted p-0.5 dark:border-edge-2 dark:bg-surface-2"
              >
                {STATUS_VIEWS.map((view) => {
                  const active = statusView === view.value;
                  return (
                    <Tooltip key={view.value}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={active}
                          aria-label={view.label}
                          onClick={() => {
                            setStatusView(view.value);
                            listState.setPage(1);
                          }}
                          className={cn(
                            "flex h-[22px] w-7 cursor-pointer items-center justify-center rounded-tile transition-colors duration-150 ease-out",
                            active
                              ? "border border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] dark:border-edge-3 dark:bg-surface-4"
                              : "text-icon hover:text-foreground",
                          )}
                        >
                          <Icon icon={view.icon} size={14} strokeWidth={1.8} />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>{view.label}</TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
              <div aria-hidden className="h-4 w-px bg-separator" />
            </>
          )}
          <WorkspaceListControls
            filters={listState.query.filters}
            filterColumns={filterColumns}
            onApplyFilters={listState.setFilters}
            onClearFilters={listState.clearFilters}
            tooltip={`Filter ${entityLabel}s`}
          />
        </div>
        <div className="flex items-center gap-3">
          {isAdminsMode ? (
            <span className="hidden text-label text-muted-foreground sm:inline">
              At least one active admin is required
            </span>
          ) : null}
          {isAdmin && statusView === "all" ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-pressed={includeInactive}
                  aria-label="Show removed members"
                  onClick={() => toggleIncludeInactive(!includeInactive)}
                  className={ICON_TOGGLE_CLASS}
                >
                  <Icon icon={UserSearch01Icon} size={14} strokeWidth={1.7} />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                {includeInactive ? "Hide removed members" : "Show removed members"}
              </TooltipContent>
            </Tooltip>
          ) : null}
        </div>
      </div>

      {isError && !data ? (
        <ErrorState
          variant="panel"
          embedded
          icon={UserMultipleIcon}
          title={`Failed to load ${entityLabel}s`}
          onRetry={() => refetch()}
          className={cn(TABLE_BODY_STATE_MIN_HEIGHT, "border-t border-separator")}
        />
      ) : (
        <>
          <div className="w-full overflow-x-auto">
            <Table className="w-full min-w-[860px] table-fixed">
              <TableHeader className="border-y border-separator bg-muted/60">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-b-0 hover:bg-transparent"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        style={
                          header.column.id === "name"
                            ? undefined
                            : { width: `${header.getSize()}px` }
                        }
                        className="h-9 px-3 py-0 first:pl-4 last:pr-4"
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
                {isPending ? (
                  <TableBodySkeleton columnCount={columns.length} />
                ) : table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      className={cn(
                        "h-[58px] border-b border-separator transition-colors duration-150 ease-out last:border-b-0 hover:bg-subtle dark:hover:bg-surface-2",
                        row.original.status === "inactive" && "opacity-60",
                      )}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className="px-3 py-2 first:pl-4 last:pr-4"
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={columns.length} className="p-0">
                      <EmptyState
                        embedded
                        icon={UserMultipleIcon}
                        title={`No ${entityLabel}s found`}
                        description={
                          hasFilters
                            ? "Try changing your filters"
                            : isAdminsMode
                              ? undefined
                              : "Invite users to get started"
                        }
                        action={
                          hasFilters ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={clearFilters}
                            >
                              Clear filters
                            </Button>
                          ) : undefined
                        }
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
              pagination={pagination}
              onPageChange={listState.setPage}
              itemLabel={
                isAdminsMode
                  ? { singular: "administrator", plural: "administrators" }
                  : { singular: "member", plural: "members" }
              }
            />
          )}
        </>
      )}
    </section>
  );
}
