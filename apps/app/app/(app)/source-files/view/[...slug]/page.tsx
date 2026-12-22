"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import {
  Archive02Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Bookmark02Icon,
  Clock01Icon,
  Delete02Icon,
  Folder01Icon,
  FolderAddIcon,
  GridViewIcon,
  Link01Icon,
  Menu01Icon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";

import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@uprevit/ui/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { ProductStatusBadge } from "@/components/common/ProductStatusBadge";
import {
  formatMonthDay,
  HERO_CHIP_CLASS,
  PRIMARY_CTA_CLASS,
  SECONDARY_ACTION_CLASS,
  WorkspaceTableSearchInput,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { PRODUCT_TAB_COUNT_CLASS } from "@/features/workspace/products/product/ProductTabPrimitives";
import DialogAddProductFolder from "@/features/workspace/source-files/DialogAddProductFolder";
import DialogDeleteSourceFile from "@/features/workspace/source-files/DialogDeleteSourceFile";
import DialogDeleteSourceFilesFolder from "@/features/workspace/source-files/DialogDeleteSourceFilesFolder";
import DialogEditSourceFilesFolder from "@/features/workspace/source-files/DialogEditSourceFilesFolder";
import DialogImagePreview from "@/features/workspace/source-files/DialogImagePreview";
import DialogUploadSourceFiles from "@/features/workspace/source-files/DialogUploadSourceFiles";
import { SourceFilesSubfolderCards } from "@/features/workspace/source-files/SourceFilesFoldersCard";
import { SourceFilesItemsGrid } from "@/features/workspace/source-files/SourceFilesItemsGrid";
import {
  formatSourceFileSize,
  getSourceFileCategory,
  getSourceFileSizeBytes,
  getSourceFileTimestamp,
  type SourceFileFilterType,
  SourceFolderGlyph,
} from "@/features/workspace/source-files/SourceFilesPrimitives";
import { useDeleteSourceFiles } from "@/hooks/source-files/useDeleteSourceFiles";
import { useGetBookmarkedSourceFilesFoldersByUserId } from "@/hooks/source-files/useGetBookmarkedSourceFilesFoldersByUserId";
import { useGetCurrentSourceFilesFolder } from "@/hooks/source-files/useGetCurrentSourceFilesFolder";
import { useGetSourceFilesFolderById } from "@/hooks/source-files/useGetSourceFilesFolderById";
import { useToggleBookmarkSourceFilesFolder } from "@/hooks/source-files/useToggleBookmarkSourceFilesFolder";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { useConfirmWorkspaceNotPaused } from "@/hooks/billing/useWorkspacePause";
import type {
  SourceFilesFolder,
  SourceFilesLinkedProduct,
} from "@/types/source-files";
import { pluralize } from "@/utils/pluralize";

interface BookmarkedSourceFilesFolder extends SourceFilesFolder {
  isBookmarked?: boolean;
  parentId?: string | null;
}

type FolderSortBy = "name" | "date" | "size";

const FILE_TYPE_FILTER_OPTIONS: { value: SourceFileFilterType; label: string }[] = [
  { value: "all", label: "All types" },
  { value: "images", label: "Images" },
  { value: "pdf", label: "PDF" },
  { value: "docs", label: "Docs" },
  { value: "design", label: "Design" },
  { value: "other", label: "Other" },
];

const FOLDER_SORT_OPTIONS: { value: FolderSortBy; label: string }[] = [
  { value: "name", label: "Name" },
  { value: "date", label: "Date" },
  { value: "size", label: "Size" },
];

function getLinkedProductSubtitle(product: SourceFilesLinkedProduct): string {
  const projectName =
    product.project_name ??
    (Array.isArray(product.project)
      ? product.project[0]?.project_name
      : product.project?.project_name);
  const departmentName =
    product.department_name ??
    (Array.isArray(product.department)
      ? product.department[0]?.department_name
      : product.department?.department_name);

  return [projectName, departmentName].filter(Boolean).join(" · ");
}

function LinkedProductHeroChip({
  product,
}: {
  product: SourceFilesLinkedProduct;
}) {
  const subtitle = getLinkedProductSubtitle(product);
  const versionMeta = [
    product.version !== undefined ? `v${product.version}` : null,
    typeof product.completion_percentage === "number"
      ? `${product.completion_percentage}% complete`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <HoverCard openDelay={200} closeDelay={100}>
      <HoverCardTrigger asChild>
        <Link
          href={`/products/${product._id}/product-information`}
          className={cn(
            HERO_CHIP_CLASS,
            "cursor-pointer text-label hover:bg-surface-hover",
          )}
        >
          <Icon
            icon={Link01Icon}
            size={13}
            strokeWidth={1.8}
            className="shrink-0 text-icon"
          />
          <span className="text-muted-foreground">Linked product</span>
          <span className="max-w-[200px] truncate font-medium text-foreground">
            {product.product_name || "Product"}
          </span>
        </Link>
      </HoverCardTrigger>
      <HoverCardContent
        align="start"
        sideOffset={8}
        className="w-[286px] overflow-hidden rounded-lg p-0"
      >
        <div className="flex flex-col gap-1.5 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-body-s leading-[18px] font-semibold text-foreground">
              {product.product_name || "Product"}
            </p>
            {product.product_plan_number ? (
              <span className="shrink-0 text-caption leading-3.5 text-muted-foreground tabular-nums">
                {product.product_plan_number}
              </span>
            ) : null}
          </div>
          {subtitle ? (
            <p className="truncate text-label leading-[17px] text-muted-foreground">
              {subtitle}
            </p>
          ) : null}
          {product.status || versionMeta ? (
            <div className="flex items-center gap-2 pt-0.5">
              {product.status ? (
                <ProductStatusBadge status={product.status} />
              ) : null}
              {versionMeta ? (
                <span className="text-[11.5px] leading-3.5 text-muted-foreground tabular-nums">
                  {versionMeta}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
        <Link
          href={`/products/${product._id}/product-information`}
          className="group/link flex items-center justify-between border-t border-separator bg-subtle px-3.5 py-[9px] text-label leading-4 font-medium text-foreground transition-colors hover:bg-surface-hover"
        >
          <span>Open product</span>
          <Icon
            icon={ArrowRight01Icon}
            size={13}
            strokeWidth={1.8}
            className="text-muted-foreground transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:text-foreground"
          />
        </Link>
      </HoverCardContent>
    </HoverCard>
  );
}

function NestedFolderSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <header className="relative shrink-0 overflow-hidden border-b border-separator px-5 pt-5 pb-4">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-3.5">
              <Skeleton className="size-12 rounded-xl" />
              <div className="space-y-1.5">
                <Skeleton className="h-8 w-56" />
                <Skeleton className="h-4 w-72 max-w-full" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-7 w-48 rounded-sm" />
              <Skeleton className="h-7 w-28 rounded-sm" />
              <Skeleton className="h-7 w-20 rounded-sm" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-28 rounded-md" />
            <Skeleton className="h-9 w-9 rounded-md" />
            <Skeleton className="h-9 w-32 rounded-md" />
          </div>
        </div>
      </header>
      <div className="flex h-[44px] shrink-0 items-center justify-between border-b border-separator px-5">
        <div className="flex items-center gap-2">
          <Skeleton className="h-7 w-60 rounded-sm" />
          <Skeleton className="h-7 w-24 rounded-sm" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-7 w-24 rounded-sm" />
          <Skeleton className="h-7 w-14 rounded-sm" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-6 p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-[58px] rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="space-y-2">
              <Skeleton className="h-[124px] rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductSourceFilesPage() {
  const params = useParams<{ slug?: string[] }>();
  const folderId = params?.slug?.[0] ?? "";
  const deleteSourceFile = useDeleteSourceFiles();
  const { mutate: toggleBookmark, isPending: isTogglingBookmark } =
    useToggleBookmarkSourceFilesFolder();
  const { canEdit, canDownload } = useWorkspaceAccess();
  const confirmNotPaused = useConfirmWorkspaceNotPaused();

  const [searchQuery, setSearchQuery] = useState("");
  const [fileTypeFilter, setFileTypeFilter] =
    useState<SourceFileFilterType>("all");
  const [sortBy, setSortBy] = useState<FolderSortBy>("name");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [fileIdToDelete, setFileIdToDelete] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    name: string;
    sizeBytes?: number;
  } | null>(null);

  const handleDownloadFile = async (url: string, fileName: string) => {
    if (!(await confirmNotPaused())) return;
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch {
      toast.error("Failed to download file. Please try again.");
    }
  };

  const { data, isPending, isError, refetch } =
    useGetSourceFilesFolderById(folderId);
  const { data: currentFolderData, isPending: isCurrentFolderPending } =
    useGetCurrentSourceFilesFolder(folderId);
  const isLoading = isPending || isCurrentFolderPending;
  const auth = useAuth();
  const userId = auth?.user?.profile?.userId as string | undefined;

  const { data: bookmarkedData } = useGetBookmarkedSourceFilesFoldersByUserId(
    userId as string,
  );

  const folderItems = useMemo(
    () => (data?.result ?? []) as SourceFilesFolder[],
    [data],
  );
  const currentFolder = currentFolderData?.result as
    | SourceFilesFolder
    | undefined;
  const linkedProduct = currentFolder?.linked_product ?? null;
  const deletionBlocked =
    linkedProduct?.status === "in_review" ||
    linkedProduct?.status === "released" ||
    linkedProduct?.status === "obsolete";
  const currentParentId =
    currentFolder?.parentId ?? currentFolder?.parent_id ?? null;

  const subfolders = useMemo(
    () => folderItems.filter((item) => item.type === "folder"),
    [folderItems],
  );
  const files = useMemo(
    () => folderItems.filter((item) => item.type === "file"),
    [folderItems],
  );

  const allBookmarkedIds = useMemo(
    () =>
      new Set(
        ((bookmarkedData?.result ?? []) as BookmarkedSourceFilesFolder[]).map(
          (item) => item._id,
        ),
      ),
    [bookmarkedData],
  );
  const isCurrentFolderBookmarked = currentFolder
    ? allBookmarkedIds.has(currentFolder._id)
    : false;

  const totalSizeBytes = useMemo(
    () =>
      files.reduce((sum, file) => sum + (getSourceFileSizeBytes(file) ?? 0), 0),
    [files],
  );

  const updatedTimestamp = useMemo(() => {
    const timestamps = [
      getSourceFileTimestamp(currentFolder),
      ...folderItems.map((item) => getSourceFileTimestamp(item)),
    ].filter((value): value is string => Boolean(value));

    if (!timestamps.length) return undefined;
    timestamps.sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime(),
    );
    return timestamps[0];
  }, [currentFolder, folderItems]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredSubfolders = useMemo(() => {
    if (fileTypeFilter !== "all") return [];
    const list = normalizedQuery
      ? subfolders.filter((sub) =>
          sub.name.toLowerCase().includes(normalizedQuery),
        )
      : [...subfolders];

    list.sort((a, b) => {
      if (sortBy === "date") {
        const aTime = new Date(getSourceFileTimestamp(a) ?? 0).getTime();
        const bTime = new Date(getSourceFileTimestamp(b) ?? 0).getTime();
        return bTime - aTime;
      }
      return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });

    return list;
  }, [fileTypeFilter, normalizedQuery, sortBy, subfolders]);

  const filteredFiles = useMemo(() => {
    const list = files.filter((file) => {
      if (
        normalizedQuery &&
        !file.name.toLowerCase().includes(normalizedQuery)
      ) {
        return false;
      }
      if (
        fileTypeFilter !== "all" &&
        getSourceFileCategory(file.name, file.url) !== fileTypeFilter
      ) {
        return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === "size") {
        return (
          (getSourceFileSizeBytes(b) ?? 0) - (getSourceFileSizeBytes(a) ?? 0)
        );
      }
      if (sortBy === "date") {
        const aTime = new Date(getSourceFileTimestamp(a) ?? 0).getTime();
        const bTime = new Date(getSourceFileTimestamp(b) ?? 0).getTime();
        return bTime - aTime;
      }
      return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });

    return list;
  }, [fileTypeFilter, files, normalizedQuery, sortBy]);

  const hasContent = subfolders.length > 0 || files.length > 0;
  const hasFilteredResults =
    filteredSubfolders.length > 0 || filteredFiles.length > 0;
  const hasActiveLocalFilters =
    Boolean(normalizedQuery) || fileTypeFilter !== "all";

  const handleCopyFolderLink = async () => {
    try {
      const url = `${window.location.origin}/source-files/view/${folderId}`;
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleToggleCurrentBookmark = () => {
    if (!currentFolder) return;
    if (!userId) {
      toast.error("User ID not available. Please log in again.");
      return;
    }
    toggleBookmark({ folderId: currentFolder._id, userId });
  };

  if (isLoading) {
    return <NestedFolderSkeleton />;
  }

  if (isError && !data) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5">
          <ErrorState
            variant="panel"
            icon={Folder01Icon}
            title="Failed to load folder"
            onRetry={() => refetch()}
            fill
          />
        </div>
      </div>
    );
  }

  const countSummaryParts: string[] = [];
  if (subfolders.length > 0) {
    countSummaryParts.push(pluralize(subfolders.length, "folder"));
  }
  countSummaryParts.push(pluralize(files.length, "file"));
  const countSummary = countSummaryParts.join(" · ");

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <header className="relative shrink-0 overflow-hidden border-b border-separator px-5 pt-5 pb-4">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />

        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
          <div className="flex min-w-0 flex-col gap-3.5">
            <div className="flex items-center gap-3.5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-edge-2 dark:bg-surface-2">
                <SourceFolderGlyph
                  width={28}
                  height={24}
                  bookmarked={isCurrentFolderBookmarked}
                />
              </div>
              <div className="flex min-w-0 flex-col gap-[3px]">
                <h1 className="truncate font-sans text-[30px] leading-9 font-medium tracking-[-0.03em] text-foreground">
                  {currentFolder?.name ?? "Folder"}
                </h1>
                {currentFolder?.description ? (
                  <p className="truncate text-[14.5px] leading-5 text-muted-foreground">
                    {currentFolder.description}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {linkedProduct ? (
                <LinkedProductHeroChip product={linkedProduct} />
              ) : currentFolder && currentParentId == null ? (
                <span className={cn(HERO_CHIP_CLASS, "text-label text-muted-foreground")}>
                  <Icon
                    icon={Link01Icon}
                    size={13}
                    strokeWidth={1.8}
                    className="text-icon"
                  />
                  Not linked
                </span>
              ) : null}

              <span className={cn(HERO_CHIP_CLASS, "text-label font-medium tabular-nums")}>
                {countSummary}
              </span>

              {totalSizeBytes > 0 ? (
                <span className={cn(HERO_CHIP_CLASS, "text-label text-fg-secondary tabular-nums")}>
                  {formatSourceFileSize(totalSizeBytes, 1)}
                </span>
              ) : null}

              {updatedTimestamp ? (
                <span className={cn(HERO_CHIP_CLASS, "text-label text-fg-secondary tabular-nums")}>
                  <Icon
                    icon={Clock01Icon}
                    size={13}
                    strokeWidth={1.75}
                    className="text-icon"
                  />
                  Updated {formatMonthDay(updatedTimestamp)}
                </span>
              ) : null}
            </div>
            {canEdit && deletionBlocked ? (
              <p className="text-sm text-muted-foreground">
                Unlink the folder from {linkedProduct.product_name} before
                deleting it or its contents.
              </p>
            ) : null}
          </div>

          <div className="relative flex shrink-0 flex-wrap items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="default"
              className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}
            >
              <Link
                href={
                  currentParentId
                    ? `/source-files/view/${currentParentId}`
                    : "/source-files"
                }
              >
                <Icon
                  icon={ArrowLeft01Icon}
                  size={14}
                  strokeWidth={1.8}
                  className="text-fg-secondary"
                />
                Back
              </Link>
            </Button>

            <DialogAddProductFolder
              parentId={currentFolder?._id}
              folderId={folderId}
              trigger={
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}
                >
                  <Icon
                    icon={FolderAddIcon}
                    size={14}
                    strokeWidth={1.75}
                    className="text-fg-secondary"
                  />
                  New folder
                </Button>
              }
            />

            {currentFolder ? (
              <DropdownMenu>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Folder actions"
                        className="size-9 rounded-md border-border bg-card text-fg-secondary shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground"
                      >
                        <Icon
                          icon={MoreHorizontalIcon}
                          size={15}
                          strokeWidth={2}
                        />
                      </Button>
                    </DropdownMenuTrigger>
                  </TooltipTrigger>
                  <TooltipContent>Folder actions</TooltipContent>
                </Tooltip>
                <DropdownMenuContent
                  align="end"
                  className="w-[196px] rounded-lg border border-border bg-popover p-[5px] shadow-lg"
                >
                  <DropdownMenuLabel className="px-2 py-1 text-[10px] leading-3 font-semibold tracking-[0.05em] text-faint-foreground uppercase">
                    Folder
                  </DropdownMenuLabel>
                  {currentParentId == null ? (
                    <DropdownMenuItem
                      disabled={isTogglingBookmark}
                      className="h-[30px] gap-2 rounded-sm px-2 text-[12.5px] text-foreground"
                      onSelect={handleToggleCurrentBookmark}
                    >
                      <Icon
                        icon={Bookmark02Icon}
                        size={13}
                        strokeWidth={1.8}
                        className="text-fg-secondary"
                      />
                      {isCurrentFolderBookmarked
                        ? "Remove bookmark"
                        : "Add bookmark"}
                    </DropdownMenuItem>
                  ) : null}
                  {canEdit ? (
                    <DropdownMenuItem
                      className="h-[30px] gap-2 rounded-sm px-2 text-[12.5px] text-foreground"
                      onSelect={() => setEditDialogOpen(true)}
                    >
                      <Icon
                        icon={PencilEdit02Icon}
                        size={13}
                        strokeWidth={1.8}
                        className="text-fg-secondary"
                      />
                      Edit folder
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuItem
                    className="h-[30px] gap-2 rounded-sm px-2 text-[12.5px] text-foreground"
                    onSelect={() => void handleCopyFolderLink()}
                  >
                    <Icon
                      icon={Link01Icon}
                      size={13}
                      strokeWidth={1.8}
                      className="text-fg-secondary"
                    />
                    Copy link
                  </DropdownMenuItem>
                  {canEdit ? (
                    <>
                      <DropdownMenuSeparator className="my-1 bg-separator" />
                      <DropdownMenuItem
                        variant="destructive"
                        className="h-[30px] gap-2 rounded-sm px-2 text-[12.5px] text-destructive focus:text-destructive"
                        disabled={deletionBlocked}
                        onSelect={() => setDeleteDialogOpen(true)}
                      >
                        <Icon icon={Delete02Icon} size={13} strokeWidth={1.8} />
                        Delete folder
                      </DropdownMenuItem>
                    </>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}

            {currentFolder ? (
              <DialogUploadSourceFiles
                folder={currentFolder}
                currentFolder={currentFolder}
                folderId={folderId}
                trigger={
                  <Button size="default" className={PRIMARY_CTA_CLASS}>
                    <Icon icon={Upload01Icon} size={15} strokeWidth={2} />
                    Upload files
                  </Button>
                }
              />
            ) : null}
          </div>
        </div>
      </header>

      {hasContent ? (
        <div className="flex min-h-[44px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-separator bg-background px-5 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <WorkspaceTableSearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search in this folder"
              className="w-[240px]"
            />

            <Select
              value={fileTypeFilter}
              onValueChange={(value) =>
                setFileTypeFilter(value as SourceFileFilterType)
              }
            >
              <SelectTrigger className="h-7 w-auto gap-1.5 rounded-sm border-border bg-card px-2.5 text-label text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="start">
                {FILE_TYPE_FILTER_OPTIONS.map((option) => (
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
          </div>

          <div className="flex items-center gap-2">
            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value as FolderSortBy)}
            >
              <SelectTrigger className="h-7 w-auto gap-1.5 rounded-sm border-border bg-card px-2.5 text-label font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3">
                <span className="font-normal text-muted-foreground">
                  Sort:
                </span>
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {FOLDER_SORT_OPTIONS.map((option) => (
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

            <ToggleGroup
              type="single"
              value={viewMode}
              onValueChange={(next) => {
                if (next === "grid" || next === "list") setViewMode(next);
              }}
              aria-label="Files view mode"
              className="h-7 shrink-0 gap-0.5 rounded-sm border border-stroke-primary bg-muted p-0.5 dark:border-edge-2 dark:bg-surface-2"
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <ToggleGroupItem
                    value="grid"
                    aria-label="Grid view"
                    className={cn(
                      "h-[22px] w-[26px] min-w-0 rounded-tile border border-transparent p-0 text-icon hover:bg-transparent hover:text-foreground",
                      viewMode === "grid" &&
                        "border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-card dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-3",
                    )}
                  >
                    <Icon icon={GridViewIcon} size={13} strokeWidth={1.8} />
                  </ToggleGroupItem>
                </TooltipTrigger>
                <TooltipContent>Grid view</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <ToggleGroupItem
                    value="list"
                    aria-label="List view"
                    className={cn(
                      "h-[22px] w-[26px] min-w-0 rounded-tile border border-transparent p-0 text-icon hover:bg-transparent hover:text-foreground",
                      viewMode === "list" &&
                        "border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-card dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-3",
                    )}
                  >
                    <Icon icon={Menu01Icon} size={13} strokeWidth={1.8} />
                  </ToggleGroupItem>
                </TooltipTrigger>
                <TooltipContent>List view</TooltipContent>
              </Tooltip>
            </ToggleGroup>
          </div>
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5">
        {!hasContent ? (
          <EmptyState
            fill
            icon={Archive02Icon}
            title="No source files yet"
            description="Upload files or create a subfolder to get started"
            action={
              <div className="flex flex-wrap items-center justify-center gap-2">
                <DialogAddProductFolder
                  parentId={currentFolder?._id}
                  folderId={folderId}
                  trigger={
                    <Button
                      type="button"
                      variant="outline"
                      size="default"
                      className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}
                    >
                      <Icon
                        icon={FolderAddIcon}
                        size={14}
                        strokeWidth={1.75}
                        className="text-fg-secondary"
                      />
                      New folder
                    </Button>
                  }
                />
                {currentFolder ? (
                  <DialogUploadSourceFiles
                    folder={currentFolder}
                    currentFolder={currentFolder}
                    folderId={folderId}
                  />
                ) : null}
              </div>
            }
          />
        ) : !hasFilteredResults ? (
          <EmptyState
            fill
            icon={Folder01Icon}
            title="No matching items"
            description="Try adjusting your search or file type filter"
            action={
              hasActiveLocalFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setFileTypeFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="flex flex-col gap-6">
            {filteredSubfolders.length > 0 ? (
              <section className="flex flex-col gap-2.5">
                <div className="flex items-center gap-[7px]">
                  <h2 className="text-label leading-4 font-medium text-muted-foreground">
                    Folders
                  </h2>
                  <span className={PRODUCT_TAB_COUNT_CLASS}>
                    {filteredSubfolders.length}
                  </span>
                </div>
                <SourceFilesSubfolderCards
                  folders={filteredSubfolders}
                  deletionBlocked={deletionBlocked}
                  parentFolderId={folderId}
                  bookmarkedFolderIds={allBookmarkedIds}
                />
              </section>
            ) : null}

            {filteredFiles.length > 0 ? (
              <section className="flex flex-col gap-3">
                <div className="flex items-center gap-[7px]">
                  <h2 className="text-label leading-4 font-medium text-muted-foreground">
                    Files
                  </h2>
                  <span className={PRODUCT_TAB_COUNT_CLASS}>
                    {filteredFiles.length}
                  </span>
                </div>
                <SourceFilesItemsGrid
                  files={filteredFiles}
                  viewMode={viewMode}
                  onPreviewImage={(url, name, sizeBytes) =>
                    setPreviewImage({ url, name, sizeBytes })
                  }
                  onDelete={canEdit && !deletionBlocked ? setFileIdToDelete : undefined}
                  onDownload={canDownload ? handleDownloadFile : undefined}
                />
              </section>
            ) : null}
          </div>
        )}
      </div>

      {currentFolder ? (
        <>
          <DialogEditSourceFilesFolder
            currentFolder={currentFolder}
            folderId={folderId}
            linkedProductName={linkedProduct?.product_name}
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
          />
          <DialogDeleteSourceFilesFolder
            id={currentFolder._id}
            folderName={currentFolder.name}
            redirectTo={
              currentParentId
                ? `/source-files/view/${currentParentId}`
                : "/source-files"
            }
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
          />
        </>
      ) : null}

      <DialogDeleteSourceFile
        open={!!fileIdToDelete}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setFileIdToDelete(null);
          }
        }}
        onConfirm={() => {
          if (!fileIdToDelete) return;
          deleteSourceFile.mutate(fileIdToDelete, {
            onSuccess: () => {
              setFileIdToDelete(null);
            },
          });
        }}
        isPending={deleteSourceFile.isPending}
        fileName={
          folderItems.find(
            (f) => f.type === "file" && f._id === fileIdToDelete,
          )?.name
        }
        folderName={currentFolder?.name}
      />

      <DialogImagePreview
        open={!!previewImage}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setPreviewImage(null);
          }
        }}
        imageUrl={previewImage?.url || ""}
        fileName={previewImage?.name || ""}
        sizeBytes={previewImage?.sizeBytes}
        onDownload={
          previewImage && canDownload
            ? () => handleDownloadFile(previewImage.url, previewImage.name)
            : undefined
        }
      />
    </div>
  );
}
