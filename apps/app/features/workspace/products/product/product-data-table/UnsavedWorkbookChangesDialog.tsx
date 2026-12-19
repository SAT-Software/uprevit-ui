"use client";

import { useState } from "react";
import { Dialog, DialogClose } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Button } from "@uprevit/ui/components/ui/button";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { Alert01Icon } from "@hugeicons/core-free-icons";

interface UnsavedWorkbookChangesDialogProps {
  open: boolean;
  tabLabel: string;
  onOpenChange: (open: boolean) => void;
  onSave: () => Promise<void>;
  onDiscard: () => void;
  onCancel: () => void;
  isSaving?: boolean;
}

export function UnsavedWorkbookChangesDialog({
  open,
  tabLabel,
  onOpenChange,
  onSave,
  onDiscard,
  onCancel,
  isSaving = false,
}: UnsavedWorkbookChangesDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isBusy = isSaving || isSubmitting;

  async function handleSave(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSave();
    } catch (error) {
      console.error("Failed to save workbook:", error);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDiscard(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    onDiscard();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title="Unsaved changes"
        variant="confirm-warning"
        size="sm"
        confirmContent={{
          heading: `Unsaved changes in ${tabLabel}`,
          message:
            "Save, discard, or cancel before leaving. Unsaved edits will be lost if you discard them.",
          icon: Alert01Icon,
        }}
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleDiscard}
              disabled={isBusy}
              className="h-[34px] rounded-md px-3 text-body-s text-destructive hover:bg-destructive-soft hover:text-destructive"
            >
              Discard
            </Button>
            <div className="flex items-center gap-2">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onCancel}
                  disabled={isBusy}
                  className="h-[34px] rounded-md px-3.5 text-body-s"
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="button"
                size="sm"
                onClick={handleSave}
                disabled={isBusy}
                aria-busy={isBusy}
                className="h-[34px] rounded-md px-3.5 text-body-s"
              >
                {isBusy ? <Spinner className="size-3.5" /> : null}
                {isBusy ? "Saving…" : "Save & leave"}
              </Button>
            </div>
          </div>
        }
      />
    </Dialog>
  );
}
