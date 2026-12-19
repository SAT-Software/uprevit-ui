"use client";

import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { useUpdateProductTabData } from "@/hooks/product/useUpdateProductTabData";
import { Delete02Icon } from "@hugeicons/core-free-icons";

type ComponentItem = {
  _id: string;
  component_number: string;
  component_description: string;
  image: string;
  label_type: string[];
  dimensions: string;
  component_type: string;
};

export default function DeleteComponentDialog({
  productId,
  component,
  open,
  onOpenChange,
}: {
  productId: string;
  component: ComponentItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { mutate: deleteComponent, isPending } = useUpdateProductTabData();

  function handleDelete(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    try {
      const deleteComponentData = {
        id: productId,
        action: "delete_label_component",
        tab: "label-components",
        data: {
          id: component._id,
        },
      };

      deleteComponent(deleteComponentData, {
        onSuccess: () => {
          onOpenChange(false);
        },
        onError: () => {
          onOpenChange(false);
        },
      });
    } catch (error) {
      console.error("Failed to delete component:", error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title="Delete component?"
        variant="confirm-destructive"
        size="sm"
        confirmContent={{
          heading: `Delete ${component.component_number}?`,
          message:
            "Deleting this component removes it and its image from this product version. This action cannot be undone.",
          icon: Delete02Icon,
        }}
        primaryAction={{
          label: "Delete component",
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
