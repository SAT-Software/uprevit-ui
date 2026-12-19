"use client";

import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Delete02Icon } from "@hugeicons/core-free-icons";

interface ConfirmFileImportAlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmFileImportAlertDialog({
  open,
  onOpenChange,
  onConfirm,
  onCancel,
}: ConfirmFileImportAlertDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title="Replace this workbook?"
        variant="confirm-destructive"
        size="sm"
        confirmContent={{
          heading: "Replace all existing sheets?",
          message:
            "All sheets will be replaced by the imported workbook. This action cannot be undone.",
          icon: Delete02Icon,
        }}
        primaryAction={{
          label: "Replace workbook",
          onClick: onConfirm,
          variant: "destructive",
        }}
        secondaryAction={{
          label: "Cancel",
          onClick: onCancel,
        }}
      />
    </Dialog>
  );
}
