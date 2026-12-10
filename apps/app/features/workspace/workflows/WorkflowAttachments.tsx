"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  Attachment01Icon,
  Cancel01Icon,
  Image01Icon,
  ImageAdd01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import {
  WORKFLOW_ATTACHMENT_ACCEPT,
  WORKFLOW_ATTACHMENT_LIMIT,
  type useWorkflowAttachmentUploads,
} from "@/hooks/workflow/useWorkflowAttachmentUploads";
import type { WorkflowDiscussionAttachment } from "@/types/workflow";

type AttachmentUploads = ReturnType<typeof useWorkflowAttachmentUploads>;

function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function WorkflowAttachButton({
  uploads,
  disabled,
  label,
  className,
}: {
  uploads: AttachmentUploads;
  disabled?: boolean;
  label?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">
          {label ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled || uploads.isFull}
              onClick={() => inputRef.current?.click()}
              className={cn(
                "h-[30px] gap-1.5 rounded-md border-border bg-card px-2.5 text-[12.5px] font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.03)] hover:bg-surface-hover dark:border-edge-3 dark:bg-surface-2 dark:hover:bg-surface-4",
                className,
              )}
            >
              <Icon
                icon={Attachment01Icon}
                size={14}
                strokeWidth={1.7}
                className="text-icon"
              />
              {label}
            </Button>
          ) : (
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label="Attach images"
              disabled={disabled || uploads.isFull}
              onClick={() => inputRef.current?.click()}
              className={cn(
                "text-icon hover:bg-surface-hover hover:text-foreground",
                className,
              )}
            >
              <Icon icon={ImageAdd01Icon} size={16} />
            </Button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept={WORKFLOW_ATTACHMENT_ACCEPT}
            multiple
            hidden
            onChange={(event) => {
              void uploads.addFiles(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
          />
        </span>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        {uploads.isFull
          ? `Up to ${WORKFLOW_ATTACHMENT_LIMIT} images`
          : "Attach screenshots or images, or paste them into the text box"}
      </TooltipContent>
    </Tooltip>
  );
}

export function WorkflowAttachmentUploadList({
  uploads,
  disabled,
}: {
  uploads: AttachmentUploads;
  disabled?: boolean;
}) {
  if (uploads.attachments.length === 0 && uploads.uploading === 0) return null;

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Attached images">
      {uploads.attachments.map((attachment) => (
        <li
          key={attachment.key}
          className="relative size-16 overflow-hidden rounded-md border border-border bg-muted"
        >
          <Image
            src={attachment.previewUrl}
            alt={attachment.name}
            fill
            unoptimized
            className="object-cover"
          />
          <Button
            type="button"
            size="icon-2xs"
            variant="secondary"
            aria-label={`Remove ${attachment.name}`}
            disabled={disabled}
            className="absolute top-0.5 right-0.5 rounded-full"
            onClick={() => uploads.remove(attachment.key)}
          >
            <Icon icon={Cancel01Icon} size={12} />
          </Button>
        </li>
      ))}
      {Array.from({ length: uploads.uploading }, (_, index) => (
        <li
          key={`uploading-${index}`}
          className="flex size-16 items-center justify-center rounded-md border border-dashed border-border bg-muted"
          aria-label="Uploading image"
        >
          <Spinner className="size-4" />
        </li>
      ))}
    </ul>
  );
}

export function WorkflowAttachmentGallery({
  attachments,
}: {
  attachments?: WorkflowDiscussionAttachment[];
}) {
  if (!attachments?.length) return null;

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Images">
      {attachments.map((attachment) => {
        const sizeLabel = formatFileSize(attachment.sizeBytes);
        return (
          <li key={attachment.key} className="max-w-full min-w-0">
            {attachment.url ? (
              <HoverCard openDelay={200} closeDelay={100}>
                <HoverCardTrigger asChild>
                  <a
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Open ${attachment.fileName}`}
                    className="inline-flex h-[26px] max-w-full items-center gap-1.5 rounded-[7px] border border-separator bg-subtle px-2.5 text-label leading-4 text-muted-foreground transition-colors duration-150 ease-out hover:border-stroke-strong hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Icon
                      icon={Image01Icon}
                      size={13}
                      strokeWidth={1.6}
                      className="shrink-0 text-icon"
                    />
                    <span className="max-w-[220px] truncate">
                      {attachment.fileName}
                    </span>
                    {sizeLabel ? (
                      <span className="shrink-0 text-faint-foreground tabular-nums">
                        · {sizeLabel}
                      </span>
                    ) : null}
                  </a>
                </HoverCardTrigger>
                <HoverCardContent
                  align="start"
                  sideOffset={6}
                  className="w-64 overflow-hidden p-1.5"
                >
                  <a
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative block h-40 w-full overflow-hidden rounded-lg border border-separator bg-muted"
                  >
                    <Image
                      src={attachment.url}
                      alt={attachment.fileName}
                      fill
                      unoptimized
                      sizes="256px"
                      className="object-cover"
                    />
                  </a>
                </HoverCardContent>
              </HoverCard>
            ) : (
              <div className="inline-flex h-[26px] items-center gap-1.5 rounded-[7px] border border-dashed border-border bg-subtle px-2.5 text-label text-muted-foreground">
                <Icon icon={Image01Icon} size={13} className="shrink-0 text-icon" />
                <span>Image unavailable</span>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
