"use client";

import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  PaginationState,
  Row,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { cn } from "@uprevit/ui/lib/utils";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  Delete02Icon,
  Layers01Icon,
  MoreHorizontalIcon,
  PropertyEditIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";

import { RedlineStatusBadge } from "@/components/common/RedlineBadge";
import { RedlineCell } from "@/components/common/RedlineCell";
import { WorkspaceListControls } from "@/components/table/WorkspaceListControls";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import ShowOrHideTableColumnsDropdown from "@/features/workspace/common/ShowOrHideTableColumnsDropdown";
import type { ListFilter, ListFilterColumn } from "@/lib/workspace-list-query";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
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
import { advancedFilterFn } from "@/lib/table-filters";
import DeleteComponentDialog from "./DeleteComponentDialog";
import EditComponentDialog from "./EditComponentDialog";
import type { DiffItem } from "@/utils/deepDiff";
import {
  redlineCardAdded,
  redlineCardModified,
  redlineCardRemoved,
  redlineChipAdded,
  redlineChipRemoved,
} from "@/utils/redlineStyles";
import {
  WORKSPACE_PANEL_CLASS,
  WorkspaceSortableHeader,
  WorkspaceTableSearchInput,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  PRODUCT_TABLE_CELL_CLASS,
  PRODUCT_TABLE_HEAD_CLASS,
  PRODUCT_TABLE_HEAD_ROW_CLASS,
  PRODUCT_TABLE_HEADER_CLASS,
  PRODUCT_TABLE_ROW_CLASS,
  PRODUCT_TABLE_TOOLBAR_CLASS,
  ProductCardEmptyState,
  ProductChip,
  ProductCodeChip,
} from "../ProductTabPrimitives";

const THUMB_CLASS = "size-[38px] rounded-md border-stroke-primary";
import { ProductImageFrame } from "../ProductImageFrame";

type ComponentItem = {
  _id: string;
  component_number: string;
  component_description: string;
  image: string;
  key?: string;
  label_type: string[];
  dimensions: string;
  component_type: string;
  print_direction?: string;
  _redlineStatus?: "added" | "removed" | "modified" | "unchanged";
  _redlineDiffs?: DiffItem[];
  _redlineId?: string;
};

type TableMeta = {
  isContentLocked?: boolean;
  isRedlineView?: boolean;
  getFieldDiff?: (
    row: ComponentItem,
    field: string,
    value?: unknown,
  ) => DiffItem | null;
  getRowStatus?: (
    row: ComponentItem,
  ) => "added" | "removed" | "modified" | null;
};

const FILTER_COLUMNS: ListFilterColumn[] = [
  { name: "component_number", label: "Component #", type: "text" },
  { name: "component_description", label: "Description", type: "text" },
  { name: "label_type", label: "Label Type", type: "text" },
  { name: "dimensions", label: "Dimensions", type: "text" },
  { name: "component_type", label: "Component Type", type: "text" },
  { name: "print_direction", label: "Print Direction", type: "text" },
];

const getPersistentComponentId = (item: ComponentItem): string =>
  item._redlineId ||
  item._id ||
  `${item.component_number}-${item.component_type}`;

const getUniqueStrings = (values: string[]) => [...new Set(values)];

const getArrayValueChanges = (diffs: DiffItem[], fieldPath: string) => {
  const added: string[] = [];
  const removed: string[] = [];

  diffs.forEach((diff) => {
    if (!diff.path.startsWith(fieldPath)) return;

    if (diff.status === "added" && diff.new_value != null) {
      added.push(String(diff.new_value));
    }

    if (diff.status === "removed" && diff.old_value != null) {
      removed.push(String(diff.old_value));
    }

    if (diff.status === "modified") {
      if (diff.old_value != null) {
        removed.push(String(diff.old_value));
      }
      if (diff.new_value != null) {
        added.push(String(diff.new_value));
      }
    }
  });

  return {
    added: getUniqueStrings(added),
    removed: getUniqueStrings(removed),
  };
};

