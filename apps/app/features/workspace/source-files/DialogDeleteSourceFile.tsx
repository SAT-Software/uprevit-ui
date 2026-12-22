"use client";

import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Delete02Icon } from "@hugeicons/core-free-icons";

interface DialogDeleteSourceFileProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
  fileName?: string;
  folderName?: string;
}

export default function DialogDeleteSourceFile({
  open,
  onOpenChange,
  onConfirm,
  isPending,
  fileName,
  folderName,
}: DialogDeleteSourceFileProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title="Delete file?"
        variant="confirm-destructive"
        size="sm"
        confirmContent={{
          heading: "Delete file?",
          message: (
            <>
              Deleting{" "}
              {fileName ? (
                <strong className="font-medium text-foreground">
                  {fileName}
                </strong>
              ) : (
                "this file"
              )}{" "}
              removes it
              {folderName ? (
                <>
                  {" "}
                  from{" "}
                  <strong className="font-medium text-foreground">
                    {folderName}
                  </strong>
                </>
              ) : null}
              . You can restore it from Recently deleted for 30 days. After
              that, it is permanently removed.
            </>
          ),
          icon: Delete02Icon,
        }}
        primaryAction={{
          label: "Delete file",
          loadingLabel: "Deleting…",
          onClick: onConfirm,
          loading: isPending,
          disabled: isPending,
          variant: "destructive",
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: isPending,
        }}
      />
    </Dialog>
  );
}
