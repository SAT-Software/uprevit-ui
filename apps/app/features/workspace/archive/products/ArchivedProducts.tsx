"use client";

import { useEffect, useMemo, useState } from "react";
import type { SortingState } from "@tanstack/react-table";
import { useAuth } from "react-oidc-context";

import {
  ArchivedProductsTable,
  ProductArchiveRow,
} from "@/features/workspace/archive/products/ArchivedProductsTable";
import { RestoreEntityDialog } from "@/features/workspace/archive/RestoreEntityDialog";
import { showInsufficientRestorePrivilegesToast } from "@/features/workspace/archive/ArchiveTablePrimitives";
import { useGetArchivedProducts } from "@/hooks/archive/useGetArchivedProducts";
import { useUpdateProduct } from "@/hooks/product/useUpdateProduct";
import {
  type ListFilter,
  type ListFilterColumn,
  useWorkspaceListQuery,
} from "@/lib/workspace-list-query";
import { isAdminProfile } from "@/utils/isAdmin";

const ARCHIVED_PRODUCT_FILTER_COLUMNS: ListFilterColumn[] = [
  { name: "product_plan_number", label: "PPN", type: "text" },
  { name: "product_name", label: "Product name", type: "text" },
  { name: "project_name", label: "Project name", type: "text" },
  { name: "department_name", label: "Department name", type: "text" },
  { name: "version", label: "Version", type: "number" },
  { name: "archivedBy", label: "Archived by", type: "text" },
  { name: "archivedOn", label: "Archived on", type: "date" },
];

const ARCHIVED_PRODUCT_SORT_FIELDS = [
  "product_name",
  "product_plan_number",
  "project_name",
  "department_name",
  "version",
  "archivedBy",
  "actionBy",
  "archivedOn",
  "actionAt",
  "_id",
];

export function ArchivedProducts() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const listState = useWorkspaceListQuery({
    defaultSort: "archivedOn",
    defaultOrder: "desc",
    allowedSortFields: ARCHIVED_PRODUCT_SORT_FIELDS,
    filterColumns: ARCHIVED_PRODUCT_FILTER_COLUMNS,
  });

  const mergedFilters = useMemo<ListFilter[]>(() => {
    const base = listState.query.filters;
    if (!debouncedSearch) return base;
    return [
      ...base,
      {
        field: "product_name",
        operator: "contains",
        value: debouncedSearch,
      },
    ];
  }, [debouncedSearch, listState.query.filters]);

  const {
    data: archivedProducts,
    isPending,
    isError: isQueryError,
    refetch,
  } = useGetArchivedProducts({
    ...listState.query,
    filters: mergedFilters,
  });
  const { mutate: updateProductStatus, isPending: isRestorePending } =
    useUpdateProduct();
  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);

  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [selectedItemToRestore, setSelectedItemToRestore] =
    useState<ProductArchiveRow | null>(null);

  const handleRestoreClick = (row: ProductArchiveRow) => {
    if (!isAdmin) {
      showInsufficientRestorePrivilegesToast();
      return;
    }
    setSelectedItemToRestore(row);
    setRestoreDialogOpen(true);
  };

  const handleConfirmRestore = () => {
    if (!selectedItemToRestore) return;

    updateProductStatus(
      {
        _id: selectedItemToRestore._id,
        toastEntityName: selectedItemToRestore.product_name,
        action: "restore",
      },
      {
        onSuccess: () => setRestoreDialogOpen(false),
        onError: () => setRestoreDialogOpen(false),
      },
    );
  };

  const items: ProductArchiveRow[] = archivedProducts?.result?.products ?? [];
  const pagination = archivedProducts?.result?.pagination;
  const isListBusy = isPending;
  const isError = isQueryError && !archivedProducts;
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
      <ArchivedProductsTable
        data={items}
        searchValue={searchInput}
        onSearchChange={(next) => {
          setSearchInput(next);
          if (listState.query.page !== 1) listState.setPage(1);
        }}
        onRestore={handleRestoreClick}
        loadingRowId={isRestorePending ? selectedItemToRestore?._id : null}
        sorting={sorting}
        onSortingChange={(updater) => {
          const nextSorting =
            typeof updater === "function" ? updater(sorting) : updater;
          const next = nextSorting[0];
          if (!next) return;
          listState.setSort(next.id, next.desc ? "desc" : "asc");
        }}
        filters={listState.query.filters}
        filterColumns={ARCHIVED_PRODUCT_FILTER_COLUMNS}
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
        entityName={selectedItemToRestore?.product_name || ""}
        onConfirm={handleConfirmRestore}
        isPending={isRestorePending}
      />
    </>
  );
}

export default ArchivedProducts;