const getRedlineImagePresentation = (row: ComponentItem, meta?: TableMeta) => {
  const image = typeof row.image === "string" ? row.image.trim() : "";
  const rowStatus = meta?.getRowStatus?.(row);
  const diff = meta?.isRedlineView
    ? meta.getFieldDiff?.(row, "image", row.image)
    : null;
  const oldImage =
    typeof diff?.old_value === "string" ? diff.old_value.trim() : "";
  const newImage =
    typeof diff?.new_value === "string" ? diff.new_value.trim() : "";

  if (rowStatus === "added") {
    const addedImage = image || newImage;
    return {
      src: addedImage,
      badge: "NEW" as const,
      frameClassName: "border-diff-added/40",
      imageClassName: undefined,
      diff,
    };
  }

  if (rowStatus === "removed") {
    const removedImage = image || oldImage;
    return {
      src: removedImage,
      badge: "DEL" as const,
      frameClassName: "border-diff-removed/40",
      imageClassName: "opacity-70",
      diff,
    };
  }

  if (diff?.status === "modified") {
    const modifiedImage = image || newImage || oldImage;
    const imageWasRemoved = !image && !newImage && Boolean(oldImage);
    return {
      src: modifiedImage,
      badge: "MOD" as const,
      frameClassName: "border-diff-previous/40",
      imageClassName: imageWasRemoved ? "opacity-70" : undefined,
      diff,
    };
  }

  if (!image) {
    return {
      src: "",
      badge: null as "NEW" | "DEL" | "MOD" | null,
      frameClassName: undefined as string | undefined,
      imageClassName: undefined as string | undefined,
      diff,
    };
  }

  return {
    src: image,
    badge: null as "NEW" | "DEL" | "MOD" | null,
    frameClassName: undefined,
    imageClassName: undefined,
    diff,
  };
};

