"use client";

import { UIEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "react-oidc-context";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Bookmark02Icon,
  Delete02Icon,
  Folder01Icon,
  PlusSignIcon,
  ProfileIcon,
  SortByDown02Icon,
  SortByUp02Icon,
} from "@hugeicons/core-free-icons";

import { cn } from "@uprevit/ui/lib/utils";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@uprevit/ui/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { FolderGridSkeleton } from "@/components/common/FolderGridSkeleton";
import { WorkspaceListControls } from "@/components/table/WorkspaceListControls";
import ActivityLogsSheet from "@/features/workspace/common/ActivityLogsSheet";
import {
  PRIMARY_CTA_CLASS,
  SECONDARY_ACTION_CLASS,
  WorkspaceTableSearchInput,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  PRODUCT_TAB_COUNT_CLASS,
  PRODUCT_TABS_TRIGGER_CLASS,
  ProductTabLabel,
} from "@/features/workspace/products/product/ProductTabPrimitives";
import DeletedSourceFiles from "@/features/workspace/source-files/DeletedSourceFiles";
import DialogAddProductFolder from "@/features/workspace/source-files/DialogAddProductFolder";
import SourceFilesFoldersCard from "@/features/workspace/source-files/SourceFilesFoldersCard";
import { useGetAllSourceFileFolders } from "@/hooks/source-files/useGetAllSourceFileFolders";
import { useGetBookmarkedSourceFilesFoldersByUserId } from "@/hooks/source-files/useGetBookmarkedSourceFilesFoldersByUserId";
import { useGetDeletedSourceFiles } from "@/hooks/source-files/useGetDeletedSourceFiles";
import { useGetSourceFileFoldersInfinite } from "@/hooks/source-files/useGetSourceFileFoldersInfinite";
import {
  ListFilter,
  ListFilterColumn,
  ListOrder,
} from "@/lib/workspace-list-query";
import { SourceFilesFolder } from "@/types/source-files";
import { isAdminProfile } from "@/utils/isAdmin";
import { pluralize } from "@/utils/pluralize";
import { isRootSourceFolder } from "@/utils/source-files-list-response";

interface BookmarkedSourceFilesFolder extends SourceFilesFolder {
  isBookmarked?: boolean;
  parentId?: string | null;
}

const SOURCE_FILES_TABS = [
  "bookmarked",
  "all-folders",
  "recently-deleted",
] as const;
type SourceFilesTab = (typeof SOURCE_FILES_TABS)[number];
const DEFAULT_SOURCE_FILES_TAB: SourceFilesTab = "bookmarked";

const SOURCE_FILES_FILTER_COLUMNS: ListFilterColumn[] = [
  { name: "name", label: "Folder Name", type: "text" },
];

const SOURCE_FILES_SORT_OPTIONS = [
  { value: "name", label: "Folder name" },
  { value: "_id", label: "Date created" },
];

const HEADER_TAB_TRIGGER_CLASS = cn(
  PRODUCT_TABS_TRIGGER_CLASS,
  "h-[44px] gap-1.5 group-data-[variant=line]/tabs-list:h-[44px] group-data-[variant=line]/tabs-list:px-[2px] group-data-[variant=line]/tabs-list:pb-0",
);

function isSourceFilesTab(value: string | null): value is SourceFilesTab {
  return SOURCE_FILES_TABS.includes(value as SourceFilesTab);
}

