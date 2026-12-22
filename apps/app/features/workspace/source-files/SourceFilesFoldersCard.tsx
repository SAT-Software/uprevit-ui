"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import {
  ArrowRight01Icon,
  Bookmark02Icon,
  Delete02Icon,
  Folder01Icon,
  Link01Icon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { useToggleBookmarkSourceFilesFolder } from "@/hooks/source-files/useToggleBookmarkSourceFilesFolder";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import type { SourceFilesFolder } from "@/types/source-files";
import {
  formatFolderCounts,
  SourceFolderGlyph,
} from "@/features/workspace/source-files/SourceFilesPrimitives";
import DialogEditSourceFilesFolder from "@/features/workspace/source-files/DialogEditSourceFilesFolder";
import DialogDeleteSourceFilesFolder from "@/features/workspace/source-files/DialogDeleteSourceFilesFolder";

interface SourceFilesFoldersCardProps {
  folders: SourceFilesFolder[];
  variant?: "default" | "large";
  showAsBookmarked?: boolean;
  bookmarkedFolderIds?: Set<string>;
  parentFolderId?: string;
}

function getLinkedProductBadgeText(folder: SourceFilesFolder): string | null {
  return (
    folder.linked_product?.product_plan_number ||
    folder.product_plan_number ||
    folder.linked_product?.product_name ||
    null
  );
}

