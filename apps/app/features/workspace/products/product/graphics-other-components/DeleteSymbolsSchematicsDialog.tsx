"use client";

import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { useUpdateProductTabData } from "@/hooks/product/useUpdateProductTabData";
import { Delete02Icon } from "@hugeicons/core-free-icons";

interface GraphicsItem {
  id: string;
  componentName?: string;
}

export default function DeleteSymbolsSchematicsDialog({
  productId,
  graphics,
  open,
  onOpenChange,
}: {
  productId: string;
  graphics: GraphicsItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { mutate: deleteSymbol, isPending } = useUpdateProductTabData();

  function handleConfirm(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    try {
      const deleteData = {
        id: productId,
        action: "delete_symbols_graphics",
        tab: "symbols-graphics",
        data: {
          id: graphics.id,
        },
      };

      deleteSymbol(deleteData, {
        onSuccess: () => {
          onOpenChange(false);
        },
        onError: () => {
          onOpenChange(false);
        },
      });
    } catch (error) {
      console.error("Failed to delete graphic:", error);
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title="Delete graphic?"
        variant="confirm-destructive"
        size="sm"
        confirmContent={{
          heading: graphics.componentName
            ? `Delete “${graphics.componentName}”?`
            : "Delete this graphic?",
          message:
            "Deleting this graphic removes it from every label it is mapped to in this version. This action cannot be undone.",
          icon: Delete02Icon,
        }}
        primaryAction={{
          label: "Delete graphic",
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
