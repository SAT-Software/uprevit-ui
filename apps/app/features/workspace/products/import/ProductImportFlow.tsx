"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight01Icon,
  Download01Icon,
  LockIcon,
  PlusSignIcon,
  FileUploadIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { cn } from "@uprevit/ui/lib/utils";
import {
  HERO_CHIP_CLASS,
  PRIMARY_CTA_CLASS,
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { ProductCardEmptyState, ProductPageHeader } from "@/features/workspace/products/product/ProductTabPrimitives";
import { useCheckProductImport } from "@/hooks/product/useCheckProductImport";
import { IMPORT_BATCH_SIZE, useImportProducts } from "@/hooks/product/useImportProducts";
import { getErrorMessage } from "@/lib/api-error";
import type { ImportCheckResult, ImportCreateResult, ImportedProduct, ImportProjectChoice, ImportWorkbook } from "@/types/product-import";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { pluralize as plural } from "@/utils/pluralize";
import { revalidateProduct } from "@/utils/product/product-import-fields";
import { buildImportRows, importCheckInput, planKey, toImportPayload } from "@/utils/product/product-import-review";
import { ProductImportProgress, ProductImportResult } from "./ProductImportResult";
import { ProductImportReview } from "./ProductImportReview";
import { IMPORT_EXAMPLE_URL, IMPORT_TEMPLATE_URL, ProductImportUpload } from "./ProductImportUpload";

type Loaded = { fileName: string; workbook: ImportWorkbook; check: ImportCheckResult };

export function ProductImportFlow() {
  const { canManageWorkspace, isAdmin } = useWorkspaceAccess();
  const { mutateAsync: checkImport } = useCheckProductImport();
  const { importBatch, refreshLists } = useImportProducts();

  const [busyLabel, setBusyLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [assignments, setAssignments] = useState<Map<number, ImportProjectChoice>>(new Map());
  const [excluded, setExcluded] = useState<Set<number>>(new Set());
  const [excludedColumns, setExcludedColumns] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [results, setResults] = useState<ImportCreateResult[] | null>(null);

  const rows = useMemo(
    () => (loaded ? buildImportRows(loaded.workbook.products, loaded.check, assignments, excluded) : []),
    [loaded, assignments, excluded],
  );

  const stopped = useRef(false);
  useEffect(() => {
    stopped.current = false;
    return () => {
      stopped.current = true;
    };
  }, []);

  useEffect(() => {
    if (!progress) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    const confirmLeave = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!link || link.getAttribute("target") === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (!window.confirm("Products are still being created. Leave this page? The import stops after the current batch.")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", confirmLeave, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", confirmLeave, true);
    };
  }, [progress]);

  const reset = () => {
    setLoaded(null);
    setAssignments(new Map());
    setExcluded(new Set());
    setExcludedColumns(new Set());
    setResults(null);
    setError(null);
  };

  const handleFile = async (file: File) => {
    if (busyLabel) return;
    reset();
    try {
      setBusyLabel("Reading the file…");
      const { parseImportWorkbook } = await import("@/utils/product/product-import-workbook");
      const workbook = parseImportWorkbook(await file.arrayBuffer());
      setBusyLabel("Checking plan numbers and projects in your workspace…");
      const check = await checkImport(importCheckInput(workbook.products));
      setLoaded({ fileName: file.name, workbook, check });
    } catch (caught) {
      setError(getErrorMessage(caught, "The file couldn't be read. Check that it's the Uprevit import template and try again."));
    } finally {
      setBusyLabel(null);
    }
  };

  const updateProduct = async (product: ImportedProduct) => {
    if (!loaded) return;
    const previous = loaded.workbook.products.find((item) => item.row === product.row);
    if (!previous) return;
    const next = revalidateProduct(product, previous);
    const planChanged =
      !!next.product_plan_number && planKey(next.product_plan_number) !== planKey(previous.product_plan_number);
    const existing = planChanged
      ? (await checkImport({ plan_numbers: [next.product_plan_number], projects: [] })).existing_plan_numbers
      : [];
    setLoaded((current) =>
      current && {
        ...current,
        check: planChanged
          ? {
              ...current.check,
              existing_plan_numbers: [
                ...current.check.existing_plan_numbers.filter((plan) => planKey(plan) !== planKey(next.product_plan_number)),
                ...existing,
              ],
            }
          : current.check,
        workbook: {
          ...current.workbook,
          products: current.workbook.products.map((item) => (item.row === next.row ? next : item)),
        },
      },
    );
  };

  const runImport = async (planNumbers?: Set<string>) => {
    const ready = rows.filter(
      (row) => row.status === "ready" && (!planNumbers || planNumbers.has(planKey(row.product.product_plan_number))),
    );
    const previous = (results ?? []).filter((result) => result.status === "created");
    const collected: ImportCreateResult[] = [];
    setResults(null);
    setProgress({ done: 0, total: ready.length });
    for (let index = 0; index < ready.length; index += IMPORT_BATCH_SIZE) {
      if (stopped.current) {
        refreshLists();
        return;
      }
      const batch = ready.slice(index, index + IMPORT_BATCH_SIZE);
      try {
        collected.push(...(await importBatch(batch.map((row) => toImportPayload(row, excludedColumns)))));
      } catch (caught) {
        const message = getErrorMessage(caught, "The products couldn't be created");
        ready.slice(index).forEach((row) => collected.push({ plan_number: row.product.product_plan_number, status: "failed", error: message }));
        break;
      }
      setProgress({ done: Math.min(index + IMPORT_BATCH_SIZE, ready.length), total: ready.length });
    }
    refreshLists();
    setProgress(null);
    setResults([...previous, ...collected]);
  };

  const readyCount = rows.filter((row) => row.status === "ready").length;
  const step = progress || results ? 2 : loaded ? 1 : 0;

  const header = (() => {
    if (!canManageWorkspace) return { description: "Create many Draft products at once from the Uprevit Excel template." };
    if (progress) return { description: "Creating your products as Drafts. Keep this page open." };
    if (results) return { description: "The import finished. Review what was created." };
    if (loaded) {
      return {
        description: "Check each product, assign projects, then create the ready ones as Drafts.",
        actions: (
          <>
            <Button type="button" variant="outline" onClick={reset} className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}>
              <Icon icon={FileUploadIcon} size={15} strokeWidth={2} className="text-fg-secondary" />
              Choose another file
            </Button>
            <Button type="button" onClick={() => runImport()} disabled={!readyCount} className={cn(PRIMARY_CTA_CLASS, "gap-1.5")}>
              <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
              {readyCount ? `Create ${plural(readyCount, "draft product")}` : "Create draft products"}
            </Button>
          </>
        ),
      };
    }
    return {
      description: "Create many Draft products at once from the Uprevit Excel template.",
      actions: (
        <>
          <Button asChild variant="outline" className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}>
            <a href={IMPORT_EXAMPLE_URL} download>
              <Icon icon={Download01Icon} size={15} strokeWidth={1.9} className="text-fg-secondary" />
              Example
            </a>
          </Button>
          <Button asChild variant="invert" className="h-9 gap-1.5 rounded-md px-3.5 text-body-m">
            <a href={IMPORT_TEMPLATE_URL} download>
              <Icon icon={Download01Icon} size={15} strokeWidth={1.9} />
              Template
            </a>
          </Button>
        </>
      ),
    };
  })();

  const body = !canManageWorkspace ? (
    <section className={WORKSPACE_PANEL_CLASS}>
      <ProductCardEmptyState
        icon={LockIcon}
        title={isAdmin ? "Import unavailable" : "Only workspace admins can import products"}
        description={isAdmin ? "Imports require an active workspace." : "Ask a workspace admin to import the file, or to create the products for you."}
      />
    </section>
  ) : progress ? (
    <ProductImportProgress done={progress.done} total={progress.total} />
  ) : results ? (
    <ProductImportResult
      results={results}
      onRetry={() => runImport(new Set(results.filter((result) => result.status === "failed").map((result) => planKey(result.plan_number))))}
      onImportAnother={reset}
    />
  ) : !loaded ? (
    <ProductImportUpload busyLabel={busyLabel} error={error} onFile={handleFile} />
  ) : (
    <ProductImportReview
      fileName={loaded.fileName}
      rows={rows}
      notices={loaded.workbook.notices}
      customFieldColumns={loaded.workbook.customFieldColumns}
      excludedColumns={excludedColumns}
      onToggleColumn={(column) =>
        setExcludedColumns((current) => {
          const next = new Set(current);
          if (next.has(column)) next.delete(column);
          else next.add(column);
          return next;
        })
      }
      onAssign={(rowNumbers, project) =>
        setAssignments((current) => {
          const next = new Map(current);
          rowNumbers.forEach((rowNumber) => next.set(rowNumber, project));
          return next;
        })
      }
      onExclude={(rowNumbers, value) =>
        setExcluded((current) => {
          const next = new Set(current);
          rowNumbers.forEach((rowNumber) => (value ? next.add(rowNumber) : next.delete(rowNumber)));
          return next;
        })
      }
      onUpdateProduct={updateProduct}
    />
  );

  return (
    <div className="flex min-w-0 flex-col">
      <ProductPageHeader title="Import products" description={header.description} actions={header.actions}>
        {canManageWorkspace && <ProductImportSteps current={step} />}
      </ProductPageHeader>
      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">{body}</div>
    </div>
  );
}

