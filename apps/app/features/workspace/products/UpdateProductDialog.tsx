"use client";

import { useId, useMemo } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Field, FieldError, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupInput,
  InputGroupTextarea,
} from "@uprevit/ui/components/ui/input-group";
import { ProductListItem } from "./productListItem";
import { useUpdateProduct } from "@/hooks/product/useUpdateProduct";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { PRODUCT_STATUS_LABELS } from "@/utils/product/product-lifecycle";

export default function UpdateProductDialog({
  product,
  open,
  onOpenChange,
}: {
  product: ProductListItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const id = useId();
  const { mutate: updateProduct, isPending } = useUpdateProduct();

  type FormValues = {
    product_name: string;
    product_description: string;
  };

  const initialValues = useMemo(
    () => ({
      product_name: product.product_name || "",
      product_description: product.product_description || "",
    }),
    [product],
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    defaultValues: initialValues,
    mode: "onSubmit",
    values: initialValues,
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    updateProduct(
      {
        _id: product._id,
        action: "update-product",
        data: {
          _id: product._id,
          product_name: data.product_name,
          product_description: data.product_description,
        },
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          reset();
        },
        onError: () => {
          onOpenChange(false);
          reset();
        },
      },
    );
  };

  const statusLabel = product.status
    ? (PRODUCT_STATUS_LABELS[product.status] ?? product.status)
    : "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title="Update Product"
        description="Update product details."
        variant="form"
        size="lg"
        className="sm:max-w-[580px]"
        primaryAction={{
          label: "Update Product",
          loadingLabel: "Updating…",
          form: `update-product-form-${id}`,
          type: "submit",
          loading: isPending,
          disabled: isPending,
        }}
        secondaryAction={{
          label: "Cancel",
        }}
      >
        <form
          id={`update-product-form-${id}`}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <FieldGroup className="gap-3.5 p-5">
            <Field>
              <FormFieldLabel
                htmlFor={`${id}-ppn`}
                label="Product Plan Number (PPN)"
                className="[&_label]:text-muted-foreground"
              />
              <InputGroup size="md" className="bg-muted">
                <InputGroupInput
                  id={`${id}-ppn`}
                  defaultValue={product.product_plan_number || ""}
                  type="text"
                  className="font-ui tabular-nums"
                  disabled
                />
              </InputGroup>
            </Field>

            <Field data-invalid={!!errors.product_name}>
              <FormFieldLabel
                htmlFor={`${id}-product-name`}
                label="Product Name"
              />
              <InputGroup size="md" className="bg-background">
                <InputGroupInput
                  id={`${id}-product-name`}
                  placeholder="Enter product name"
                  type="text"
                  aria-invalid={errors.product_name ? "true" : "false"}
                  {...register("product_name", {
                    required: "Product name is required",
                  })}
                />
              </InputGroup>
              <FieldError errors={[errors.product_name]} />
            </Field>

            <Field>
              <FormFieldLabel
                htmlFor={`${id}-description`}
                label="Description"
                optional
              />
              <InputGroup size="md" className="bg-background">
                <InputGroupTextarea
                  id={`${id}-description`}
                  placeholder="Enter product description"
                  className="min-h-[72px] resize-none"
                  aria-invalid={errors.product_description ? "true" : "false"}
                  {...register("product_description")}
                />
              </InputGroup>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FormFieldLabel
                  htmlFor={`${id}-department`}
                  label="Department"
                  className="[&_label]:text-muted-foreground"
                />
                <InputGroup size="md" className="bg-muted">
                  <InputGroupInput
                    id={`${id}-department`}
                    defaultValue={
                      product.department?.[0]?.department_name ??
                      product.department_id
                    }
                    type="text"
                    disabled
                  />
                </InputGroup>
              </Field>

              <Field>
                <FormFieldLabel
                  htmlFor={`${id}-project`}
                  label="Project"
                  className="[&_label]:text-muted-foreground"
                />
                <InputGroup size="md" className="bg-muted">
                  <InputGroupInput
                    id={`${id}-project`}
                    defaultValue={
                      product.project?.[0]?.project_name ?? product.project_id
                    }
                    type="text"
                    disabled
                  />
                </InputGroup>
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FormFieldLabel
                  htmlFor={`${id}-version`}
                  label="Version"
                  className="[&_label]:text-muted-foreground"
                />
                <InputGroup size="md" className="bg-muted">
                  <InputGroupInput
                    id={`${id}-version`}
                    defaultValue={String(product.version ?? "")}
                    type="text"
                    className="font-ui tabular-nums"
                    disabled
                  />
                </InputGroup>
              </Field>

              <Field>
                <FormFieldLabel
                  htmlFor={`${id}-status`}
                  label="Status"
                  className="[&_label]:text-muted-foreground"
                />
                <InputGroup size="md" className="bg-muted">
                  <InputGroupInput
                    id={`${id}-status`}
                    defaultValue={statusLabel}
                    type="text"
                    disabled
                  />
                </InputGroup>
              </Field>
            </div>
          </FieldGroup>
        </form>
      </AppDialogContent>
    </Dialog>
  );
}
