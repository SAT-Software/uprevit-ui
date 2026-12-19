"use client";

import { useId } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { useAuth } from "react-oidc-context";

import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Field, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import { useGetAllUserBookmarkFolders } from "@/hooks/bookmark/useGetAllUserBookmarkFolders";
import { useBookmarkProduct } from "@/hooks/product/useBookmarkProduct";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Folder02Icon } from "@hugeicons/core-free-icons";

interface FormValues {
  folderId: string;
}

export default function DialogBookmarkProduct({
  open,
  onOpenChange,
  product,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  product?: {
    _id: string;
    product_name?: string;
  };
  children?: React.ReactNode;
}) {
  const id = useId();
  const { data, isLoading, error } = useGetAllUserBookmarkFolders();
  const bookmarkFolders = data?.result?.bookmarked_product_folders ?? [];
  const bookmarkProduct = useBookmarkProduct();
  const auth = useAuth();
  const userId = auth?.user?.profile?.userId;

  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      folderId: "",
    },
    mode: "onSubmit",
  });

  const selectedFolderId = watch("folderId");

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    if (!product?._id) return;
    try {
      await bookmarkProduct.mutateAsync({
        user_id: userId as string,
        product_id: product._id,
        folder_id: data.folderId,
      });
      reset();
      onOpenChange?.(false);
    } catch (error) {
      console.error("Failed to bookmark product:", error);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      reset();
    }
    onOpenChange?.(open);
  };

  const dialogContent = (
    <AppDialogContent
      title="Add to Bookmarks"
      description="Choose a folder to save this product to your bookmarks."
      variant="form"
      size="md"
      className="sm:max-w-[500px]"
      primaryAction={{
        label: "Add to Bookmarks",
        loadingLabel: "Adding…",
        form: `bookmark-product-form-${id}`,
        type: "submit",
        loading: bookmarkProduct.isPending,
        disabled: !selectedFolderId || bookmarkProduct.isPending,
      }}
      secondaryAction={{
        label: "Cancel",
      }}
    >
      <form
        id={`bookmark-product-form-${id}`}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <FieldGroup className="gap-3.5 p-5">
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

          <Field data-invalid={!!errors.folderId}>
            <FormFieldLabel
              htmlFor={`${id}-folder`}
              label="Select Bookmark Folder"
            />
            <Select
              value={selectedFolderId}
              onValueChange={(value) => setValue("folderId", value)}
            >
              <SelectTrigger
                id={`${id}-folder`}
                size="md"
                className="w-full bg-background"
              >
                <SelectValue placeholder="Choose a folder…" />
              </SelectTrigger>
              <SelectContent>
                {isLoading ? (
                  <SelectItem disabled value="loading">
                    Loading folders…
                  </SelectItem>
                ) : error ? (
                  <SelectItem disabled value="error">
                    Error loading folders
                  </SelectItem>
                ) : bookmarkFolders.length === 0 ? (
                  <SelectItem disabled value="empty">
                    No folders available
                  </SelectItem>
                ) : (
                  bookmarkFolders?.map(
                    (folder: {
                      _id: string;
                      folder_name: string;
                      products: string[];
                    }) => (
                      <SelectItem key={folder._id} value={folder._id}>
                        <div className="flex w-full items-center gap-2">
                          <Icon
                            icon={Folder02Icon}
                            size={14}
                            strokeWidth={2}
                            className="text-icon"
                          />
                          <span className="flex-1 truncate text-body-s">
                            {folder.folder_name}
                          </span>
                          <span className="ml-auto text-[11.5px] text-muted-foreground tabular-nums">
                            {folder.products.length || 0} items
                          </span>
                        </div>
                      </SelectItem>
                    ),
                  )
                )}
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
      </form>
    </AppDialogContent>
  );

  if (open !== undefined && onOpenChange !== undefined) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        {dialogContent}
      </Dialog>
    );
  }

  return (
    <Dialog onOpenChange={handleOpenChange}>
      {children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
      {dialogContent}
    </Dialog>
  );
}
