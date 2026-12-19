"use client";

import {
  Alert01Icon,
  Cancel01Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { useFileUpload } from "@/hooks/general/use-file-upload";
import {
  formatSourceFileSize,
  SourceFileTypeIcon,
} from "@/features/workspace/source-files/SourceFilesPrimitives";
import { useMemo } from "react";

type UploadSourceFilesProps = {
  onSelectionChange?: (files: File[]) => void;
  accept?: string;
  maxFiles?: number;
  maxSize?: number;
};

export default function UploadSourceFiles({
  onSelectionChange,
  accept,
  maxFiles: maxFilesProp,
  maxSize: maxSizeProp,
}: UploadSourceFilesProps) {
  const maxFiles = useMemo(() => maxFilesProp ?? 50, [maxFilesProp]);
  const maxSize = useMemo(() => maxSizeProp ?? 4 * 1024 * 1024, [maxSizeProp]);

  const [
    { files, isDragging, errors },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      removeFile,
      clearFiles,
      getInputProps,
    },
  ] = useFileUpload({
    multiple: maxFiles > 1,
    maxFiles,
    maxSize,
    accept: accept ?? "*",
    onFilesChange: (list) => {
      const onlyFiles = list
        .map((f) => f.file)
        .filter((f): f is File => f instanceof File);
      onSelectionChange?.(onlyFiles);
    },
  });

  return (
    <div className="flex flex-col gap-3.5">
      <div
        role="button"
        tabIndex={0}
        onClick={openFileDialog}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openFileDialog();
          }
        }}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        data-dragging={isDragging || undefined}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-stroke-strong bg-subtle px-4 py-6 text-center transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[dragging=true]:border-primary data-[dragging=true]:bg-primary-soft/50 dark:border-edge-3 dark:bg-surface-2 dark:hover:bg-surface-3"
      >
        <input
          {...getInputProps()}
          className="sr-only"
          aria-label="Upload files"
        />

        <div
          className="flex size-[38px] shrink-0 items-center justify-center rounded-full border border-border bg-card text-fg-secondary dark:border-edge-2 dark:bg-surface-3"
          aria-hidden="true"
        >
          <Icon icon={Upload01Icon} size={16} strokeWidth={1.8} />
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <p className="text-body-s leading-[18px] font-medium text-foreground">
            Drag &amp; drop files here, or click to browse
          </p>
          <p className="text-[11.5px] leading-4 text-muted-foreground">
            PNG, JPG, PDF, DOCX, XLSX, PPTX, PSD, AI · Max {maxFiles} files · Up
            to {formatSourceFileSize(maxSize, 0)}
          </p>
        </div>
      </div>

      {errors.length > 0 ? (
        <div
          className="flex items-center gap-1.5 text-label text-destructive"
          role="alert"
        >
          <Icon icon={Alert01Icon} size={13} strokeWidth={2} className="shrink-0" />
          <span>{errors[0]}</span>
        </div>
      ) : null}

      {files.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-label leading-4 font-medium text-muted-foreground tabular-nums">
              Selected files ({files.length})
            </span>
            <button
              type="button"
              onClick={clearFiles}
              className="cursor-pointer text-label leading-4 text-muted-foreground transition-colors hover:text-foreground"
            >
              Clear all
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {files.map((item) => {
              const fileName = item.file.name;
              const fileSize = item.file.size;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-2.5 py-2 dark:border-edge-2 dark:bg-surface-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <SourceFileTypeIcon fileName={fileName} size="md" />
                    <div className="flex min-w-0 flex-col gap-px">
                      <p className="truncate text-[12.5px] leading-4 font-medium text-foreground">
                        {fileName}
                      </p>
                      <p className="text-caption leading-3.5 text-muted-foreground tabular-nums">
                        {formatSourceFileSize(fileSize, 1)}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    className="size-7 shrink-0 rounded-sm text-icon hover:bg-surface-hover hover:text-foreground"
                    onClick={() => removeFile(item.id)}
                    aria-label={`Remove ${fileName}`}
                  >
                    <Icon icon={Cancel01Icon} size={14} strokeWidth={1.8} />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
