"use client";

import type { ReactNode } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { useId, useState } from "react";
import { useAuth } from "react-oidc-context";

import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Field, FieldError, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import { ProductCombobox } from "@/components/common/ProductCombobox";
import { useAddSourceFilesFolder } from "@/hooks/source-files/useAddSourceFilesFolder";
import { SourceFilesDuplicateProductLinkAlert } from "@/features/workspace/source-files/SourceFilesDuplicateProductLinkAlert";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";

interface FormValues {
  folderName: string;
}

export default function DialogAddProductFolder({
  parentId,
  folderId,
  trigger,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: {
  parentId?: string;
  folderId?: string;
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const { canEdit } = useWorkspaceAccess();
  const formId = useId();
  const productComboboxId = useId();
  const { mutate: addSourceFilesFolder, isPending } =
    useAddSourceFilesFolder(folderId);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const setOpen = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next);
    controlledOnOpenChange?.(next);
  };

  const auth = useAuth();
  const workspaceId = auth?.user?.profile?.workspaceId;

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      folderName: "",
    },
    mode: "onSubmit",
  });

  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedProductName, setSelectedProductName] = useState("");

  const folderName = watch("folderName");
  const isRootFolder = !parentId;

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    const trimmedName = data.folderName.trim();
    if (!trimmedName) return;

    const sourceFilesFolderData = {
      workspace_id: workspaceId as string,
      name: trimmedName,
      type: "folder",
      parentId: parentId,
      ...(selectedProductId && { product_id: selectedProductId }),
    };

    addSourceFilesFolder(sourceFilesFolderData, {
      onSuccess: () => {
        reset();
        setSelectedProductId("");
        setSelectedProductName("");
        setOpen(false);
      },
      onError: () => {
        reset();
        setSelectedProductId("");
        setSelectedProductName("");
        setOpen(false);
      },
    });
  };

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      reset();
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
            <Button size="default" className={PRIMARY_CTA_CLASS}>
              <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
              New folder
            </Button>
          )}
        </DialogTrigger>
      ) : null}
      <AppDialogContent
        title="Create folder"
        description="Enter a name for the new folder in your source files."
        variant="form"
        size="md"
        primaryAction={{
          label: "Create folder",
          loadingLabel: "Creating…",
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
                  placeholder="e.g. EU MDR 2027 Supplement"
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
                <FormFieldLabel
                  htmlFor={productComboboxId}
                  label="Link to product"
                  optional
                />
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
                />
                {selectedProductId ? (
                  <SourceFilesDuplicateProductLinkAlert
                    productId={selectedProductId}
                    productName={selectedProductName}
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
