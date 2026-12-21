"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Delete02Icon,
  Download01Icon,
  EyeIcon,
  MoreHorizontalIcon,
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
import type { SourceFilesFolder } from "@/types/source-files";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  formatSourceFileMeta,
  formatSourceFileSize,
  getSourceFileExtension,
  getSourceFileSizeBytes,
  getSourceFileTimestamp,
  isImageSourceFile,
  SourceFileTypeIcon,
} from "@/features/workspace/source-files/SourceFilesPrimitives";
import { formatMonthDay } from "@/features/workspace/common/WorkspaceListPrimitives";

interface SourceFilesItemsGridProps {
  files: SourceFilesFolder[];
  viewMode?: "grid" | "list";
  className?: string;
  onPreviewImage: (url: string, name: string, sizeBytes?: number) => void;
  onDelete?: (fileId: string) => void;
  onDownload?: (url: string, fileName: string) => void;
}

function FileContextMenu({
  file,
  isImage,
  onPreviewImage,
  onDownload,
  onDelete,
  onOpenChange,
}: {
  file: SourceFilesFolder;
  isImage: boolean;
  onPreviewImage: (url: string, name: string, sizeBytes?: number) => void;
  onDownload?: (url: string, fileName: string) => void;
  onDelete?: (fileId: string) => void;
  onOpenChange?: (open: boolean) => void;
}) {
  if (!onDownload && !onDelete && !(isImage && file.url)) return null;
  return (
    <DropdownMenu onOpenChange={onOpenChange}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              aria-label={`File actions for ${file.name}`}
              onClick={(event) => event.stopPropagation()}
              className="size-6 rounded-sm border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-3"
            >
              <Icon icon={MoreHorizontalIcon} size={13} strokeWidth={2} />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>File actions</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        align="end"
        className="w-[176px] rounded-lg border border-border bg-popover p-[5px] shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <DropdownMenuLabel className="px-2 py-1 text-[10px] leading-3 font-semibold tracking-[0.05em] text-faint-foreground uppercase">
          File
        </DropdownMenuLabel>
        {isImage && file.url ? (
          <DropdownMenuItem
            className="h-[30px] gap-2 rounded-sm px-2 text-[12.5px] text-foreground"
            onSelect={() =>
              onPreviewImage(file.url!, file.name, getSourceFileSizeBytes(file))
            }
          >
            <Icon
              icon={EyeIcon}
              size={13}
              strokeWidth={1.8}
              className="text-fg-secondary"
            />
            Preview image
          </DropdownMenuItem>
        ) : null}
        {onDownload ? (
          <DropdownMenuItem
            disabled={!file.url}
            className="h-[30px] gap-2 rounded-sm px-2 text-[12.5px] text-foreground"
            onSelect={() => {
              if (file.url) onDownload(file.url, file.name);
            }}
          >
            <Icon
              icon={Download01Icon}
              size={13}
              strokeWidth={1.8}
              className="text-fg-secondary"
            />
            Download
          </DropdownMenuItem>
        ) : null}
        {onDelete ? (
          <>
            <DropdownMenuSeparator className="my-1 bg-separator" />
            <DropdownMenuItem
              variant="destructive"
              className="h-[30px] gap-2 rounded-sm px-2 text-[12.5px] text-destructive focus:text-destructive"
              onSelect={() => onDelete(file._id)}
            >
              <Icon icon={Delete02Icon} size={13} strokeWidth={1.8} />
              Delete file
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SourceFilesItemsGrid({
  files,
  viewMode = "grid",
  className,
  onPreviewImage,
  onDelete,
  onDownload,
}: SourceFilesItemsGridProps) {
  const [openMenuFileId, setOpenMenuFileId] = useState<string | null>(null);

  if (!files.length) {
    return null;
  }

  if (viewMode === "list") {
    return (
      <div className={cn(WORKSPACE_PANEL_CLASS, "w-full", className)}>
        <div className="w-full overflow-x-auto">
          <Table className="w-full table-fixed">
            <TableHeader className="border-b border-separator bg-muted/60">
              <TableRow className="border-b-0 hover:bg-transparent">
                <TableHead className="h-9 px-4 text-label font-medium text-muted-foreground">
                  Name
                </TableHead>
                <TableHead className="h-9 w-[100px] px-3 text-label font-medium text-muted-foreground">
                  Type
                </TableHead>
                <TableHead className="h-9 w-[110px] px-3 text-label font-medium text-muted-foreground">
                  Size
                </TableHead>
                <TableHead className="h-9 w-[120px] px-3 text-label font-medium text-muted-foreground">
                  Updated
                </TableHead>
                <TableHead className="h-9 w-[92px] px-4 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {files.map((file) => {
                const isImage = Boolean(
                  isImageSourceFile(file.name, file.url) && file.url,
                );
                const ext = getSourceFileExtension(file.name, file.url);
                const sizeBytes = getSourceFileSizeBytes(file);
                const timestamp = getSourceFileTimestamp(file);

                return (
                  <TableRow
                    key={file._id}
                    className={cn(
                      "h-14 border-b border-separator last:border-b-0 transition-colors hover:bg-surface-hover",
                      isImage && "cursor-pointer",
                    )}
                    onClick={() => {
                      if (isImage && file.url) {
                        onPreviewImage(file.url, file.name, sizeBytes);
                      }
                    }}
                  >
                    <TableCell className="px-4 py-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <SourceFileTypeIcon
                          fileName={file.name}
                          fileUrl={file.url}
                          size="md"
                        />
                        <span
                          className="truncate text-body-s leading-[18px] font-medium text-foreground"
                          title={file.name}
                        >
                          {file.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-2">
                      <span className="inline-flex rounded-tile border border-stroke-primary bg-muted px-1.5 py-0.5 text-caption font-medium text-muted-foreground uppercase">
                        {ext || "file"}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-2 text-body-s text-muted-foreground tabular-nums">
                      {sizeBytes !== undefined
                        ? formatSourceFileSize(sizeBytes, 1)
                        : "—"}
                    </TableCell>
                    <TableCell className="px-3 py-2 text-body-s text-muted-foreground tabular-nums">
                      {timestamp ? formatMonthDay(timestamp) : "—"}
                    </TableCell>
                    <TableCell
                      className="px-4 py-2"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1">
                        {file.url && onDownload ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon-xs"
                                aria-label={`Download ${file.name}`}
                                onClick={() => onDownload(file.url!, file.name)}
                                className="size-6 rounded-sm border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-3"
                              >
                                <Icon
                                  icon={Download01Icon}
                                  size={12}
                                  strokeWidth={1.8}
                                />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Download file</TooltipContent>
                          </Tooltip>
                        ) : null}
                        <FileContextMenu
                          file={file}
                          isImage={isImage}
                          onPreviewImage={onPreviewImage}
                          onDownload={onDownload}
                          onDelete={onDelete}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5",
        className,
      )}
    >
      {files.map((file) => {
        const isImage = Boolean(
          isImageSourceFile(file.name, file.url) && file.url,
        );
        const isMenuOpen = openMenuFileId === file._id;
        const sizeBytes = getSourceFileSizeBytes(file);
        const metaText = formatSourceFileMeta(file);

        return (
          <div key={file._id} className="group flex min-w-0 flex-col gap-2">
            <div
              className={cn(
                "relative flex h-[124px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-stroke-primary bg-file-frame transition-all duration-150 group-hover:border-stroke-strong group-hover:shadow-[0_2px_6px_rgb(0_0_0/0.04)] dark:border-edge-2 dark:group-hover:border-edge-3",
                isMenuOpen &&
                  "border-stroke-strong shadow-[0_2px_6px_rgb(0_0_0/0.04)]",
              )}
            >
              {isImage ? (
                <button
                  type="button"
                  onClick={() =>
                    onPreviewImage(file.url!, file.name, sizeBytes)
                  }
                  aria-label={`Preview ${file.name}`}
                  className="relative flex h-full w-full cursor-pointer items-center justify-center p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-sm border border-stroke-primary bg-card shadow-[0_2px_6px_rgb(0_0_0/0.04)]">
                    <Image
                      src={file.url!}
                      alt={file.name}
                      fill
                      sizes="(max-width: 640px) 45vw, 220px"
                      className="object-contain p-1"
                    />
                  </div>
                </button>
              ) : (
                <SourceFileTypeIcon
                  fileName={file.name}
                  fileUrl={file.url}
                  size="lg"
                />
              )}

              {isImage ? (
                <div className="pointer-events-none absolute bottom-2 left-2">
                  <SourceFileTypeIcon
                    fileName={file.name}
                    fileUrl={file.url}
                    size="sm"
                  />
                </div>
              ) : null}

              <div
                className={cn(
                  "absolute top-2 right-2 z-10 flex items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100",
                  isMenuOpen && "opacity-100",
                )}
              >
                {file.url && onDownload ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-xs"
                        aria-label={`Download ${file.name}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          onDownload(file.url!, file.name);
                        }}
                        className="size-6 rounded-sm border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-3"
                      >
                        <Icon
                          icon={Download01Icon}
                          size={12}
                          strokeWidth={1.8}
                        />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Download file</TooltipContent>
                  </Tooltip>
                ) : null}

                <FileContextMenu
                  file={file}
                  isImage={isImage}
                  onPreviewImage={onPreviewImage}
                  onDownload={onDownload}
                  onDelete={onDelete}
                  onOpenChange={(nextOpen) =>
                    setOpenMenuFileId(nextOpen ? file._id : null)
                  }
                />
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-0.5 px-0.5">
              <p
                className="truncate text-body-s leading-[18px] font-medium text-foreground"
                title={file.name}
              >
                {file.name}
              </p>
              {metaText ? (
                <p className="truncate text-[11.5px] leading-[15px] text-muted-foreground tabular-nums">
                  {metaText}
                </p>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
