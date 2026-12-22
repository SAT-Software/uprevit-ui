"use client";

import { useState } from "react";
import { Delete02Icon } from "@hugeicons/core-free-icons";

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
import { TableBodySkeleton } from "@/components/table/TableBodySkeleton";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import {
  ArchiveDateCell,
  ArchivePersonCell,
  ArchiveRestoreButton,
  useWorkspaceUserAvatarLookup,
} from "@/features/workspace/archive/ArchiveTablePrimitives";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  SourceFileTypeIcon,
  SourceFolderGlyph,
} from "@/features/workspace/source-files/SourceFilesPrimitives";
import { useGetDeletedSourceFiles } from "@/hooks/source-files/useGetDeletedSourceFiles";
import { useRestoreSourceFile } from "@/hooks/source-files/useRestoreSourceFile";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import type { DeletedSourceFile } from "@/types/source-files";
import { pluralize } from "@/utils/pluralize";

const DAY_MS = 24 * 60 * 60 * 1000;

const COLUMNS = [
  { label: "Name" },
  { label: "Original folder", className: "w-50" },
  { label: "Deleted by", className: "w-42.5" },
  { label: "Deleted on", className: "w-32.5" },
  { label: "Days left", className: "w-25" },
];

function formatDaysLeft(expiresAt: string) {
  const days = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / DAY_MS);
  return pluralize(Math.max(days, 0), "day");
}

function RestoreButton({ item }: { item: DeletedSourceFile }) {
  const restore = useRestoreSourceFile();

  return (
    <ArchiveRestoreButton
      entityLabel={item.type}
      isAdmin
      isLoading={restore.isPending}
      onClick={() => restore.mutate(item)}
    />
  );
}

export default function DeletedSourceFiles() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, refetch } = useGetDeletedSourceFiles(page);
  const { canEdit } = useWorkspaceAccess();
  const getUserAvatar = useWorkspaceUserAvatarLookup();

  const items = data?.result.items ?? [];
  const pagination = data?.result.pagination;

  if (pagination && page > 1 && page > pagination.totalPages) {
    setPage(Math.max(pagination.totalPages, 1));
  }

  if (isError && !data) {
    return (
      <ErrorState
        variant="panel"
        icon={Delete02Icon}
        title="Failed to load recently deleted files"
        onRetry={() => refetch()}
        fill
      />
    );
  }

  if (!isPending && pagination?.totalCount === 0) {
    return (
      <EmptyState
        fill
        icon={Delete02Icon}
        title="Nothing deleted recently"
        description="Deleted files and folders stay here for 30 days"
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-body-s text-muted-foreground">
        Deleted files and folders can be restored for 30 days. After that, they
        are permanently removed.
      </p>
      <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
        <div className="w-full overflow-x-auto">
          <Table className="w-full min-w-210 table-fixed">
            <TableHeader className="border-b border-separator bg-muted/60">
              <TableRow className="border-b-0 hover:bg-transparent">
                {COLUMNS.map(({ label, className }) => (
                  <TableHead
                    key={label}
                    className={cn(
                      "h-9 px-3 text-label font-medium text-muted-foreground first:pl-4",
                      className,
                    )}
                  >
                    {label}
                  </TableHead>
                ))}
                {canEdit ? (
                  <TableHead className="w-29 pr-4">
                    <span className="sr-only">Restore</span>
                  </TableHead>
                ) : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isPending ? (
                <TableBodySkeleton
                  columnCount={COLUMNS.length + (canEdit ? 1 : 0)}
                />
              ) : (
                items.map((item) => (
                  <TableRow
                    key={item._id}
                    className="h-16 border-b border-separator transition-colors last:border-b-0 hover:bg-subtle dark:hover:bg-surface-2"
                  >
                    <TableCell className="px-3 py-2 pl-4">
                      <div className="flex min-w-0 items-center gap-3">
                        {item.type === "folder" ? (
                          <SourceFolderGlyph width={32} height={27} />
                        ) : (
                          <SourceFileTypeIcon fileName={item.name} size="md" />
                        )}
                        <span
                          className="truncate text-body-s leading-4.5 font-medium text-foreground"
                          title={item.name}
                        >
                          {item.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-2">
                      <div
                        className="truncate text-body-s text-muted-foreground"
                        title={item.folderName ?? undefined}
                      >
                        {item.folderName ?? "All folders"}
                      </div>
                      {item.folderDeleted ? (
                        <div className="text-label text-faint-foreground">
                          Also deleted
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell className="px-3 py-2">
                      <ArchivePersonCell
                        name={item.deletedBy}
                        avatar={getUserAvatar(item.deletedBy)}
                      />
                    </TableCell>
                    <TableCell className="px-3 py-2">
                      <ArchiveDateCell date={item.deletedAt} />
                    </TableCell>
                    <TableCell className="px-3 py-2 text-body-s text-muted-foreground tabular-nums">
                      {formatDaysLeft(item.expiresAt)}
                    </TableCell>
                    {canEdit ? (
                      <TableCell className="px-3 py-2 pr-4">
                        <RestoreButton item={item} />
                      </TableCell>
                    ) : null}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        {pagination ? (
          <WorkspaceListPagination
            pagination={pagination}
            onPageChange={setPage}
          />
        ) : null}
      </section>
    </div>
  );
}
