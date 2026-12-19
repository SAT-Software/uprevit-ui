"use client";

import { useState } from "react";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  Undo02Icon,
} from "@hugeicons/core-free-icons";
import { getProductTab } from "@/lib/product-tabs";

interface ToggleTabCompletionDialogProps {
  children: React.ReactNode;
  tabName: string;
  isCompleted: boolean;
  onConfirm: () => Promise<void>;
  disabled?: boolean;
}

export default function ToggleTabCompletionDialog({
  children,
  tabName,
  isCompleted,
  onConfirm,
  disabled = false,
}: ToggleTabCompletionDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const displayTabName = getProductTab(tabName)?.label ?? tabName;

  async function handleConfirm(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onConfirm();
      setOpen(false);
    } catch (error) {
      console.error("Failed to toggle tab completion:", error);
    } finally {
      setIsSubmitting(false);
    }
  }

  const dialogTitle = isCompleted
    ? "Mark Tab as Incomplete"
    : "Mark Tab as Complete";

  const confirmButtonText = isCompleted
    ? "Yes, Mark Incomplete"
    : "Yes, Mark Complete";

  const confirmingText = isCompleted
    ? "Marking Incomplete…"
    : "Marking Complete…";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild disabled={disabled}>
        {children}
      </DialogTrigger>
      <AppDialogContent
        title={dialogTitle}
        description={
          isCompleted
            ? "Mark this tab as incomplete to allow further editing."
            : "Mark this tab as complete to indicate work is finished."
        }
        variant={isCompleted ? "confirm-warning" : "confirm"}
        size="md"
        confirmContent={{
          heading: isCompleted ? "Revert completion" : "Confirm completion",
          message: (
            <>
              You are about to mark{" "}
              <span className="font-medium text-foreground">
                {displayTabName}
              </span>{" "}
              as{" "}
              <span className="font-medium text-foreground">
                {isCompleted ? "incomplete" : "complete"}
              </span>
              .
            </>
          ),
          icon: isCompleted ? Undo02Icon : CheckmarkCircle02Icon,
        }}
        primaryAction={{
          label: confirmButtonText,
          loadingLabel: confirmingText,
          onClick: handleConfirm,
          loading: isSubmitting,
          disabled: isSubmitting,
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: isSubmitting,
        }}
      >
        <div className="px-5 pb-[18px]">
          <div className="space-y-2 rounded-lg border border-stroke-primary bg-subtle px-3.5 py-3 dark:border-edge-2 dark:bg-surface-2">
            <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-muted-foreground">
              <Icon
                icon={InformationCircleIcon}
                size={14}
                strokeWidth={2}
                className="text-icon"
              />
              <span>
                {isCompleted ? "What happens next" : "What this means"}
              </span>
            </div>
            <ul className="ml-5 list-disc space-y-1 text-[12.5px] leading-[18px] text-muted-foreground">
              {isCompleted ? (
                <>
                  <li>
                    Tab will be marked as <strong className="font-medium text-foreground">in-progress</strong>
                  </li>
                  <li>
                    Product completion percentage will be{" "}
                    <strong className="font-medium text-foreground">decreased</strong>
                  </li>
                  <li>
                    You can continue <strong className="font-medium text-foreground">editing</strong> this tab
                  </li>
                </>
              ) : (
                <>
                  <li>
                    Tab will be marked as <strong className="font-medium text-foreground">complete</strong>
                  </li>
                  <li>
                    Product completion percentage will be{" "}
                    <strong className="font-medium text-foreground">increased</strong>
                  </li>
                  <li>
                    You can still <strong className="font-medium text-foreground">edit</strong> this tab later
                  </li>
                  <li>
                    Mark as incomplete if you need to make{" "}
                    <strong className="font-medium text-foreground">changes</strong>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
