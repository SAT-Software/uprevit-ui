"use client";

import { useState } from "react";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { useUpdateProductTabData } from "@/hooks/product/useUpdateProductTabData";
import { useProductAccess } from "@/hooks/product/useProductAccess";

interface LabelTagItem {
  _id: string;
  name?: string;
  description?: string;
  type?: string;
  image?: string;
  tagged_image?: string;
}

export default function DialogDeleteLabelTag({
  productId,
  labelTag,
  isContentLocked = false,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  hideTrigger = false,
}: {
  productId: string;
  labelTag: LabelTagItem;
  isContentLocked?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}) {
  const { lockedMessage } = useProductAccess();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = (nextOpen: boolean) => {
    if (controlledOpen === undefined) setUncontrolledOpen(nextOpen);
    controlledOnOpenChange?.(nextOpen);
  };
  const { mutate: deleteLabelTag, isPending } = useUpdateProductTabData();

  function handleConfirm(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    try {
      const deleteData = {
        id: productId,
        action: "delete_label_tags",
        tab: "label-tags",
        data: {
          id: labelTag._id,
        },
      };

      deleteLabelTag(deleteData, {
        onSuccess: () => {
          setOpen(false);
        },
        onError: (error) => {
          setOpen(false);
          console.error("Failed to delete label tag:", error);
        },
      });
    } catch (error) {
      console.error("Failed to delete label tag:", error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!hideTrigger && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              className="inline-flex"
              tabIndex={isContentLocked ? 0 : undefined}
            >
              <DialogTrigger asChild>
                <Button
                  size="icon-xs"
                  variant="destructive"
                  disabled={isContentLocked}
                  aria-label="Delete label"
                >
                  <Icon icon={Delete02Icon} size={13} strokeWidth={1.9} />
                </Button>
              </DialogTrigger>
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            {isContentLocked
              ? lockedMessage
              : "Delete label"}
          </TooltipContent>
        </Tooltip>
      )}
      <AppDialogContent
        title="Delete label?"
        variant="confirm-destructive"
        size="sm"
        confirmContent={{
          heading: `Delete “${labelTag.name || "Untitled Label"}”?`,
          message:
            "Deleting this label removes its artwork and all tags. This action cannot be undone.",
          icon: Delete02Icon,
        }}
        primaryAction={{
          label: "Delete label",
          loadingLabel: "Deleting…",
          onClick: handleConfirm,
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
