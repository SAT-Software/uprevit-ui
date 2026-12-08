"use client";

import { useEffect, useMemo, useState } from "react";
import type { SortingState } from "@tanstack/react-table";

import {
  ArchivedProjectsTable,
  ProjectArchiveRow,
} from "@/features/workspace/archive/projects/ArchivedProjectsTable";
import { RestoreEntityDialog } from "@/features/workspace/archive/RestoreEntityDialog";
import { useGetArchivedProjects } from "@/hooks/archive/useGetArchivedProjects";
import { useRestoreProject } from "@/hooks/project/useRestoreProject";
import {
  type ListFilter,
  type ListFilterColumn,
  useWorkspaceListQuery,
} from "@/lib/workspace-list-query";

const ARCHIVED_PROJECT_FILTER_COLUMNS: ListFilterColumn[] = [
  { name: "project_name", label: "Project name", type: "text" },
  { name: "project_description", label: "Description", type: "text" },
  { name: "project_manager", label: "Project manager", type: "text" },
  { name: "archivedBy", label: "Archived by", type: "text" },
  { name: "archivedOn", label: "Archived on", type: "date" },
];

const ARCHIVED_PROJECT_SORT_FIELDS = [
  "project_number",
  "project_name",
  "project_description",
  "project_manager",
  "users",
  "actionBy",
  "actionAt",
  "_id",
];

export function ArchivedProjects() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const listState = useWorkspaceListQuery({
    defaultSort: "actionAt",
    defaultOrder: "desc",
    allowedSortFields: ARCHIVED_PROJECT_SORT_FIELDS,
    filterColumns: ARCHIVED_PROJECT_FILTER_COLUMNS,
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
    data: archivedProjects,
    isPending,
    isError: isQueryError,
    refetch,
  } = useGetArchivedProjects({
    ...listState.query,
    filters: mergedFilters,
  });
  const restoreProject = useRestoreProject();

  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [selectedItemToRestore, setSelectedItemToRestore] =
    useState<ProjectArchiveRow | null>(null);

  const handleRestoreClick = (row: ProjectArchiveRow) => {
    setSelectedItemToRestore(row);
    setRestoreDialogOpen(true);
  };

  const handleConfirmRestore = () => {
    if (!selectedItemToRestore) return;

    restoreProject.mutate(
      {
        id: selectedItemToRestore._id,
        name: selectedItemToRestore.project_name,
      },
      {
        onSuccess: () => setRestoreDialogOpen(false),
        onError: () => setRestoreDialogOpen(false),
      },
    );
  };

  const items: ProjectArchiveRow[] = archivedProjects?.result?.projects ?? [];
  const pagination = archivedProjects?.result?.pagination;
  const isListBusy = isPending;
  const isError = isQueryError && !archivedProjects;
  const hasSearchOrFilters =
    Boolean(debouncedSearch) || listState.query.filters.length > 0;
  const hasItemsToList =
    isListBusy ||
    isError ||
    (pagination?.totalCount ?? 0) > 0 ||
    hasSearchOrFilters;

  const sorting = useMemo<SortingState>(
    () => [
      { id: listState.query.sort, desc: listState.query.order === "desc" },
    ],
    [listState.query.order, listState.query.sort],
  );

  useEffect(() => {
    if (!pagination) return;
    if (pagination.totalPages === 0) {
      if (listState.query.page !== 1) listState.setPage(1);
      return;
    }
    if (listState.query.page > pagination.totalPages) {
      listState.setPage(1);
    }
  }, [listState, pagination]);

  const handleClearAllFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    listState.clearFilters();
  };

  return (
    <>
      <ArchivedProjectsTable
        data={items}
        searchValue={searchInput}
        onSearchChange={(next) => {
          setSearchInput(next);
          if (listState.query.page !== 1) listState.setPage(1);
        }}
        onRestore={handleRestoreClick}
        loadingRowId={
          restoreProject.isPending ? selectedItemToRestore?._id : null
        }
        sorting={sorting}
        onSortingChange={(updater) => {
          const nextSorting =
            typeof updater === "function" ? updater(sorting) : updater;
          const next = nextSorting[0];
          if (!next) return;
          listState.setSort(next.id, next.desc ? "desc" : "asc");
        }}
        filters={listState.query.filters}
        filterColumns={ARCHIVED_PROJECT_FILTER_COLUMNS}
        onApplyFilters={listState.setFilters}
        onClearFilters={listState.clearFilters}
        onClearSearchAndFilters={handleClearAllFilters}
        hasSearchOrFilters={hasSearchOrFilters}
        isLoading={isListBusy}
        isError={isError}
        onRetry={() => refetch()}
        hasItemsToList={hasItemsToList}
        pagination={pagination}
        onPageChange={listState.setPage}
      />

      <RestoreEntityDialog
        open={restoreDialogOpen}
        onOpenChange={setRestoreDialogOpen}
        entityName={selectedItemToRestore?.project_name || ""}
        onConfirm={handleConfirmRestore}
        isPending={restoreProject.isPending}
      />
    </>
  );
}

export default ArchivedProjects;
