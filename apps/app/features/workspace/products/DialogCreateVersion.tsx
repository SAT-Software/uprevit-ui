"use client";

import { useRouter } from "next/navigation";

import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { useCreateProductVersion } from "@/hooks/product/useCreateProductVersion";
import type { ProductCapabilities } from "@/types/product";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  GitBranchIcon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";

interface DialogCreateVersionProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: {
    _id: string;
    product_name?: string;
    version?: number;
    capabilities?: Pick<ProductCapabilities, "canCreateVersion">;
  };
}

export default function DialogCreateVersion({
  open,
  onOpenChange,
  product,
}: DialogCreateVersionProps) {
  const router = useRouter();
  const { mutate: createVersion, isPending } = useCreateProductVersion();

  const currentVersion = product.version || 1;
  const newVersion = currentVersion + 1;

  const canCreateVersion = !!product.capabilities?.canCreateVersion;

  async function handleCreateVersion(e: React.MouseEvent) {
    e.preventDefault();
    if (!product._id || !canCreateVersion) return;

    createVersion(product._id, {
      onSuccess: (data) => {
        onOpenChange(false);
        router.push(`/products/${data.product._id}/product-information`);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title="Create New Version"
        description="Creates a copy of the current version with a fresh draft status."
        variant="custom"
        size="md"
        className="sm:max-w-[520px]"
        primaryAction={{
          label: `Create Version ${newVersion}`,
          loadingLabel: "Creating…",
          onClick: handleCreateVersion,
          loading: isPending,
          disabled: isPending || !canCreateVersion,
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: isPending,
        }}
      >
        <div className="space-y-3.5 px-5 py-[18px]">
          <div className="flex items-start gap-3">
            <div
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-stroke-primary bg-muted text-foreground dark:border-edge-2 dark:bg-surface-3"
            >
              <Icon icon={GitBranchIcon} size={18} strokeWidth={1.9} />
            </div>
            <div className="space-y-1">
              <h4 className="text-body-m leading-[18px] font-semibold text-foreground">
                Create Version {newVersion}
              </h4>
              <p className="text-[12.5px] leading-[18px] text-muted-foreground">
                This will create a new draft version of{" "}
                <span className="font-medium text-foreground">
                  {product.product_name || "this product"}
                </span>{" "}
                based on Version {currentVersion}.
              </p>
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-stroke-primary bg-subtle px-3.5 py-3 dark:border-edge-2 dark:bg-surface-2">
            <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-muted-foreground">
              <Icon
                icon={InformationCircleIcon}
                size={14}
                strokeWidth={2}
                className="text-icon"
              />
              <span>What will happen:</span>
            </div>
            <ul className="space-y-1.5 pl-3.5 text-[12.5px] leading-[18px] text-muted-foreground">
              <li>• All data will be copied to the new version</li>
              <li className="flex items-center gap-1.5">
                <span>• Status will be set to</span>
                <span className="inline-flex items-center rounded-tile border border-border bg-card px-[7px] py-px text-caption leading-4 font-medium text-foreground dark:border-edge-3 dark:bg-surface-3">
                  Draft
                </span>
              </li>
              <li>• All tabs will be marked as incomplete</li>
              <li>
                • Version {currentVersion} will be accessible in version history
              </li>
            </ul>
          </div>
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
