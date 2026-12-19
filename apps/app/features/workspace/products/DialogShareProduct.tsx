"use client";

import { useMemo, useState } from "react";

import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Button } from "@uprevit/ui/components/ui/button";
import { Field, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Copy01Icon,
  Link01Icon,
  Share08Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";

export default function DialogShareProduct({
  open,
  onOpenChange,
  product,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  product?: { _id: string; product_name?: string };
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  const productLink = useMemo(() => {
    if (typeof window === "undefined") {
      return "/products/sample-id";
    }
    return product?._id
      ? `${window.location.origin}/products/${product._id}/product-information`
      : "/products/sample-id";
  }, [product?._id]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(productLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  const dialogContent = (
    <AppDialogContent
      title="Share Product"
      description="Copy the link below and send it to workspace members."
      variant="inform"
      size="lg"
      className="sm:max-w-[540px]"
      secondaryAction={{
        label: "Close",
      }}
    >
      <FieldGroup className="gap-3.5 p-5">
        <Field>
          <FormFieldLabel htmlFor="product-link" label="Product Link" />
          <div className="flex items-center gap-2">
            <InputGroup size="md" className="bg-background">
              <InputGroupAddon>
                <Icon
                  icon={Link01Icon}
                  size={14}
                  strokeWidth={2}
                  className="text-icon"
                />
              </InputGroupAddon>
              <InputGroupInput
                id="product-link"
                value={productLink}
                className="font-ui tabular-nums text-label text-muted-foreground"
                readOnly
              />
            </InputGroup>
            <Button
              type="button"
              size="default"
              onClick={handleCopyLink}
              className={`${PRIMARY_CTA_CLASS} shrink-0 gap-1.5`}
            >
              <Icon
                icon={copied ? Tick02Icon : Copy01Icon}
                size={14}
                strokeWidth={2}
              />
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </Field>

        {product?.product_name ? (
          <div className="space-y-0.5 rounded-lg border border-stroke-primary bg-subtle px-3.5 py-2.5 dark:border-edge-2 dark:bg-surface-2">
            <h4 className="text-body-s leading-4 font-medium text-foreground">
              {product.product_name}
            </h4>
            <p className="font-ui tabular-nums text-[11.5px] leading-[14px] text-muted-foreground">
              Product ID: {product._id}
            </p>
          </div>
        ) : null}
      </FieldGroup>
    </AppDialogContent>
  );

  if (open !== undefined && onOpenChange !== undefined) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        {dialogContent}
      </Dialog>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children || (
          <div className="focus:bg-accent hover:bg-accent focus:text-accent-foreground relative flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none">
            <Icon
              icon={Share08Icon}
              size={16}
              className="text-muted-foreground"
            />
            <span>Share</span>
          </div>
        )}
      </DialogTrigger>
      {dialogContent}
    </Dialog>
  );
}