const STEPS = ["Upload file", "Review products", "Create drafts"];

function ProductImportSteps({ current }: { current: number }) {
  return (
    <ol className="relative mt-4 flex flex-wrap items-center gap-1.5" aria-label="Import steps">
      {STEPS.map((label, index) => {
        const isDone = index < current;
        const isCurrent = index === current;
        return (
          <li key={label} className="flex items-center gap-1.5" aria-current={isCurrent ? "step" : undefined}>
            {index > 0 && (
              <Icon icon={ArrowRight01Icon} size={12} strokeWidth={2} className="text-faint-foreground" aria-hidden />
            )}
            <span
              className={cn(
                HERO_CHIP_CLASS,
                "gap-2 pl-1.5",
                !isCurrent && "border-transparent bg-transparent text-muted-foreground shadow-none",
              )}
            >
              <span
                className={cn(
                  "flex size-[18px] shrink-0 items-center justify-center rounded-[4px] font-ui text-[10.5px] leading-none font-medium tabular-nums",
                  (isCurrent || isDone) && "bg-invert text-invert-foreground",
                  !isCurrent && !isDone && "border border-stroke-primary bg-muted text-muted-foreground dark:border-edge-2 dark:bg-surface-3",
                )}
              >
                {isDone ? <Icon icon={Tick02Icon} size={11} strokeWidth={2.5} /> : index + 1}
              </span>
              <span className={cn(isCurrent && "font-medium")}>{label}</span>
              {isDone && <span className="sr-only">(done)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
