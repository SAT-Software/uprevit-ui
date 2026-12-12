"use client";

import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { ExportFormatIcon } from "@/features/workspace/exports/ExportJobsSheet";
import { useExportProductPDF } from "@/hooks/product/useExportProductPDF";
import { toast } from "sonner";

const EXPORT_SECTIONS = [
  "Product Information",
  "Compliance Information",
  "Languages",
  "Label Components",
  "Symbols & Graphics",
  "Product Specifications",
  "Operational Parameters",
  "Label Tags",
];

interface DialogExportProductPDFProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: {
    _id: string;
    product_name?: string;
    product_plan_number?: string;
    version?: number;
    status?: string;
  };
}

export default function DialogExportProductPDF({
  open,
  onOpenChange,
  product,
}: DialogExportProductPDFProps) {
  const { mutate: exportPDF, isPending } = useExportProductPDF();

  async function handleExport(e: React.MouseEvent) {
    e.preventDefault();
    if (!product._id) return;

    exportPDF(
      {
        productId: product._id,
      },
      {
        onSuccess: () => {
          toast.success("PDF export queued. Open Exports to track status.");
          onOpenChange(false);
        },
        onError: (error) => {
          toast.error(
            error instanceof Error ? error.message : "Failed to queue PDF export",
          );
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title="Export Product"
        description="Export product data to a PDF file."
        variant="custom"
        size="md"
        className="sm:max-w-[520px]"
        primaryAction={{
          label: "Export PDF",
          loadingLabel: "Exporting…",
          onClick: handleExport,
          loading: isPending,
          disabled: isPending,
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: isPending,
        }}
      >
        <div className="space-y-3.5 px-5 py-[18px]">
          <div className="flex items-start gap-3">
            <ExportFormatIcon format="pdf" size="lg" />
            <div className="space-y-1">
              <h4 className="text-body-m leading-[18px] font-semibold text-foreground">
                Export to PDF
              </h4>
              <p className="text-[12.5px] leading-[18px] text-muted-foreground">
                Queue an export for{" "}
                <span className="font-medium text-foreground">
                  {product.product_name || "this product"}
                </span>{" "}
                as a PDF file. You can download it once processing finishes.
              </p>
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-stroke-primary bg-subtle px-3.5 py-3 dark:border-edge-2 dark:bg-surface-2">
            <p className="text-[12.5px] leading-4 font-medium text-muted-foreground">
              Export includes:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {EXPORT_SECTIONS.map((section) => (
                <span
                  key={section}
                  className="inline-flex items-center rounded-sm border border-stroke-primary bg-card px-2 py-[3px] text-[11.5px] leading-[14px] text-foreground dark:border-edge-2 dark:bg-surface-3"
                >
                  {section}
                </span>
              ))}
            </div>
          </div>

          {product.version ? (
            <div className="flex items-center gap-2 rounded-md bg-subtle px-3 py-2 text-[12.5px] leading-4 text-muted-foreground dark:bg-surface-2">
              <span>Exporting:</span>
              <span className="font-medium text-foreground">
                Version {product.version}
              </span>
              {product.product_plan_number ? (
                <>
                  <span className="text-faint-foreground">•</span>
                  <span className="font-ui tabular-nums text-label text-muted-foreground">
                    {product.product_plan_number}
                  </span>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
