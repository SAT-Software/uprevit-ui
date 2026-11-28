"use client";

import { Download04Icon, Upload04Icon, Xls02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { cn } from "@uprevit/ui/lib/utils";
import { ErrorState } from "@/components/common/ErrorState";
import { useFileUpload } from "@/hooks/general/use-file-upload";
import { MAX_IMPORT_FILE_BYTES, MAX_IMPORT_FILE_MB, MAX_IMPORT_PRODUCTS } from "@/utils/product/product-import-workbook";

export const IMPORT_TEMPLATE_URL = "/templates/Uprevit-Import-Template-v1.xlsx";
export const IMPORT_EXAMPLE_URL = "/templates/Uprevit-Import-Example-v1.xlsx";

const STEPS = [
  { title: "Fill in the template", text: "One row per product on Products, All Standards, Languages and Label Components." },
  { title: "Upload and review", text: "Check every product, fix problems in the file and assign projects." },
  { title: "Create drafts", text: "Ready products become Draft products. Nothing is approved or released." },
];

interface ProductImportUploadProps {
  busyLabel: string | null;
  error: string | null;
  onFile: (file: File) => void;
}

export function ProductImportUpload({ busyLabel, error, onFile }: ProductImportUploadProps) {
  const [{ isDragging, errors }, { handleDragEnter, handleDragLeave, handleDragOver, handleDrop, openFileDialog, getInputProps }] =
    useFileUpload({
      accept: ".xlsx,.xlsm,.xls",
      maxSize: MAX_IMPORT_FILE_BYTES,
      onFilesAdded: (files) => {
        const file = files[0]?.file;
        if (file instanceof File) onFile(file);
      },
    });
  const message = error ?? errors[0] ?? null;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-5 md:py-10">
      <div className="space-y-1.5">
        <h2 className="font-sans text-h4 leading-7 font-medium tracking-[-0.02em] text-foreground text-balance">
          Import products from the Uprevit template
        </h2>
        <p className="text-body-m text-muted-foreground text-pretty">
          Create many Draft products at once. Create your projects in Uprevit first; the import doesn&apos;t create them.
        </p>
      </div>

      <ol className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex gap-3 rounded-xl bg-card p-3.5 shadow-[0_0_0_1px_var(--stroke-primary),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_var(--edge-2),0_1px_2px_rgb(0_0_0/0.4)]"
          >
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-stroke-primary bg-muted text-caption font-medium tabular-nums text-foreground dark:border-edge-2 dark:bg-surface-3">
              {index + 1}
            </span>
            <div className="space-y-0.5">
              <p className="text-body-s font-medium text-foreground">{step.title}</p>
              <p className="text-label text-muted-foreground text-pretty">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        data-dragging={isDragging || undefined}
        className={cn(
          "flex min-h-56 flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-card p-6 text-center transition-colors duration-150 ease-out hover:border-foreground/25",
          "data-[dragging=true]:border-primary data-[dragging=true]:bg-primary/5",
        )}
      >
        <input {...getInputProps({ disabled: !!busyLabel })} tabIndex={-1} className="sr-only" aria-hidden="true" />
        {busyLabel ? (
          <div role="status" className="flex flex-col items-center gap-3">
            <Spinner className="size-6" />
            <p className="text-body-s font-medium text-foreground">{busyLabel}</p>
          </div>
        ) : (
          <>
            <div className="flex size-10 items-center justify-center rounded-lg border border-stroke-primary bg-muted text-icon dark:border-edge-2 dark:bg-surface-2">
              <Icon icon={Xls02Icon} size={20} />
            </div>
            <div className="space-y-1">
              <p className="text-body-m font-medium text-foreground">Drop your filled template here</p>
              <p className="text-label text-muted-foreground">Excel workbook (.xlsx), up to {MAX_IMPORT_FILE_MB} MB and {MAX_IMPORT_PRODUCTS.toLocaleString("en-US")} products</p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={openFileDialog}
              className="h-[34px] rounded-md px-3.5 transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.97]"
            >
              <Icon icon={Upload04Icon} size={15} />
              Choose file
            </Button>
          </>
        )}
      </div>

      {message && (
        <ErrorState
          icon={Xls02Icon}
          title="This file can't be imported"
          description={message}
        />
      )}

      <div className="flex flex-col gap-3 rounded-xl bg-card p-4 shadow-[0_0_0_1px_var(--stroke-primary),0_1px_2px_rgb(0_0_0/0.04)] sm:flex-row sm:items-center sm:justify-between dark:shadow-[0_0_0_1px_var(--edge-2),0_1px_2px_rgb(0_0_0/0.4)]">
        <div className="space-y-0.5">
          <p className="text-body-s font-medium text-foreground">Don&apos;t have the template yet?</p>
          <p className="text-label text-muted-foreground text-pretty">
            The template explains every column on its Instructions sheet. The example has five filled-in products.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button asChild variant="outline" size="sm" className="h-8 rounded-md bg-card transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.97]">
            <a href={IMPORT_EXAMPLE_URL} download>
              <Icon icon={Download04Icon} size={14} />
              Example
            </a>
          </Button>
          <Button asChild variant="outline" size="sm" className="h-8 rounded-md bg-card transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.97]">
            <a href={IMPORT_TEMPLATE_URL} download>
              <Icon icon={Download04Icon} size={14} />
              Template
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