const columns: ColumnDef<ComponentItem>[] = [
  {
    id: "expander",
    enableHiding: false,
    meta: { label: "Expand" },
    header: () => null,
    cell: ({ row }) => {
      return row.getCanExpand() ? (
        <Button
          className="size-[18px] shadow-none text-faint-foreground hover:text-foreground"
          onClick={row.getToggleExpandedHandler()}
          aria-expanded={row.getIsExpanded()}
          aria-label={
            row.getIsExpanded()
              ? `Collapse details for ${row.original.component_number}`
              : `Expand details for ${row.original.component_number}`
          }
          size="icon"
          variant="ghost"
        >
          <Icon
            icon={row.getIsExpanded() ? ArrowDown01Icon : ArrowRight01Icon}
            size={12}
            strokeWidth={2}
          />
        </Button>
      ) : undefined;
    },
    size: 34,
  },
  {
    accessorKey: "image",
    meta: { label: "Image" },
    enableGlobalFilter: false,
    header: () => (
      <div className="flex h-9 items-center text-label leading-4 font-medium text-muted-foreground">
        Image
      </div>
    ),
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta | undefined;
      const imagePresentation = getRedlineImagePresentation(row.original, meta);

      if (imagePresentation.badge && imagePresentation.src) {
        return (
          <div className="flex flex-col gap-1">
            <span
              className={`text-[9px] font-medium ${
                imagePresentation.badge === "NEW"
                  ? "text-diff-added"
                  : imagePresentation.badge === "DEL"
                    ? "text-diff-removed"
                    : "text-diff-previous"
              }`}
            >
              {imagePresentation.badge}
            </span>
            <ProductImageFrame
              src={imagePresentation.src}
              alt={row.original.component_number}
              frameClassName={cn(THUMB_CLASS, imagePresentation.frameClassName)}
              imageClassName={imagePresentation.imageClassName}
            />
          </div>
        );
      }

      return (
        <ProductImageFrame
          src={imagePresentation.src || undefined}
          alt={row.original.component_number}
          frameClassName={THUMB_CLASS}
        />
      );
    },
    size: 72,
  },
  {
    accessorKey: "label_type",
    enableSorting: true,
    meta: { label: "Label Type" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Label Type" />
    ),
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta | undefined;
      const currentTypes = row.getValue("label_type") as string[];

      let addedTypes: string[] = [];
      let removedTypes: string[] = [];
      const rowStatus = row.original._redlineStatus;
      const rowDiffs = row.original._redlineDiffs ?? [];

      if (meta?.isRedlineView) {
        if (rowStatus === "added") {
          addedTypes = currentTypes;
        } else if (rowStatus === "removed") {
          removedTypes = currentTypes;
        } else if (rowDiffs.length > 0) {
          const changes = getArrayValueChanges(rowDiffs, "label_type");
          addedTypes = changes.added;
          removedTypes = changes.removed;
        }
      }

      const displayTypes = meta?.isRedlineView
        ? [
            ...currentTypes,
            ...addedTypes.filter((t) => !currentTypes.includes(t)),
            ...removedTypes.filter((t) => !currentTypes.includes(t)),
          ]
        : currentTypes;

      return (
        <div className="flex flex-wrap gap-1">
          {displayTypes && displayTypes.length > 0 ? (
            displayTypes.map((type, index) => {
              const isNewlyAdded = addedTypes.includes(type);
              const isRemoved = removedTypes.includes(type);
              return (
                <ProductChip
                  key={index}
                  className={cn(
                    isNewlyAdded && redlineChipAdded,
                    isRemoved && redlineChipRemoved,
                  )}
                >
                  {type}
                </ProductChip>
              );
            })
          ) : (
            <span className="text-[12.5px] text-faint-foreground">—</span>
          )}
        </div>
      );
    },
    size: 180,
  },
  {
    accessorKey: "component_number",
    enableSorting: true,
    meta: { label: "Component #" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Component #" />
    ),
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta | undefined;
      const diff = meta?.isRedlineView
        ? meta.getFieldDiff?.(
            row.original,
            "component_number",
            row.getValue("component_number"),
          )
        : null;

      return (
        <div>
          {diff ? (
            <RedlineCell
              value={row.getValue("component_number")}
              diff={diff}
              formatFn={(v, state = "current") => (
                <ProductCodeChip
                  className={cn(
                    state === "old" && "text-diff-removed line-through",
                    state === "new" && "text-diff-added",
                  )}
                >
                  {typeof v === "string" ? v : String(v ?? "")}
                </ProductCodeChip>
              )}
            />
          ) : (
            <ProductCodeChip>{row.getValue("component_number")}</ProductCodeChip>
          )}
        </div>
      );
    },
    size: 140,
  },
  {
    accessorKey: "component_description",
    enableSorting: true,
    meta: { label: "Description" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Description" />
    ),
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta | undefined;
      const diff = meta?.isRedlineView
        ? meta.getFieldDiff?.(
            row.original,
            "component_description",
            row.getValue("component_description"),
          )
        : null;

      return (
        <div className="text-body-s leading-4 font-medium text-foreground">
          {diff ? (
            <RedlineCell
              value={row.getValue("component_description")}
              diff={diff}
            />
          ) : (
            <span className="whitespace-pre-line">
              {row.getValue("component_description")}
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "dimensions",
    enableSorting: true,
    meta: { label: "Dimensions" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Dimensions" />
    ),
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta | undefined;
      const diff = meta?.isRedlineView
        ? meta.getFieldDiff?.(
            row.original,
            "dimensions",
            row.getValue("dimensions"),
          )
        : null;

      return (
        <div className="text-[12.5px] leading-4 text-secondary-foreground tabular-nums">
          {diff ? (
            <RedlineCell value={row.getValue("dimensions")} diff={diff} />
          ) : (
            row.getValue("dimensions") || "—"
          )}
        </div>
      );
    },
    size: 128,
  },
  {
    accessorKey: "component_type",
    enableSorting: true,
    meta: { label: "Component Type" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Component Type" />
    ),
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta | undefined;
      const diff = meta?.isRedlineView
        ? meta.getFieldDiff?.(
            row.original,
            "component_type",
            row.getValue("component_type"),
          )
        : null;

      return (
        <div className="text-[12.5px] leading-4 text-secondary-foreground">
          {diff ? (
            <RedlineCell value={row.getValue("component_type")} diff={diff} />
          ) : (
            row.getValue("component_type") || "—"
          )}
        </div>
      );
    },
    size: 136,
  },
  {
    accessorKey: "print_direction",
    enableSorting: true,
    meta: { label: "Print Direction" },
    header: ({ column }) => (
      <WorkspaceSortableHeader column={column} title="Print Direction" />
    ),
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta | undefined;
      const value = row.original.print_direction;
      const diff = meta?.isRedlineView
        ? meta.getFieldDiff?.(row.original, "print_direction", value)
        : null;

      return (
        <div className="text-[12.5px] leading-4 text-icon">
          {diff ? <RedlineCell value={value} diff={diff} /> : value || "—"}
        </div>
      );
    },
    size: 128,
  },
  {
    id: "actions",
    meta: { label: "Actions" },
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row, table }) => (
      <RowActions
        row={row}
        isContentLocked={
          (table.options.meta as { isContentLocked?: boolean })?.isContentLocked
        }
      />
    ),
    size: 52,
    enableHiding: false,
  },
];