function SourceFilesPage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const tabParam = searchParams.get("tab");
  const activeTab: SourceFilesTab = isSourceFilesTab(tabParam)
    ? tabParam
    : DEFAULT_SOURCE_FILES_TAB;

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState("name");
  const [order, setOrder] = useState<ListOrder>("asc");
  const [filters, setFilters] = useState<ListFilter[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const handleTabChange = (value: string) => {
    if (!isSourceFilesTab(value)) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", value);

    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname);
  };

  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);
  const userId = auth?.user?.profile?.userId as string | undefined;
  const workspaceId = auth?.user?.profile?.workspaceId as string | undefined;

  const {
    data: bookmarkedData,
    isPending: bookmarkedLoading,
    isError: isBookmarkedQueryError,
    refetch: refetchBookmarked,
  } = useGetBookmarkedSourceFilesFoldersByUserId(userId as string);
  const bookmarkedError = isBookmarkedQueryError && !bookmarkedData;

  const bookmarkedFolders = useMemo(
    () =>
      ((bookmarkedData?.result ?? []) as BookmarkedSourceFilesFolder[]).filter(
        isRootSourceFolder,
      ),
    [bookmarkedData],
  );

  const mergedFilters = useMemo<ListFilter[]>(() => {
    if (!debouncedSearch) return filters;
    return [
      ...filters,
      {
        field: "name",
        operator: "contains",
        value: debouncedSearch,
      },
    ];
  }, [debouncedSearch, filters]);

  const { data: totalCountData } = useGetAllSourceFileFolders({
    query: { page: 1, limit: 1 },
  });

  const { data: deletedData } = useGetDeletedSourceFiles(1);
  const deletedCount = deletedData?.result.pagination.totalCount;

  const {
    data: infiniteData,
    isPending: foldersLoading,
    isError: isFoldersQueryError,
    refetch: refetchFolders,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetSourceFileFoldersInfinite({
    sort,
    order,
    filters: mergedFilters,
    enabled: activeTab === "all-folders",
  });

  const foldersError = isFoldersQueryError && !infiniteData;

  const allFolders = useMemo(
    () =>
      infiniteData?.pages.flatMap((page) => page?.result?.folders ?? []) ?? [],
    [infiniteData],
  );

  const visibleBookmarkedFolders = useMemo(() => {
    const query = debouncedSearch.toLowerCase();
    const filtered = query
      ? bookmarkedFolders.filter((folder) =>
          folder.name.toLowerCase().includes(query),
        )
      : [...bookmarkedFolders];

    filtered.sort((a, b) => {
      const comparison =
        sort === "_id"
          ? a._id.localeCompare(b._id)
          : a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      return order === "asc" ? comparison : -comparison;
    });

    return filtered;
  }, [bookmarkedFolders, debouncedSearch, sort, order]);

  const totalAllFoldersCount =
    totalCountData?.result?.pagination?.totalCount ??
    (mergedFilters.length === 0
      ? infiniteData?.pages?.[0]?.result?.pagination?.totalCount
      : undefined);

  const bookmarkedFolderIdSet = useMemo(
    () => new Set(bookmarkedFolders.map((folder) => folder._id)),
    [bookmarkedFolders],
  );

  const hasSearchOrFilters = Boolean(debouncedSearch) || filters.length > 0;
  const hasBookmarks = bookmarkedFolders.length > 0;

  const handleClearSearchAndFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setFilters([]);
  };

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    if (activeTab !== "all-folders") return;

    const target = event.currentTarget;
    const nearBottom =
      target.scrollTop + target.clientHeight >= target.scrollHeight - 40;

    if (nearBottom && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden"
      >
        <header className="relative flex shrink-0 flex-col overflow-hidden border-b border-separator">
          <div
            aria-hidden
            className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
          />

          <div className="relative flex flex-col gap-4 px-5 pt-5 pb-3.5 md:flex-row md:items-end md:justify-between md:gap-8">
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="font-sans text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
                Source files
              </h1>
              <p className="text-[15px] leading-[22px] text-muted-foreground">
                {typeof totalAllFoldersCount === "number"
                  ? `${pluralize(totalAllFoldersCount, "folder")}. `
                  : ""}
                Organize reference documents, artwork, and assets linked across
                your products.
              </p>
            </div>

            <div className="relative flex shrink-0 items-center gap-2">
              {isAdmin ? (
                <ActivityLogsSheet
                  scopeType="source-files"
                  scopeId={workspaceId ?? ""}
                  title="Source Files Logs"
                  tooltip="View source files activity"
                  trigger={
                    <Button
                      type="button"
                      variant="outline"
                      size="default"
                      className={cn(
                        SECONDARY_ACTION_CLASS,
                        "gap-1.5 text-body-m",
                      )}
                    >
                      <Icon
                        icon={ProfileIcon}
                        size={14}
                        strokeWidth={1.9}
                        className="text-fg-secondary"
                      />
                      Logs
                    </Button>
                  }
                />
              ) : null}

              <DialogAddProductFolder
                trigger={
                  <Button size="default" className={PRIMARY_CTA_CLASS}>
                    <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
                    New folder
                  </Button>
                }
              />
            </div>
          </div>

          <div className="relative flex min-h-[44px] flex-wrap items-center justify-between gap-3 px-5">
            <TabsList
              variant="line"
              className="h-[44px] max-w-full shrink-0 justify-start gap-5 overflow-x-auto overflow-y-hidden bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-[44px]"
            >
              <TabsTrigger value="bookmarked" className={HEADER_TAB_TRIGGER_CLASS}>
                <Icon icon={Bookmark02Icon} size={14} strokeWidth={1.7} />
                <ProductTabLabel>Bookmarked</ProductTabLabel>
                <span className={PRODUCT_TAB_COUNT_CLASS}>
                  {bookmarkedFolders.length}
                </span>
              </TabsTrigger>
              <TabsTrigger value="all-folders" className={HEADER_TAB_TRIGGER_CLASS}>
                <Icon icon={Folder01Icon} size={14} strokeWidth={1.7} />
                <ProductTabLabel>All folders</ProductTabLabel>
                {typeof totalAllFoldersCount === "number" ? (
                  <span className={PRODUCT_TAB_COUNT_CLASS}>
                    {totalAllFoldersCount}
                  </span>
                ) : null}
              </TabsTrigger>
              <TabsTrigger
                value="recently-deleted"
                className={HEADER_TAB_TRIGGER_CLASS}
              >
                <Icon icon={Delete02Icon} size={14} strokeWidth={1.7} />
                <ProductTabLabel>Recently deleted</ProductTabLabel>
                {typeof deletedCount === "number" ? (
                  <span className={PRODUCT_TAB_COUNT_CLASS}>{deletedCount}</span>
                ) : null}
              </TabsTrigger>
            </TabsList>

            <div
              className={cn(
                "flex flex-wrap items-center gap-1.5 py-1.5",
                activeTab === "recently-deleted" && "hidden",
              )}
            >
              <WorkspaceTableSearchInput
                value={searchInput}
                onChange={setSearchInput}
                placeholder="Search folders"
                className="w-[210px]"
              />

              {activeTab === "all-folders" ? (
                <WorkspaceListControls
                  filters={filters}
                  filterColumns={SOURCE_FILES_FILTER_COLUMNS}
                  onApplyFilters={setFilters}
                  onClearFilters={() => setFilters([])}
                  tooltip="Filter folders"
                  align="end"
                />
              ) : null}

              <div
                aria-hidden
                className="mx-0.5 h-4 w-px shrink-0 bg-separator"
              />

              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="h-7 w-auto gap-1.5 rounded-sm border-border bg-card px-2.5 text-label font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3">
                  <span className="font-normal text-muted-foreground">
                    Sort:
                  </span>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {SOURCE_FILES_SORT_OPTIONS.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="text-label"
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    aria-label={
                      order === "asc"
                        ? "Sort order: Ascending"
                        : "Sort order: Descending"
                    }
                    variant="outline"
                    size="icon-xs"
                    className="size-7 rounded-sm border-border bg-card text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3"
                    onClick={() =>
                      setOrder((current) =>
                        current === "asc" ? "desc" : "asc",
                      )
                    }
                  >
                    <Icon
                      icon={
                        order === "asc" ? SortByUp02Icon : SortByDown02Icon
                      }
                      size={14}
                      strokeWidth={1.8}
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {order === "asc"
                    ? "Sort order: Ascending"
                    : "Sort order: Descending"}
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </header>

        <div
          className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pt-5 pb-6"
          onScroll={handleScroll}
        >
          <TabsContent
            value="bookmarked"
            className="mt-0 flex flex-1 flex-col"
          >
            {bookmarkedLoading ? (
              <FolderGridSkeleton />
            ) : bookmarkedError ? (
              <ErrorState
                variant="panel"
                icon={Folder01Icon}
                title="Failed to load bookmarked folders"
                onRetry={() => refetchBookmarked()}
                fill
              />
            ) : visibleBookmarkedFolders.length > 0 ? (
              <SourceFilesFoldersCard
                folders={visibleBookmarkedFolders}
                variant="large"
                showAsBookmarked
              />
            ) : hasBookmarks && debouncedSearch ? (
              <EmptyState
                fill
                icon={Folder01Icon}
                title="No matching bookmarked folders"
                description="Try adjusting your search query"
                action={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchInput("");
                      setDebouncedSearch("");
                    }}
                  >
                    Clear search
                  </Button>
                }
              />
            ) : (
              <EmptyState
                fill
                icon={Bookmark02Icon}
                title="No bookmarked folders"
                description="Bookmark folders from All folders for quick access"
                action={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleTabChange("all-folders")}
                  >
                    Browse all folders
                  </Button>
                }
              />
            )}
          </TabsContent>

          <TabsContent
            value="all-folders"
            className="mt-0 flex flex-1 flex-col"
          >
            {foldersLoading ? (
              <FolderGridSkeleton />
            ) : foldersError ? (
              <ErrorState
                variant="panel"
                icon={Folder01Icon}
                title="Failed to load folders"
                onRetry={() => refetchFolders()}
                fill
              />
            ) : allFolders.length === 0 ? (
              <EmptyState
                fill
                icon={Folder01Icon}
                title={
                  hasSearchOrFilters ? "No folders found" : "No folders yet"
                }
                description={
                  hasSearchOrFilters
                    ? "Try changing your search or filters"
                    : "Create your first folder to start organizing source files"
                }
                action={
                  hasSearchOrFilters ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleClearSearchAndFilters}
                    >
                      Clear filters
                    </Button>
                  ) : (
                    <DialogAddProductFolder />
                  )
                }
              />
            ) : (
              <>
                <SourceFilesFoldersCard
                  folders={allFolders}
                  variant="large"
                  bookmarkedFolderIds={bookmarkedFolderIdSet}
                />
                {isFetchingNextPage ? (
                  <div className="flex items-center justify-center py-6">
                    <Spinner className="size-5" />
                  </div>
                ) : null}
              </>
            )}
          </TabsContent>

          <TabsContent
            value="recently-deleted"
            className="mt-0 flex flex-1 flex-col"
          >
            <DeletedSourceFiles />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

export default SourceFilesPage;
