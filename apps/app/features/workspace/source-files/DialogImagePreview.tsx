"use client";

import { useState } from "react";
import { Cancel01Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import Image from "next/image";

import { formatSourceFileSize } from "@/features/workspace/source-files/SourceFilesPrimitives";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@uprevit/ui/components/ui/dialog";
import { cn } from "@uprevit/ui/lib/utils";

interface DialogImagePreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageUrl: string;
  fileName: string;
  sizeBytes?: number;
  onDownload?: () => void;
}

export default function DialogImagePreview({
  open,
  onOpenChange,
  imageUrl,
  fileName,
  sizeBytes,
  onDownload,
}: DialogImagePreviewProps) {
  const [loadedDimensions, setLoadedDimensions] = useState<{
    src: string;
    width: number;
    height: number;
  } | null>(null);

  const dimensions =
    loadedDimensions && loadedDimensions.src === imageUrl
      ? loadedDimensions
      : null;

  const metaParts: string[] = [];
  if (typeof sizeBytes === "number" && sizeBytes > 0) {
    metaParts.push(formatSourceFileSize(sizeBytes, 1));
  }
  if (dimensions) {
    metaParts.push(`${dimensions.width} × ${dimensions.height} px`);
  }
  const metaText = metaParts.join(" · ");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex h-[min(86vh,760px)] max-h-[90vh] w-[min(92vw,960px)] max-w-[92vw] flex-col gap-0 overflow-hidden rounded-[14px] border border-border bg-card p-0 shadow-xl sm:max-w-[min(92vw,960px)]",
        )}
      >
        <VisuallyHidden>
          <DialogTitle>Image Preview: {fileName}</DialogTitle>
        </VisuallyHidden>

        <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-subtle px-4 dark:bg-surface-1">
          <div className="flex min-w-0 items-center gap-2">
            <p className="truncate text-body-s leading-[18px] font-medium text-foreground">
              {fileName}
            </p>
            {metaText ? (
              <span className="shrink-0 text-[11.5px] leading-3.5 text-muted-foreground tabular-nums">
                {metaText}
              </span>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {onDownload ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 gap-1.5 rounded-sm border-border bg-card px-2.5 text-label font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover"
                onClick={onDownload}
                aria-label="Download image"
              >
                <Icon
                  icon={Download01Icon}
                  size={13}
                  strokeWidth={1.8}
                  className="text-fg-secondary"
                />
                Download
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              className="size-7 rounded-sm border-border bg-card text-icon hover:bg-surface-hover hover:text-foreground"
              onClick={() => onOpenChange(false)}
              aria-label="Close preview"
            >
              <Icon icon={Cancel01Icon} size={14} strokeWidth={1.8} />
            </Button>
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-file-frame p-6 sm:p-7">
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-card p-4 shadow-[0_4px_16px_rgb(0_0_0/0.05)] dark:bg-surface-1">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={fileName}
                fill
                className="object-contain p-3"
                sizes="90vw"
                priority
                onLoad={(event) => {
                  const img = event.currentTarget;
                  if (img.naturalWidth && img.naturalHeight) {
                    setLoadedDimensions({
                      src: imageUrl,
                      width: img.naturalWidth,
                      height: img.naturalHeight,
                    });
                  }
                }}
              />
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
