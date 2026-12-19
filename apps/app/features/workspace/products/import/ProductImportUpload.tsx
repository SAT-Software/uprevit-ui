"use client";

import Link from "next/link";
import { Alert02Icon, ArrowRight02Icon, FileSpreadsheetIcon, Upload04Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { cn } from "@uprevit/ui/lib/utils";
import { ErrorState } from "@/components/common/ErrorState";
import { PRIMARY_CTA_CLASS, SECONDARY_ACTION_CLASS, WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { PRODUCT_CARD_HEADER_CLASS, PRODUCT_CARD_TITLE_CLASS } from "@/features/workspace/products/product/ProductTabPrimitives";
import { ProductImportIconFrame } from "./ProductImportIconFrame";
import { useFileUpload } from "@/hooks/general/use-file-upload";
import { MAX_IMPORT_FILE_BYTES, MAX_IMPORT_FILE_MB, MAX_IMPORT_PRODUCTS } from "@/utils/product/product-import-limits";

export const IMPORT_TEMPLATE_URL = "/templates/Uprevit-Import-Template-v1.xlsx";
export const IMPORT_EXAMPLE_URL = "/templates/Uprevit-Import-Example-v1.xlsx";

const STEPS = [
  { title: "Fill in the template", text: "One row per product on Products, All Standards, Languages and Label Components. The Instructions sheet explains every column." },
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
    <div className="flex flex-col gap-4">
      <div
        role="note"
        className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between")}
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <ProductImportIconFrame icon={Alert02Icon} className="text-foreground" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-body-m leading-5 font-medium text-foreground">Create your projects before you upload</p>
            <p className="text-body-s leading-5 text-muted-foreground text-pretty">
              The import doesn&apos;t create projects. Each product needs a project that already exists in this workspace, or you assign one during review.
            </p>
          </div>
        </div>
        <Button asChild variant="outline" className={cn(SECONDARY_ACTION_CLASS, "shrink-0 gap-1.5 self-start sm:self-auto")}>
          <Link href="/projects">
            Open projects
            <Icon icon={ArrowRight02Icon} size={14} strokeWidth={2} className="text-fg-secondary" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col gap-3 p-3")} aria-label="Upload file">
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          data-dragging={isDragging || undefined}
          className={cn(
            "relative flex min-h-80 flex-1 flex-col items-center justify-center gap-4 overflow-hidden rounded-lg border border-dashed border-border p-6 text-center transition-colors duration-150 ease-out hover:border-foreground/25",
            "data-[dragging=true]:border-foreground/40",
          )}
        >
          <div
            aria-hidden
            className="tile-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
          />
          <input {...getInputProps({ disabled: !!busyLabel })} tabIndex={-1} className="sr-only" aria-hidden="true" />
          {busyLabel ? (
            <div role="status" className="relative flex flex-col items-center gap-3">
              <Spinner className="size-6" />
              <p className="text-body-s font-medium text-foreground">{busyLabel}</p>
            </div>
          ) : (
            <>
              <ProductImportIconFrame icon={FileSpreadsheetIcon} />
              <div className="relative flex flex-col items-center gap-1">
                <p className="font-sans text-[15px] leading-5 font-medium text-foreground">Drop your filled template here</p>
                <p className="text-label text-muted-foreground tabular-nums">
                  Excel workbook (.xlsx), up to {MAX_IMPORT_FILE_MB} MB and {MAX_IMPORT_PRODUCTS.toLocaleString("en-US")} products
                </p>
              </div>
              <Button type="button" onClick={openFileDialog} className={cn(PRIMARY_CTA_CLASS, "relative gap-1.5")}>
                <Icon icon={Upload04Icon} size={15} strokeWidth={2} />
                Choose file
              </Button>
            </>
          )}
        </div>

        {message && <ErrorState icon={FileSpreadsheetIcon} title="This file can't be imported" description={message} />}
      </section>

      <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")} aria-labelledby="import-how-it-works">
        <div className={PRODUCT_CARD_HEADER_CLASS}>
          <h2 id="import-how-it-works" className={PRODUCT_CARD_TITLE_CLASS}>
            How the import works
          </h2>
        </div>
        <ol className="flex flex-col gap-4 px-[18px] py-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-stroke-primary bg-muted font-ui text-caption font-medium text-foreground tabular-nums dark:border-edge-2 dark:bg-surface-3">
                {index + 1}
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-body-s leading-5 font-medium text-foreground">{step.title}</p>
                <p className="text-label leading-[17px] text-muted-foreground text-pretty">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      </div>
    </div>
  );
}
