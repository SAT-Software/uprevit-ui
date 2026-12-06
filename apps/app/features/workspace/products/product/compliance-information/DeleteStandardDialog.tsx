"use client";

import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { useUpdateProductTabData } from "@/hooks/product/useUpdateProductTabData";
import { Delete02Icon } from "@hugeicons/core-free-icons";

interface DeleteStandardDialogProps {
  productId: string;
  standardId: string;
  standardName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DeleteStandardDialog({
  productId,
  standardId,
  standardName,
  open,
  onOpenChange,
}: DeleteStandardDialogProps) {
  const { mutate: deleteStandard, isPending } = useUpdateProductTabData();

  const handleDelete = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      const deleteStandardData = {
        id: productId,
        action: "delete_compliance_standard",
        tab: "compliance-information",
        data: {
          id: standardId,
        },
      };

      deleteStandard(deleteStandardData, {
        onSuccess: () => {
          onOpenChange(false);
        },
        onError: (error) => {
          console.error("Failed to update product information:", error);
          onOpenChange(false);
        },
      });
    } catch (error) {
      console.error("Failed to delete standard:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title="Delete standard?"
        variant="confirm-destructive"
        size="sm"
        confirmContent={{
          heading: `Delete ${standardName}?`,
          message:
            "This permanently removes this compliance standard from this product version. This action cannot be undone.",
          icon: Delete02Icon,
        }}
        primaryAction={{
          label: "Delete standard",
          loadingLabel: "Deleting…",
          onClick: handleDelete,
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
