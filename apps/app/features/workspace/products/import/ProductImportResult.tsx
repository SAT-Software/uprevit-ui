"use client";

import Link from "next/link";
import { AlertCircleIcon, ArrowRight02Icon, CheckmarkCircle02Icon, RefreshIcon, Upload04Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Progress } from "@uprevit/ui/components/ui/progress";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { cn } from "@uprevit/ui/lib/utils";
import {
  PRIMARY_CTA_CLASS,
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { PRODUCT_CARD_HEADER_CLASS, PRODUCT_CARD_TITLE_CLASS, PRODUCT_TAB_COUNT_CLASS } from "@/features/workspace/products/product/ProductTabPrimitives";
import { ProductImportIconFrame } from "./ProductImportIconFrame";
import type { ImportCreateResult } from "@/types/product-import";
import { pluralize as plural } from "@/utils/pluralize";

export function ProductImportProgress({ done, total }: { done: number; total: number }) {
  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex min-h-80 flex-col items-center justify-center gap-4 px-6 py-10 text-center")} role="status">
      <span className="flex shrink-0 rounded-xl border border-separator bg-file-frame p-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <span className="flex size-9 items-center justify-center rounded-[9px] bg-card text-muted-foreground shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] dark:bg-surface-2">
          <Spinner className="size-[18px]" />
        </span>
      </span>
      <div className="flex flex-col items-center gap-1">
        <p className="font-sans text-[15px] leading-5 font-medium text-foreground tabular-nums">
          Creating draft products… {done} of {total}
        </p>
        <p className="text-label text-muted-foreground text-pretty">Keep this page open until the import finishes.</p>
      </div>
      <Progress value={total ? (done / total) * 100 : 0} aria-label="Import progress" className="h-1.5 max-w-sm bg-muted [&>div]:bg-invert" />
    </section>
  );
}

interface ProductImportResultProps {
  results: ImportCreateResult[];
  onRetry: () => void;
  onImportAnother: () => void;
}

export function ProductImportResult({ results, onRetry, onImportAnother }: ProductImportResultProps) {
  const created = results.filter((result) => result.status === "created").length;
  const failed = results.filter((result) => result.status === "failed");
  const nothingCreated = failed.length > 0 && !created;

  return (
    <div className="flex flex-col gap-4">
      <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col items-center gap-4 px-6 py-10 text-center")}>
        <ProductImportIconFrame
          icon={nothingCreated ? AlertCircleIcon : CheckmarkCircle02Icon}
          className={nothingCreated ? "text-destructive" : "text-success-foreground"}
        />
        <div className="flex flex-col items-center gap-1">
          <h2 className="font-sans text-h4 leading-7 font-medium tracking-[-0.02em] text-foreground text-balance tabular-nums">
            {created ? `${plural(created, "draft product")} created` : "No products were created"}
          </h2>
          <p className="max-w-md text-body-s text-muted-foreground text-pretty">
            {failed.length
              ? `${plural(failed.length, "product")} couldn't be created. They're listed below.`
              : "Every ready product was created as a Draft."}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onImportAnother}
            className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}
          >
            <Icon icon={Upload04Icon} size={15} strokeWidth={2} className="text-fg-secondary" />
            Import another file
          </Button>
          {failed.length > 0 && (
            <Button
              type="button"
              variant={created ? "outline" : "default"}
              onClick={onRetry}
              className={cn(created ? SECONDARY_ACTION_CLASS : PRIMARY_CTA_CLASS, "gap-1.5")}
            >
              <Icon icon={RefreshIcon} size={15} strokeWidth={2} className={created ? "text-fg-secondary" : undefined} />
              Try again for {plural(failed.length, "product")}
            </Button>
          )}
          {created > 0 && (
            <Button asChild className={cn(PRIMARY_CTA_CLASS, "gap-1.5")}>
              <Link href="/products">
                View products
                <Icon icon={ArrowRight02Icon} size={15} strokeWidth={2} />
              </Link>
            </Button>
          )}
        </div>
      </section>

      {failed.length > 0 && (
        <section className={WORKSPACE_PANEL_CLASS} aria-labelledby="import-not-created">
          <div className={PRODUCT_CARD_HEADER_CLASS}>
            <h3 id="import-not-created" className={cn(PRODUCT_CARD_TITLE_CLASS, "flex items-center gap-2")}>
              Not created
              <span className={PRODUCT_TAB_COUNT_CLASS}>{failed.length}</span>
            </h3>
          </div>
          <ul className="max-h-96 divide-y divide-separator overflow-y-auto">
            {failed.map((result, index) => (
              <li key={`${result.plan_number}-${index}`} className="flex flex-col gap-1 px-[18px] py-3 sm:flex-row sm:gap-4">
                <span
                  className="shrink-0 font-ui text-label leading-5 font-medium text-foreground tabular-nums sm:w-40 sm:truncate"
                  title={result.plan_number}
                >
                  {result.plan_number}
                </span>
                <span className="flex min-w-0 gap-2 text-body-s leading-5 text-muted-foreground text-pretty">
                  <Icon icon={AlertCircleIcon} size={14} strokeWidth={2} className="mt-[3px] shrink-0 text-destructive" />
                  {result.error}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
