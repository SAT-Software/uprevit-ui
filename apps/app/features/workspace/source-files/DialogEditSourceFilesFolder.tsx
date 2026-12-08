"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";

import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Field, FieldError, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import { ProductCombobox } from "@/components/common/ProductCombobox";
import { useUpdateSourceFilesFolder } from "@/hooks/source-files/useUpdateSourceFilesFolder";
import { SourceFilesFolder } from "@/types/source-files";
import { SourceFilesDuplicateProductLinkAlert } from "@/features/workspace/source-files/SourceFilesDuplicateProductLinkAlert";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";

interface FormValues {
  folderName: string;
}

export default function DialogEditSourceFilesFolder({
  currentFolder,
  folderId,
  linkedProductName,
  trigger,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: {
  currentFolder: SourceFilesFolder;
  folderId: string;
  linkedProductName?: string;
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const { canEdit } = useWorkspaceAccess();
  const formId = useId();
  const productComboboxId = useId();
  const { mutate: updateSourceFilesFolder, isPending } =
    useUpdateSourceFilesFolder(folderId);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const setOpen = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next);
    controlledOnOpenChange?.(next);
  };

  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedProductName, setSelectedProductName] = useState("");
  const isRootFolder =
    (currentFolder?.parentId ?? currentFolder?.parent_id) == null;
  const initialProductId = currentFolder?.product_id || "";
  const productLinkChanged = selectedProductId !== initialProductId;

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      folderName: currentFolder?.name ?? "",
    },
    mode: "onSubmit",
  });

  useEffect(() => {
    if (open && currentFolder) {
      reset({ folderName: currentFolder.name ?? "" });
      setSelectedProductId(currentFolder.product_id || "");
      setSelectedProductName(
        linkedProductName ?? currentFolder.linked_product?.product_name ?? "",
      );
    }
  }, [open, currentFolder, linkedProductName, reset]);

  const folderName = watch("folderName");

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    const trimmedName = data.folderName.trim();
    const payload: {
      id: string;
      name?: string;
      product_id?: string | null;
    } = { id: currentFolder._id };

    if (trimmedName !== currentFolder.name) {
      payload.name = trimmedName;
    }

    if (isRootFolder) {
      const nextProductId = selectedProductId || null;
      const currentProductId = currentFolder.product_id || null;
      if (nextProductId !== currentProductId) {
        payload.product_id = nextProductId;
      }
    }

    if (
      !payload.name &&
      !Object.prototype.hasOwnProperty.call(payload, "product_id")
    ) {
      setOpen(false);
      return;
    }

    updateSourceFilesFolder(payload, {
      onSuccess: () => {
        reset({ folderName: "" });
        setSelectedProductId("");
        setSelectedProductName("");
        setOpen(false);
      },
    });
  };

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      reset({ folderName: currentFolder?.name ?? "" });
      setSelectedProductId("");
      setSelectedProductName("");
    }
  }

  if (!canEdit) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!isControlled ? (
        <DialogTrigger asChild>
          {trigger ?? (
            <Button variant="outline" size="icon-sm" aria-label="Edit folder">
              <Icon icon={PencilEdit02Icon} size={15} strokeWidth={1.8} />
            </Button>
          )}
        </DialogTrigger>
      ) : null}
      <AppDialogContent
        title="Edit folder"
        description={
          isRootFolder
            ? "Update the folder name or linked product."
            : "Update the folder name."
        }
        variant="form"
        size="md"
        primaryAction={{
          label: "Save changes",
          loadingLabel: "Saving…",
          form: formId,
          type: "submit",
          loading: isPending,
          disabled: !folderName?.trim() || isPending,
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: isPending,
        }}
      >
        <form id={formId} onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="gap-4 px-[22px] pt-[18px] pb-5">
            <Field data-invalid={!!errors.folderName}>
              <FormFieldLabel
                htmlFor={`${formId}-folder-name`}
                label="Folder name"
              />
              <InputGroup size="md" className="bg-card">
                <InputGroupInput
                  id={`${formId}-folder-name`}
                  placeholder="e.g. Aspiration Catheter 6F"
                  aria-invalid={errors.folderName ? "true" : "false"}
                  {...register("folderName", {
                    required: "Folder name is required.",
                  })}
                />
              </InputGroup>
              {errors.folderName ? (
                <FieldError>{errors.folderName.message}</FieldError>
              ) : null}
            </Field>
            {isRootFolder ? (
              <Field>
                <div className="flex items-center gap-1.5">
                  <FormFieldLabel
                    htmlFor={productComboboxId}
                    label="Linked product"
                  />
                  <span className="text-caption leading-3.5 text-faint-foreground">
                    Optional · Root folders only
                  </span>
                </div>
                <ProductCombobox
                  id={productComboboxId}
                  value={selectedProductId}
                  onValueChange={(productId, product) => {
                    setSelectedProductId(productId);
                    setSelectedProductName(product?.product_name ?? "");
                  }}
                  allowNone
                  enabled={open}
                  placeholder="Select a product"
                  initialSelectedLabel={
                    linkedProductName ??
                    currentFolder?.linked_product?.product_name
                  }
                />
                {selectedProductId && productLinkChanged ? (
                  <SourceFilesDuplicateProductLinkAlert
                    productId={selectedProductId}
                    productName={selectedProductName}
                    excludeFolderId={currentFolder._id}
                  />
                ) : null}
              </Field>
            ) : null}
          </FieldGroup>
        </form>
      </AppDialogContent>
    </Dialog>
  );
}
