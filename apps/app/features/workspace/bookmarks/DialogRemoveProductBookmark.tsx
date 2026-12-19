"use client";

import { useState } from "react";
import { useAuth } from "react-oidc-context";

import { useRemoveProductBookmark } from "@/hooks/bookmark/useRemoveProductBookmark";
import {
  Alert02Icon,
  BookmarkMinus01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@uprevit/ui/components/ui/dialog";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";

interface DialogRemoveProductBookmarkProps {
  productId: string;
  productName: string;
  folderId: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactElement;
}

export default function DialogRemoveProductBookmark({
  productId,
  productName,
  folderId,
  open,
  onOpenChange,
  trigger,
}: DialogRemoveProductBookmarkProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };
  const { mutate: removeProductBookmark, isPending } =
    useRemoveProductBookmark();
  const auth = useAuth();
  const userId = auth?.user?.profile?.userId;

  function handleRemoveProductBookmark() {
    removeProductBookmark(
      {
        user_id: userId as string,
        product_id: productId,
        folder_id: folderId,
      },
      {
        onSuccess() {
          handleOpenChange(false);
        },
        onError(error) {
          handleOpenChange(false);
          console.error(
            "Failed to remove product from bookmark folder:",
            error,
          );
        },
      },
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger ? (
        <DialogTrigger asChild>{trigger}</DialogTrigger>
      ) : !isControlled ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="destructive"
                size="icon"
                aria-label={`Remove ${productName} from bookmarks`}
                className="group"
                onClick={(event) => event.stopPropagation()}
              >
                <Icon
                  icon={BookmarkMinus01Icon}
                  className="text-destructive/60 group-hover:text-destructive"
                />
              </Button>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent>Remove from bookmarks</TooltipContent>
        </Tooltip>
      ) : null}

      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[540px]">
        <div className="flex items-start gap-3.5 p-5">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-destructive/25 bg-destructive-soft text-destructive"
          >
            <Icon icon={Alert02Icon} size={18} strokeWidth={1.9} />
          </div>
          <div className="space-y-1">
            <DialogTitle className="font-sans text-body-l leading-5 font-medium text-foreground">
              Remove from Bookmarks
            </DialogTitle>
            <DialogDescription className="text-body-s leading-[19px] text-muted-foreground">
              Are you sure you want to remove{" "}
              <span className="font-medium text-foreground">{productName}</span>{" "}
              from this bookmark folder?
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
            onClick={handleRemoveProductBookmark}
            className="h-[34px] rounded-md px-3.5 text-body-s"
          >
            {isPending ? <Spinner className="size-3.5" /> : null}
            {isPending ? "Removing…" : "Remove"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