function FolderContextMenu({
  folder,
  isBookmarked,
  isTogglingBookmark,
  canEdit,
  onToggleBookmark,
  onEdit,
  onDelete,
  deletionBlocked,
  onOpenChange,
}: {
  folder: SourceFilesFolder;
  isBookmarked: boolean;
  isTogglingBookmark: boolean;
  canEdit: boolean;
  onToggleBookmark: () => void;
  onEdit: () => void;
  onDelete: () => void;
  deletionBlocked?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const router = useRouter();

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}/source-files/view/${folder._id}`;
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <DropdownMenu onOpenChange={onOpenChange}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              aria-label={`Folder actions for ${folder.name}`}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
              className="size-6 rounded-sm border-stroke-primary bg-card text-fg-secondary shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-3"
            >
              <Icon icon={MoreHorizontalIcon} size={13} strokeWidth={2} />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Folder actions</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        align="end"
        className="w-[196px] rounded-lg border border-border bg-popover p-[5px] shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <DropdownMenuLabel className="px-2 py-1 text-[10px] leading-3 font-semibold tracking-[0.05em] text-faint-foreground uppercase">
          Folder
        </DropdownMenuLabel>
        <DropdownMenuItem
          className="h-[30px] gap-2 rounded-sm px-2 text-[12.5px] text-foreground"
          onSelect={() => router.push(`/source-files/view/${folder._id}`)}
        >
          <Icon
            icon={Folder01Icon}
            size={13}
            strokeWidth={1.8}
            className="text-fg-secondary"
          />
          Open folder
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={isTogglingBookmark}
          className="h-[30px] gap-2 rounded-sm px-2 text-[12.5px] text-foreground"
          onSelect={onToggleBookmark}
        >
          <Icon
            icon={Bookmark02Icon}
            size={13}
            strokeWidth={1.8}
            className="text-fg-secondary"
          />
          {isBookmarked ? "Remove bookmark" : "Add bookmark"}
        </DropdownMenuItem>
        {canEdit ? (
          <DropdownMenuItem
            className="h-[30px] gap-2 rounded-sm px-2 text-[12.5px] text-foreground"
            onSelect={onEdit}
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
          onSelect={() => void handleCopyLink()}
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
              onSelect={onDelete}
            >
              <Icon icon={Delete02Icon} size={13} strokeWidth={1.8} />
              Delete folder
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SourceFilesFoldersCard({
  folders,
  showAsBookmarked = false,
  bookmarkedFolderIds,
  parentFolderId,
}: SourceFilesFoldersCardProps) {
  const { mutate: toggleBookmark } = useToggleBookmarkSourceFilesFolder();
  const { canEdit } = useWorkspaceAccess();
  const auth = useAuth();
  const userId = auth?.user?.profile?.userId as string | undefined;
  const [pendingFolderId, setPendingFolderId] = useState<string | null>(null);
  const [openMenuFolderId, setOpenMenuFolderId] = useState<string | null>(null);
  const [folderToEdit, setFolderToEdit] = useState<SourceFilesFolder | null>(
    null,
  );
  const [folderToDelete, setFolderToDelete] =
    useState<SourceFilesFolder | null>(null);

  const handleToggleBookmark = (folderId: string) => {
    if (!userId) {
      toast.error("User ID not available. Please log in again.");
      return;
    }
    setPendingFolderId(folderId);
    toggleBookmark(
      { folderId, userId },
      { onSettled: () => setPendingFolderId(null) },
    );
  };

  if (!folders?.length) {
    return null;
  }

  return (
    <>
      <div className="grid w-full grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {folders.map((folder) => {
          const isBookmarked =
            showAsBookmarked || bookmarkedFolderIds?.has(folder._id) === true;
          const isMenuOpen = openMenuFolderId === folder._id;
          const linkedLabel = getLinkedProductBadgeText(folder);

          return (
            <div
              key={folder._id}
              data-menu-open={isMenuOpen || undefined}
              className={cn(
                "group relative flex min-w-0 flex-col items-center rounded-xl transition-colors duration-150 hover:bg-muted dark:hover:bg-surface-2",
                isMenuOpen && "bg-muted dark:bg-surface-2",
              )}
            >
              <div
                className={cn(
                  "absolute top-2 right-2 z-10 flex items-center opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100",
                  isMenuOpen && "opacity-100",
                )}
              >
                <FolderContextMenu
                  folder={folder}
                  isBookmarked={isBookmarked}
                  isTogglingBookmark={pendingFolderId === folder._id}
                  canEdit={canEdit}
                  onToggleBookmark={() => handleToggleBookmark(folder._id)}
                  onEdit={() => setFolderToEdit(folder)}
                  onDelete={() => setFolderToDelete(folder)}
                  onOpenChange={(nextOpen) =>
                    setOpenMenuFolderId(nextOpen ? folder._id : null)
                  }
                />
              </div>

              <Link
                href={`/source-files/view/${folder._id}`}
                className="flex w-full flex-col items-center rounded-xl px-2.5 pt-4 pb-3.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <SourceFolderGlyph width={72} height={60} bookmarked={isBookmarked} />

                <div className="flex w-full flex-col items-center gap-0.5 pt-2.5">
                  <p
                    className="w-full truncate text-body-s leading-[18px] font-medium text-foreground"
                    title={folder.name}
                  >
                    {folder.name}
                  </p>
                  {formatFolderCounts(folder) ? (
                    <p className="w-full truncate text-[11.5px] leading-[15px] text-muted-foreground tabular-nums">
                      {formatFolderCounts(folder)}
                    </p>
                  ) : null}
                  {linkedLabel ? (
                    <div className="flex max-w-full items-center gap-1 pt-0.5 text-muted-foreground/80">
                      <Icon
                        icon={Link01Icon}
                        size={10}
                        strokeWidth={2}
                        className="shrink-0"
                      />
                      <span className="truncate text-caption leading-3.5 tabular-nums">
                        {linkedLabel}
                      </span>
                    </div>
                  ) : null}
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      {folderToEdit ? (
        <DialogEditSourceFilesFolder
          currentFolder={folderToEdit}
          folderId={parentFolderId ?? folderToEdit._id}
          linkedProductName={folderToEdit.linked_product?.product_name}
          open={!!folderToEdit}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setFolderToEdit(null);
          }}
        />
      ) : null}

      {folderToDelete ? (
        <DialogDeleteSourceFilesFolder
          id={folderToDelete._id}
          folderName={folderToDelete.name}
          redirectTo={null}
          open={!!folderToDelete}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setFolderToDelete(null);
          }}
        />
      ) : null}
    </>
  );
}

export function SourceFilesSubfolderCards({
  folders,
  deletionBlocked,
  parentFolderId,
  bookmarkedFolderIds,
}: {
  folders: SourceFilesFolder[];
  parentFolderId: string;
  deletionBlocked?: boolean;
  bookmarkedFolderIds?: Set<string>;
}) {
  const { mutate: toggleBookmark } = useToggleBookmarkSourceFilesFolder();
  const { canEdit } = useWorkspaceAccess();
  const auth = useAuth();
  const userId = auth?.user?.profile?.userId as string | undefined;
  const [pendingFolderId, setPendingFolderId] = useState<string | null>(null);
  const [openMenuFolderId, setOpenMenuFolderId] = useState<string | null>(null);
  const [folderToEdit, setFolderToEdit] = useState<SourceFilesFolder | null>(
    null,
  );
  const [folderToDelete, setFolderToDelete] =
    useState<SourceFilesFolder | null>(null);

  const handleToggleBookmark = (folderId: string) => {
    if (!userId) {
      toast.error("User ID not available. Please log in again.");
      return;
    }
    setPendingFolderId(folderId);
    toggleBookmark(
      { folderId, userId },
      { onSettled: () => setPendingFolderId(null) },
    );
  };

  if (!folders.length) return null;

  return (
    <>
      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {folders.map((folder) => {
          const isBookmarked = bookmarkedFolderIds?.has(folder._id) === true;
          const isMenuOpen = openMenuFolderId === folder._id;
          return (
            <div
              key={folder._id}
              className="group relative flex min-w-0 items-center rounded-lg border border-stroke-primary bg-card shadow-[0_1px_2px_rgb(0_0_0/0.02)] transition-colors duration-150 hover:border-stroke-strong hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-1 dark:hover:bg-surface-2"
            >
              <Link
                href={`/source-files/view/${folder._id}`}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3.5 py-[11px] pr-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <SourceFolderGlyph width={34} height={29} bookmarked={isBookmarked} />
                <div className="flex min-w-0 flex-1 flex-col gap-px">
                  <p
                    className="truncate text-body-s leading-[18px] font-medium text-foreground"
                    title={folder.name}
                  >
                    {folder.name}
                  </p>
                  {formatFolderCounts(folder) ? (
                    <p className="truncate text-[11.5px] leading-[15px] text-muted-foreground tabular-nums">
                      {formatFolderCounts(folder)}
                    </p>
                  ) : null}
                </div>
              </Link>

              <div className="pointer-events-none absolute right-3 flex items-center">
                <Icon
                  icon={ArrowRight01Icon}
                  size={14}
                  strokeWidth={1.8}
                  className={cn(
                    "text-faint-foreground transition-opacity duration-150 group-hover:opacity-0 group-focus-within:opacity-0",
                    isMenuOpen && "opacity-0",
                  )}
                />
              </div>

              <div
                className={cn(
                  "absolute right-2.5 z-10 flex items-center opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100",
                  isMenuOpen && "opacity-100",
                )}
              >
                <FolderContextMenu
                  folder={folder}
                  isBookmarked={isBookmarked}
                  isTogglingBookmark={pendingFolderId === folder._id}
                  canEdit={canEdit}
                  onToggleBookmark={() => handleToggleBookmark(folder._id)}
                  onEdit={() => setFolderToEdit(folder)}
                  deletionBlocked={deletionBlocked}
                  onDelete={() => setFolderToDelete(folder)}
                  onOpenChange={(nextOpen) =>
                    setOpenMenuFolderId(nextOpen ? folder._id : null)
                  }
                />
              </div>
            </div>
          );
        })}
      </div>

      {folderToEdit ? (
        <DialogEditSourceFilesFolder
          currentFolder={folderToEdit}
          folderId={parentFolderId}
          linkedProductName={folderToEdit.linked_product?.product_name}
          open={!!folderToEdit}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setFolderToEdit(null);
          }}
        />
      ) : null}

      {folderToDelete ? (
        <DialogDeleteSourceFilesFolder
          id={folderToDelete._id}
          folderName={folderToDelete.name}
          redirectTo={null}
          open={!!folderToDelete}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setFolderToDelete(null);
          }}
        />
      ) : null}
    </>
  );
}

export default SourceFilesFoldersCard;