export default function ProductComponentDetailsTable({
  data,
  isContentLocked = false,
  isRedlineView = false,
}: {
  data: ComponentItem[];
  isContentLocked?: boolean;
  isRedlineView?: boolean;
}) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<SortingState>([
    {
      id: "component_number",
      desc: false,
    },
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [filters, setFilters] = useState<ListFilter[]>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState("");

  const getRowStatus = (row: ComponentItem) => {
    if (!isRedlineView) return null;
    const status = row._redlineStatus;
    if (!status || status === "unchanged") return null;
    return status === "modified" ? "modified" : status;
  };

  const getFieldDiff = (
    row: ComponentItem,
    field: string,
    value?: unknown,
  ): DiffItem | null => {
    if (!isRedlineView) return null;
    const status = row._redlineStatus;
    const rawValue = value ?? (row as Record<string, unknown>)[field];
    if (status === "added") {
      return {
        path: field,
        status: "added",
        old_value: null,
        new_value: rawValue,
      } as DiffItem;
    }
    if (status === "removed") {
      return {
        path: field,
        status: "removed",
        old_value: rawValue,
        new_value: null,
      } as DiffItem;
    }
    return row._redlineDiffs?.find((d) => d.path === field) ?? null;
  };

  const table = useReactTable({
    data,
    columns,
    getRowId: (originalRow) => getPersistentComponentId(originalRow),
    getRowCanExpand: (row) => Boolean(row.original.image?.trim()),
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    enableSortingRemoval: false,
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    defaultColumn: { filterFn: advancedFilterFn<ComponentItem>() },
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    state: { sorting, pagination, columnFilters, columnVisibility, globalFilter },
    meta: { isContentLocked, isRedlineView, getFieldDiff, getRowStatus },
  });

  const handleApplyFilters = (nextFilters: ListFilter[]) => {
    setFilters(nextFilters);
    setColumnFilters(
      nextFilters.map((filter) => ({
        id: filter.field,
        value: {
          operator: filter.operator,
          value: filter.value ?? "",
        },
      })),
    );
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  };

  const handleClearFilters = () => {
    setFilters([]);
    setColumnFilters([]);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  };

  const filteredRowCount = table.getFilteredRowModel().rows.length;
  const pageCount = Math.max(1, table.getPageCount());
  const currentPage = pagination.pageIndex + 1;

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
      <div className={PRODUCT_TABLE_TOOLBAR_CLASS}>
        <div className="flex items-center gap-2">
          <WorkspaceTableSearchInput
            value={globalFilter}
            onChange={(value) => {
              setGlobalFilter(value);
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
            placeholder="Search components"
            matchCount={globalFilter ? filteredRowCount : undefined}
          />
          <WorkspaceListControls
            filters={filters}
            filterColumns={FILTER_COLUMNS}
            onApplyFilters={handleApplyFilters}
            onClearFilters={handleClearFilters}
            tooltip="Filter components"
          />
        </div>
        <ShowOrHideTableColumnsDropdown table={table} />
      </div>

      <div className="overflow-x-auto">
        <Table className="w-full table-fixed">
          <TableHeader className={PRODUCT_TABLE_HEADER_CLASS}>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className={PRODUCT_TABLE_HEAD_ROW_CLASS}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    style={{
                      width:
                        header.id === "component_description"
                          ? undefined
                          : header.getSize(),
                    }}
                    className={PRODUCT_TABLE_HEAD_CLASS}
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
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => {
                const rowStatus = getRowStatus(row.original);
                const componentId = getPersistentComponentId(row.original);

                return (
                  <Fragment key={componentId}>
                    <TableRow
                      className={cn(
                        PRODUCT_TABLE_ROW_CLASS,
                        rowStatus === "added" && redlineCardAdded,
                        rowStatus === "removed" && redlineCardRemoved,
                        rowStatus === "modified" && redlineCardModified,
                      )}
                    >
                      {row.getVisibleCells().map((cell, cellIdx) => (
                        <TableCell key={cell.id} className={PRODUCT_TABLE_CELL_CLASS}>
                          <div className="flex items-center gap-2">
                            {cellIdx === 0 && (
                              <RedlineStatusBadge status={rowStatus} inline className="rounded-full" />
                            )}
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </div>
                        </TableCell>
                      ))}
                    </TableRow>

                    {row.getIsExpanded() &&
                      (() => {
                        const imagePresentation = getRedlineImagePresentation(
                          row.original,
                          table.options.meta as TableMeta | undefined,
                        );

                        return (
                          <TableRow className="border-b border-separator bg-subtle hover:bg-subtle">
                            <TableCell colSpan={row.getVisibleCells().length}>
                              <div className="flex flex-col items-center py-2">
                                <ProductImageFrame
                                  src={imagePresentation.src || undefined}
                                  alt={row.original.component_number}
                                  variant="preview"
                                  frameClassName={cn("border-stroke-primary bg-card", imagePresentation.frameClassName)}
                                  imageClassName={imagePresentation.imageClassName}
                                  priority
                                />
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })()}
                  </Fragment>
                );
              })
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={table.getVisibleLeafColumns().length} className="p-0">
                  <ProductCardEmptyState
                    icon={Layers01Icon}
                    title={
                      globalFilter || filters.length
                        ? "No matching components"
                        : "No label components yet"
                    }
                    description={
                      globalFilter || filters.length
                        ? "Try adjusting your search or filters."
                        : "Add label substrates with their component numbers, dimensions and print specifications."
                    }
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {data.length > 0 ? (
        <WorkspaceListPagination
          pagination={{
            currentPage,
            totalPages: pageCount,
            totalCount: filteredRowCount,
            limit: pagination.pageSize,
            hasNextPage: table.getCanNextPage(),
            hasPrevPage: table.getCanPreviousPage(),
          }}
          onPageChange={(page) => table.setPageIndex(page - 1)}
          itemLabel={{ singular: "component", plural: "components" }}
        />
      ) : null}
    </section>
  );
}

function RowActions({
  row,
  isContentLocked = false,
}: {
  row: Row<ComponentItem>;
  isContentLocked?: boolean;
}) {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const componentId = getPersistentComponentId(row.original);
  const actionsDisabled =
    isContentLocked || row.original._redlineStatus === "removed";

  const pathname = usePathname();
  const getProductId = (): string => {
    if (!pathname) return "";
    const match = pathname.match(/\/products\/([^\/]+)/);
    return match ? match[1] : "";
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            className="size-7 rounded-sm text-muted-foreground shadow-none hover:bg-muted hover:text-foreground data-[state=open]:bg-muted"
            aria-label="More actions"
            disabled={actionsDisabled}
          >
            <Icon icon={MoreHorizontalIcon} size={16} strokeWidth={2} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem
              disabled={actionsDisabled}
              onSelect={() => {
                setTimeout(() => setShowEditDialog(true), 100);
              }}
            >
              <Icon icon={PropertyEditIcon} />
              <span>Edit</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={actionsDisabled}
            onSelect={() => {
              setTimeout(() => setShowDeleteDialog(true), 100);
            }}
            className="text-destructive focus:text-destructive"
          >
            <Icon icon={Delete02Icon} className="text-destructive" />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditComponentDialog
        key={`edit-${componentId}-${showEditDialog}`}
        productId={getProductId()}
        component={row.original}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
      />
      <DeleteComponentDialog
        key={`delete-${componentId}`}
        productId={getProductId()}
        component={row.original}
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
      />
    </>
  );
}
