"use client";

import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { ExportFormatIcon } from "@/features/workspace/exports/ExportJobsSheet";

export type ExportFormat = "pdf" | "excel";

interface ExportReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: (format: ExportFormat) => Promise<void> | void;
  isExporting?: boolean;
  format: ExportFormat;
}

export function ExportReportDialog({
  open,
  onOpenChange,
  onExport,
  isExporting,
  format,
}: ExportReportDialogProps) {
  const isPDF = format === "pdf";
  const formatLabel = isPDF ? "PDF" : "Excel";

  const handleExport = () => {
    onExport(format);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title={`Export Report`}
        description={`Export the current filtered report results as a ${formatLabel} file.`}
        variant="custom"
        size="md"
        className="sm:max-w-[480px]"
        primaryAction={{
          label: `Export ${formatLabel}`,
          loadingLabel: "Exporting…",
          onClick: handleExport,
          loading: isExporting,
          disabled: isExporting,
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: isExporting,
        }}
      >
        <div className="px-5 py-[18px]">
          <div className="flex items-start gap-3">
            <ExportFormatIcon format={format} size="lg" />
            <div className="space-y-1">
              <h4 className="text-body-m leading-[18px] font-semibold text-foreground">
                Export as {formatLabel}
              </h4>
              <p className="text-[12.5px] leading-[18px] text-muted-foreground">
                This export runs in the background for the current filtered
                results. Track progress and download from the Exports panel or
                the ready notification.
              </p>
            </div>
          </div>
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
