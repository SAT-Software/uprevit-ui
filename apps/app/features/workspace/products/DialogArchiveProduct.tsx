import { useState } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@uprevit/ui/components/ui/dialog";
import { Button } from "@uprevit/ui/components/ui/button";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { Product } from "@/types/product";
import { useUpdateProduct } from "@/hooks/product/useUpdateProduct";
import { useAuth } from "react-oidc-context";
import { isAdminProfile } from "@/utils/isAdmin";
import { toast } from "sonner";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { ArchiveIcon } from "@hugeicons/core-free-icons";

type ArchiveProductProps = Pick<Product, "_id">;

export default function DialogArchiveProduct({
  open,
  onOpenChange,
  product,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  product?: ArchiveProductProps;
  children?: React.ReactNode;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const { mutate: archiveProduct, isPending } = useUpdateProduct();
  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);

  async function handleArchiveProduct(e: React.MouseEvent) {
    e.preventDefault();
    if (!isAdmin) {
      toast.warning("Insufficient privileges, contact Admin");
      return;
    }
    if (!product?._id) return;

    try {
      archiveProduct(
        { _id: product._id, action: "archive" },
        {
          onSuccess: () => {
            onOpenChange?.(false);
            setInternalOpen(false);
          },
          onError: (error) => {
            console.error(error);
          },
        },
      );
    } catch (error) {
      console.error("Failed to archive product:", error);
    }
  }

  const dialogContent = (
    <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[500px]">
      <div className="flex items-start gap-3.5 p-5">
        <div
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-destructive/25 bg-destructive-soft text-destructive"
        >
          <Icon icon={ArchiveIcon} size={18} strokeWidth={1.9} />
        </div>
        <div className="space-y-1">
          <DialogTitle className="font-sans text-body-l leading-5 font-medium text-foreground">
            Archive Product
          </DialogTitle>
          <DialogDescription className="text-body-s leading-[19px] text-muted-foreground">
            Are you sure you want to archive this product? This action can be
            undone later from the archive page.
          </DialogDescription>
        </div>
      </div>
      <DialogFooter className="flex flex-row items-center justify-end gap-2 border-t border-separator bg-subtle px-5 py-3 sm:space-x-0 dark:bg-surface-2">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            className="h-[34px] rounded-md px-3 text-body-s"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={isPending}
          onClick={handleArchiveProduct}
          className="h-[34px] rounded-md px-3.5 text-body-s"
        >
          {isPending ? <Spinner className="size-3.5" /> : null}
          {isPending ? "Archiving…" : "Archive Product"}
        </Button>
      </DialogFooter>
    </DialogContent>
  );

  if (open !== undefined && onOpenChange !== undefined) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        {dialogContent}
      </Dialog>
    );
  }

  return (
    <Dialog open={internalOpen} onOpenChange={setInternalOpen}>
      <DialogTrigger asChild>
        {children || (
          <div
            className="focus:bg-accent hover:bg-accent focus:text-accent-foreground relative flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none"
            onClick={(e) => {
              if (!isAdmin) {
                e.preventDefault();
                e.stopPropagation();
                toast.warning("Insufficient privileges, contact Admin");
                return;
              }
            }}
          >
            <Icon
              icon={ArchiveIcon}
              size={16}
              strokeWidth={2}
              className="text-muted-foreground"
            />
            <span>Archive</span>
          </div>
        )}
      </DialogTrigger>
      {dialogContent}
    </Dialog>
  );
}
