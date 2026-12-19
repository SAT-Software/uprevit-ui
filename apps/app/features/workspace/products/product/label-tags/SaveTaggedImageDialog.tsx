"use client";

import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import {
  CloudUploadIcon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";

interface SaveTaggedImageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
  isPending?: boolean;
}

export default function SaveTaggedImageDialog({
  open,
  onOpenChange,
  onConfirm,
  isPending = false,
}: SaveTaggedImageDialogProps) {
  async function handleConfirm(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    if (isPending) return;
    try {
      await onConfirm();
    } catch (error) {
      console.error("Failed to save tagged image:", error);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isPending) return;
        onOpenChange(nextOpen);
      }}
    >
      <AppDialogContent
        title="Save tagged image"
        description="Save the annotated artwork to the cloud and link it to this label."
        variant="confirm"
        size="md"
        onEscapeKeyDown={(event) => {
          if (isPending) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (isPending) event.preventDefault();
        }}
        confirmContent={{
          heading: "Save tagged image",
          message:
            "Your annotated image will be saved to cloud storage and linked to this label tag.",
          icon: CloudUploadIcon,
        }}
        primaryAction={{
          label: "Yes, save image",
          loadingLabel: "Saving…",
          onClick: handleConfirm,
          loading: isPending,
          disabled: isPending,
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: isPending,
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
                The annotated image will be <strong className="font-medium text-foreground">uploaded</strong> to cloud storage
              </li>
              <li>
                It will <strong className="font-medium text-foreground">replace</strong> any previous tagged image
              </li>
              <li>
                The original label image will remain <strong className="font-medium text-foreground">unchanged</strong>
              </li>
            </ul>
          </div>
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
