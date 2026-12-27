"use client";

import { useId, useMemo, useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import { ProductStageMark } from "@/components/common/ProductStageBadge";
import { useSetProductStage } from "@/hooks/product/useSetProductStage";
import { useProductStages } from "@/hooks/workspace/useProductStages";
import { PRODUCT_STAGE_HINT } from "@/utils/product/product-stage";

const NO_STAGE = "none";

export default function UpdateProductDialog({
  product,
  open,
  onOpenChange,
  contentLocked = false,
  canSetStage = false,
}: {
  product: ProductListItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contentLocked?: boolean;
  canSetStage?: boolean;
}) {
  const id = useId();
  const { mutateAsync: updateProduct, isPending: isUpdating } = useUpdateProduct();
  const { mutateAsync: setStage, isPending: isSettingStage } = useSetProductStage();
  const { stages } = useProductStages();
  const initialStageId = product.stage?.id ?? NO_STAGE;
  const [stageId, setStageId] = useState(initialStageId);
  const isPending = isUpdating || isSettingStage;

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

  const [savedContent, setSavedContent] = useState<FormValues | null>(null);

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const baseline = savedContent ?? initialValues;
    const changes: Partial<FormValues> = {};
    if (!contentLocked) {
      if (data.product_name !== baseline.product_name) changes.product_name = data.product_name;
      if (data.product_description !== baseline.product_description) {
        changes.product_description = data.product_description;
      }
    }
    try {
      if (Object.keys(changes).length) {
        await updateProduct({ _id: product._id, action: "update-product", data: changes });
        setSavedContent(data);
      }
      if (canSetStage && stageId !== initialStageId) {
        await setStage({ productId: product._id, stageId: stageId === NO_STAGE ? null : stageId });
      }
      onOpenChange(false);
      reset();
    } catch {
      return;
    }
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
                  disabled={contentLocked}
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
                  disabled={contentLocked}
                  aria-invalid={errors.product_description ? "true" : "false"}
                  {...register("product_description")}
                />
              </InputGroup>
            </Field>

            <Field>
              <FormFieldLabel
                htmlFor={`${id}-stage`}
                label="Stage"
                tooltip={PRODUCT_STAGE_HINT}
                optional
                className={canSetStage ? undefined : "[&_label]:text-muted-foreground"}
              />
              <Select value={stageId} onValueChange={setStageId} disabled={!canSetStage || isPending}>
                <SelectTrigger id={`${id}-stage`} size="md" className="w-full">
                  <SelectValue placeholder="No stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_STAGE}>
                    <span className="text-muted-foreground">No stage</span>
                  </SelectItem>
                  {stages.map((stage) => (
                    <SelectItem key={stage.id} value={stage.id ?? ""}>
                      <ProductStageMark name={stage.name} color={stage.color} />
                    </SelectItem>
                  ))}
                  {product.stage && !stages.some((stage) => stage.id === product.stage?.id) ? (
                    <SelectItem value={product.stage.id}>
                      <ProductStageMark name={product.stage.name} />
                    </SelectItem>
                  ) : null}
                </SelectContent>
              </Select>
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
