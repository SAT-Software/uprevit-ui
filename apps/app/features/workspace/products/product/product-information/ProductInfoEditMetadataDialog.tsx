"use client";

import { cn } from "@uprevit/ui/lib/utils";
import { useId, useState } from "react";
import { SECONDARY_ACTION_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { useForm, type SubmitHandler } from "react-hook-form";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Field, FieldError, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupInput,
  InputGroupTextarea,
} from "@uprevit/ui/components/ui/input-group";
import { useUpdateProductTabData } from "@/hooks/product/useUpdateProductTabData";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import { Calendar } from "@uprevit/ui/components/ui/calendar";
import type { ProductMetadata } from "@/types/product";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Calendar03Icon,
  Cancel01Icon,
  CheckmarkCircle01Icon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { useProductAccess } from "@/hooks/product/useProductAccess";

interface FormValues {
  productName: string;
  productDescription: string;
  targetDate: string;
}

function formatDateToLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateStringAsLocal(dateString: string): Date {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export default function ProductInfoEditMetadataDialog({
  productId,
  productMetadata,
}: {
  productId: string;
  productMetadata: ProductMetadata;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [openTargetDate, setOpenTargetDate] = useState(false);
  const { mutate: updateProductTabData, isPending } = useUpdateProductTabData();
  const { canEdit, lockedMessage } = useProductAccess();
  const isContentLocked = !canEdit;

  const initialValues: FormValues = {
    productName: productMetadata?.product_name || "",
    productDescription: productMetadata?.product_description || "",
    targetDate: productMetadata?.target_date
      ? formatDateToLocal(new Date(productMetadata.target_date))
      : "",
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<FormValues>({
    defaultValues: initialValues,
    values: initialValues,
    mode: "onSubmit",
  });

  const targetDateValue = watch("targetDate");

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    if (isContentLocked) return;

    const updateData = {
      id: productId,
      action: "update_product_information",
      tab: "product-information",
      data: {
        product_name: data.productName,
        product_description: data.productDescription,
        target_date: data.targetDate
          ? new Date(data.targetDate).toISOString()
          : null,
      },
    };

    updateProductTabData(updateData, {
      onSuccess: () => {
        setOpen(false);
        reset();
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className="inline-flex"
            tabIndex={isContentLocked ? 0 : undefined}
          >
            <DialogTrigger asChild>
              <Button
                variant="outline"
                disabled={isContentLocked}
                className={cn(SECONDARY_ACTION_CLASS, "h-[34px] gap-1.5")}
              >
                <Icon icon={PencilEdit02Icon} size={14} strokeWidth={1.9} className="text-fg-secondary" />
                Update
              </Button>
            </DialogTrigger>
          </span>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          {isContentLocked
            ? lockedMessage
            : "Edit product name, description, and target date"}
        </TooltipContent>
      </Tooltip>
      <AppDialogContent
        title="Edit Product Details"
        description="Edit product name, description, and target date."
        variant="form"
        size="lg"
        primaryAction={{
          label: "Save Changes",
          loadingLabel: "Saving…",
          form: `edit-product-metadata-form-${id}`,
          type: "submit",
          loading: isPending,
          disabled: isPending,
          icon: CheckmarkCircle01Icon,
        }}
        secondaryAction={{
          label: "Cancel",
          icon: Cancel01Icon,
        }}
      >
        <form
          id={`edit-product-metadata-form-${id}`}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <FieldGroup className="gap-4 p-4">
            <Field data-invalid={!!errors.productName}>
              <FormFieldLabel
                htmlFor={`${id}-product-name`}
                label="Product Name"
                tooltip="Official name of the product as it appears on labeling and documentation."
              />
              <InputGroup size="md" className="bg-background">
                <InputGroupInput
                  id={`${id}-product-name`}
                  placeholder="Enter product name"
                  type="text"
                  aria-invalid={errors.productName ? "true" : "false"}
                  {...register("productName", {
                    required: "Product Name is required",
                  })}
                />
              </InputGroup>
              <FieldError errors={[errors.productName]} />
            </Field>

            <Field data-invalid={!!errors.productDescription}>
              <FormFieldLabel
                htmlFor={`${id}-description`}
                label="Description"
                optional
                tooltip="Longer narrative description of the product beyond the short list summary."
              />
              <InputGroup size="md" className="bg-background">
                <InputGroupTextarea
                  id={`${id}-description`}
                  placeholder="Enter product description"
                  className="min-h-[100px]"
                  aria-invalid={errors.productDescription ? "true" : "false"}
                  {...register("productDescription")}
                />
              </InputGroup>
              <FieldError errors={[errors.productDescription]} />
            </Field>

            <Field data-invalid={!!errors.targetDate}>
              <FormFieldLabel
                htmlFor={`${id}-target-date`}
                label="Target Date"
                optional
                tooltip="Planned target date for completing this product version."
              />
              <Popover open={openTargetDate} onOpenChange={setOpenTargetDate}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="default"
                    id={`${id}-target-date`}
                    className="w-full justify-between font-normal"
                    aria-invalid={errors.targetDate ? "true" : "false"}
                  >
                    {targetDateValue
                      ? parseDateStringAsLocal(
                          targetDateValue,
                        ).toLocaleDateString("en-US", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })
                      : "Select target date"}
                    <Icon icon={Calendar03Icon} size={16} strokeWidth={2} />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-60 overflow-hidden rounded-lg p-0"
                  align="start"
                >
                  <Calendar
                    mode="single"
                    selected={
                      targetDateValue
                        ? parseDateStringAsLocal(targetDateValue)
                        : undefined
                    }
                    captionLayout="dropdown"
                    startMonth={new Date(new Date().getFullYear() - 50, 0)}
                    endMonth={new Date(new Date().getFullYear() + 50, 11)}
                    onSelect={(selectedDate) => {
                      if (selectedDate) {
                        setValue("targetDate", formatDateToLocal(selectedDate));
                      }
                      setOpenTargetDate(false);
                    }}
                    className="w-full"
                  />
                </PopoverContent>
              </Popover>
              <FieldError errors={[errors.targetDate]} />
            </Field>
          </FieldGroup>
        </form>
      </AppDialogContent>
    </Dialog>
  );
}
