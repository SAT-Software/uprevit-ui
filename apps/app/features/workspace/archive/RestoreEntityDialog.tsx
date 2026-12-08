"use client";

import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { ArchiveRestoreIcon } from "@hugeicons/core-free-icons";

interface RestoreEntityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityName: string;
  onConfirm: () => void;
  isPending: boolean;
}

export function RestoreEntityDialog({
  open,
  onOpenChange,
  entityName,
  onConfirm,
  isPending,
}: RestoreEntityDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title="Restore"
        variant="confirm"
        size="md"
        confirmContent={{
          heading: `Restore ${entityName}?`,
          message: (
            <>
              This will restore{" "}
              <strong className="font-medium text-foreground">
                {entityName}
              </strong>{" "}
              and make it active again in your workspace directory.
            </>
          ),
          icon: ArchiveRestoreIcon,
        }}
        primaryAction={{
          label: "Restore",
          loadingLabel: "Restoring…",
          onClick: onConfirm,
          loading: isPending,
          disabled: isPending,
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: isPending,
        }}
      />
    </Dialog>
  );
}
