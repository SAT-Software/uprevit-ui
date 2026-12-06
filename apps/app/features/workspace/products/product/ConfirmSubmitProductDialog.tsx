"use client";

import { useState } from "react";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  InformationCircleIcon,
  SentIcon,
} from "@hugeicons/core-free-icons";

interface ConfirmSubmitProductDialogProps {
  children: React.ReactNode;
  productName?: string;
  title: string;
  onConfirm: () => Promise<void>;
  disabled?: boolean;
}

export default function ConfirmSubmitProductDialog({
  children,
  productName,
  title,
  onConfirm,
  disabled = false,
}: ConfirmSubmitProductDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleConfirm(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onConfirm();
      setOpen(false);
    } catch (error) {
      console.error("Failed to submit product:", error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild disabled={disabled}>
        {children}
      </DialogTrigger>
      <AppDialogContent
        title={title}
        description="Mark this version as ready for an approval workflow."
        variant="confirm"
        size="md"
        confirmContent={{
          heading: "Confirm submission",
          message: (
            <>
              You are about to submit{" "}
              <span className="font-medium text-foreground">
                {productName || "this product"}
              </span>{" "}
              for approval.
            </>
          ),
          icon: SentIcon,
        }}
        primaryAction={{
          label: `Yes, ${title.toLowerCase()}`,
          loadingLabel: "Submitting…",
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
              <span>What happens next</span>
            </div>
            <ul className="ml-5 list-disc space-y-1 text-[12.5px] leading-[18px] text-muted-foreground">
              <li>
                The version <strong className="font-medium text-foreground">stays editable</strong> until it is released
              </li>
              <li>
                An <strong className="font-medium text-foreground">approval workflow</strong> will release it
              </li>
              <li>
                The completion date will be set to <strong className="font-medium text-foreground">today</strong>
              </li>
            </ul>
          </div>
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
