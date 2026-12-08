"use client";

import { ExportFormatButton } from "@/features/workspace/exports/ExportFormatButton";

export const REPORT_TOOLBAR_BUTTON_CLASS =
  "h-7 gap-[5px] rounded-[7px] border-border bg-card px-2.5 text-[12.5px] leading-4 font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.03)] hover:bg-surface-hover";

interface ExportButtonsProps {
  onExportPDF: () => void;
  onExportExcel: () => void;
  isExportingPDF?: boolean;
  isExportingExcel?: boolean;
}

export function ExportButtons({
  onExportPDF,
  onExportExcel,
  isExportingPDF,
  isExportingExcel,
}: ExportButtonsProps) {
  return (
    <div className="flex items-center gap-1.5">
      <ExportFormatButton
        format="pdf"
        tooltip="Export results as PDF"
        onClick={onExportPDF}
        isPending={isExportingPDF}
        tooltipSide="top"
      />
      <ExportFormatButton
        format="excel"
        tooltip="Export results as Excel"
        onClick={onExportExcel}
        isPending={isExportingExcel}
        tooltipSide="top"
      />
    </div>
  );
}
