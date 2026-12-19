"use client";

import { useId, useState, useEffect } from "react";
import { PRODUCT_CARD_ACTION_CLASS } from "../ProductTabPrimitives";
import { useForm, SubmitHandler, useFieldArray } from "react-hook-form";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Field, FieldError, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import { useUpdateProductTabData } from "@/hooks/product/useUpdateProductTabData";
import { toast } from "sonner";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Cancel01Icon,
  CustomFieldIcon,
  Delete02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@uprevit/ui/components/ui/tabs";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { useProductAccess } from "@/hooks/product/useProductAccess";

interface ProductData {
  id?: string;
  custom_fields?: Array<{
    _id?: string;
    parent_id?: string | null;
    label: string;
    value: string;
  }>;
}

interface CustomField {
  label: string;
  value: string;
}

interface FormValues {
  customFields: CustomField[];
}

interface CustomFieldEditDialogProps {
  product: ProductData;
  customFieldsData: Array<{
    _id: string;
    parent_id?: string | null;
    label: string;
    value: string;
  }>;
}

export default function ProductInformationCustomFieldEditDialog({
  product,
  customFieldsData,
}: CustomFieldEditDialogProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"add" | "manage">("add");
  const [deleteFieldId, setDeleteFieldId] = useState<string | null>(null);
  const [deleteFieldOpen, setDeleteFieldOpen] = useState(false);
  const { mutate: updateProductTabData, isPending } = useUpdateProductTabData();
  const { canEdit, lockedMessage } = useProductAccess();
  const isContentLocked = !canEdit;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
  } = useForm<FormValues>({
    defaultValues: {
      customFields: [{ label: "", value: "" }],
    },
    mode: "onSubmit",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "customFields",
  });

  const {
    register: registerManage,
    control: controlManage,
    reset: resetManage,
    getValues: getValuesManage,
    formState: { errors: errorsManage },
  } = useForm<{
    existingFields: Array<{
      _id: string;
      parent_id?: string | null;
      label: string;
      value: string;
    }>;
  }>({
    defaultValues: {
      existingFields: [],
    },
  });

  const { fields: manageFields } = useFieldArray({
    control: controlManage,
    name: "existingFields",
  });

  useEffect(() => {
    if (customFieldsData) {
      resetManage({
        existingFields: customFieldsData.map((f) => ({
          _id: f._id || "",
          parent_id: f.parent_id ?? null,
          label: f.label,
          value: f.value,
        })),
      });
    }
  }, [customFieldsData, resetManage]);

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    if (isContentLocked) {
      return;
    }

    if (!product?.id) {
      toast.error("Product ID is missing");
      return;
    }

    const validFields = data.customFields.filter(
      (field) => field.label.trim() !== "" || field.value.trim() !== "",
    );

    if (validFields.length === 0) {
      toast.error("No valid fields to add");
      return;
    }

    const updateData = {
      id: product.id,
      action: "add_custom_field",
      tab: "product-information",
      data: [
        {
          label: validFields[0].label,
          value: validFields[0].value,
        },
      ],
    };

    updateProductTabData(updateData, {
      onSuccess: () => {
        reset();
        setOpen(false);
        remove(fields.length - 1);
        append({ label: "", value: "" });
      },
    });
  };

  const handleUpdateCustomField = async (
    fieldId: string,
    label: string,
    value: string,
  ) => {
    if (isContentLocked) {
      return;
    }

    if (!product?.id) {
      toast.error("Product ID is missing");
      return;
    }

    const allCustomFields = customFieldsData?.map((field) =>
      field._id === fieldId ? { ...field, label: label, value: value } : field,
    );

    const updateData = {
      id: product.id,
      action: "update_custom_field",
      tab: "product-information",
      data:
        allCustomFields?.map((field) => ({
          id: field._id!,
          label: field.label,
          value: field.value,
        })) || [],
    };

    updateProductTabData(updateData, {
      onSuccess: () => {
        toast.success("Custom field updated successfully");
        reset();
        setOpen(false);
      },
    });
  };

  const handleDeleteCustomField = async (fieldId: string) => {
    if (isContentLocked) {
      return;
    }

    if (!product?.id) {
      toast.error("Product ID is missing");
      return;
    }

    const deleteData = {
      id: product.id,
      action: "delete_custom_field",
      tab: "product-information",
      data: {
        id: fieldId,
      },
    };

    updateProductTabData(deleteData, {
      onSuccess: () => {
        toast.success("Custom field deleted successfully");
        reset();
        setOpen(false);
        setDeleteFieldOpen(false);
        setDeleteFieldId(null);
      },
      onError: () => {
        setDeleteFieldOpen(false);
        setDeleteFieldId(null);
      },
    });
  };

  const removeCustomField = (index: number) => {
    remove(index);
  };

  return (
    <>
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
                  className={PRODUCT_CARD_ACTION_CLASS}
                >
                  <Icon icon={CustomFieldIcon} size={13} strokeWidth={1.9} />
                  Manage Custom Fields
                </Button>
              </DialogTrigger>
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            {isContentLocked
              ? lockedMessage
              : "Add and manage custom fields"}
          </TooltipContent>
        </Tooltip>
        <AppDialogContent
          title="Manage custom fields"
          description="Add custom product metadata or edit existing fields."
          variant="form"
          size="lg"
          primaryAction={
            activeTab === "add"
              ? {
                  label: "Add field",
                  loadingLabel: "Adding…",
                  form: `edit-custom-fields-form-${id}`,
                  type: "submit",
                  loading: isPending,
                  disabled: isPending || isContentLocked,
                }
              : undefined
          }
          secondaryAction={{
            label: "Close",
          }}
        >
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as "add" | "manage")}
            className="gap-0"
          >
            <div className="flex h-10 shrink-0 items-center border-b border-separator px-5">
              <TabsList variant="line" className="gap-4">
                <TabsTrigger value="add" className="px-0 text-body-s">
                  Add new field
                </TabsTrigger>
                <TabsTrigger value="manage" className="px-0 text-body-s">
                  Manage existing
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="add" className="mt-0">
              <form
                id={`edit-custom-fields-form-${id}`}
                onSubmit={handleSubmit(onSubmit)}
                noValidate
              >
                <FieldGroup className="gap-4 p-5">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="space-y-3 rounded-lg border border-stroke-primary bg-subtle p-4 dark:border-edge-2 dark:bg-surface-2"
                    >
                      {fields.length > 1 ? (
                        <div className="flex items-center justify-between">
                          <span className="text-label font-medium text-muted-foreground">
                            New field
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeCustomField(index)}
                            className="size-6 p-0"
                            aria-label="Remove field"
                          >
                            <Icon
                              icon={Cancel01Icon}
                              size={14}
                              strokeWidth={2}
                            />
                          </Button>
                        </div>
                      ) : null}

                      <Field
                        data-invalid={!!errors.customFields?.[index]?.label}
                      >
                        <FormFieldLabel
                          htmlFor={`${id}-field-name-${index}`}
                          label="Field label"
                        />
                        <InputGroup size="md" className="bg-card">
                          <InputGroupInput
                            id={`${id}-field-name-${index}`}
                            placeholder="e.g. Shelf Life"
                            type="text"
                            {...register(
                              `customFields.${index}.label` as const,
                              {
                                required: "Label is required",
                              },
                            )}
                          />
                        </InputGroup>
                        <FieldError
                          errors={[errors.customFields?.[index]?.label]}
                        />
                      </Field>

                      <Field
                        data-invalid={!!errors.customFields?.[index]?.value}
                      >
                        <FormFieldLabel
                          htmlFor={`${id}-field-value-${index}`}
                          label="Field value"
                        />
                        <InputGroup size="md" className="bg-card">
                          <InputGroupInput
                            id={`${id}-field-value-${index}`}
                            placeholder="e.g. 36 months"
                            type="text"
                            {...register(
                              `customFields.${index}.value` as const,
                              {
                                required: "Value is required",
                              },
                            )}
                          />
                        </InputGroup>
                        <FieldError
                          errors={[errors.customFields?.[index]?.value]}
                        />
                      </Field>
                    </div>
                  ))}
                </FieldGroup>
              </form>
            </TabsContent>

            <TabsContent value="manage" className="mt-0">
              <form className="p-5" onSubmit={(e) => e.preventDefault()}>
                <FieldGroup className="gap-3">
                  {manageFields.length > 0 ? (
                    manageFields.map((field, index) => (
                      <div
                        key={field.id}
                        className="space-y-3 rounded-lg border border-stroke-primary bg-subtle p-3.5 dark:border-edge-2 dark:bg-surface-2"
                      >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <Field
                            data-invalid={
                              !!errorsManage.existingFields?.[index]?.label
                            }
                          >
                            <FormFieldLabel label="Field label" />
                            <InputGroup size="md" className="bg-card">
                              <InputGroupInput
                                placeholder="Enter field label"
                                type="text"
                                {...registerManage(
                                  `existingFields.${index}.label` as const,
                                  { required: "Label is required" },
                                )}
                              />
                            </InputGroup>
                            <FieldError
                              errors={[
                                errorsManage.existingFields?.[index]?.label,
                              ]}
                            />
                          </Field>

                          <Field
                            data-invalid={
                              !!errorsManage.existingFields?.[index]?.value
                            }
                          >
                            <FormFieldLabel label="Field value" />
                            <InputGroup size="md" className="bg-card">
                              <InputGroupInput
                                placeholder="Enter field value"
                                type="text"
                                {...registerManage(
                                  `existingFields.${index}.value` as const,
                                  { required: "Value is required" },
                                )}
                              />
                            </InputGroup>
                            <FieldError
                              errors={[
                                errorsManage.existingFields?.[index]?.value,
                              ]}
                            />
                          </Field>
                        </div>

                        <div className="flex items-center justify-end gap-1.5">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="invert"
                                size="sm"
                                className="h-7 gap-1.5 rounded-sm px-2.5 has-[>svg]:px-2.5 text-label font-medium shadow-none"
                                onClick={() => {
                                  const data = getValuesManage(
                                    `existingFields.${index}`,
                                  );
                                  handleUpdateCustomField(
                                    data._id,
                                    data.label,
                                    data.value,
                                  );
                                }}
                                disabled={isPending || isContentLocked}
                              >
                                <Icon
                                  icon={Tick02Icon}
                                  size={13}
                                  strokeWidth={2.2}
                                />
                                Save changes
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom">
                              Save changes
                            </TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon-xs"
                                aria-label="Delete custom field"
                                onClick={() => {
                                  setDeleteFieldId(field._id);
                                  setDeleteFieldOpen(true);
                                }}
                                disabled={isPending || isContentLocked}
                              >
                                <Icon
                                  icon={Delete02Icon}
                                  size={13}
                                  strokeWidth={1.9}
                                />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom">
                              Delete field
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center">
                      <p className="text-body-s font-medium text-foreground">
                        No custom fields yet
                      </p>
                      <p className="mt-1 text-label text-muted-foreground">
                        Switch to &quot;Add new field&quot; to create your first custom field.
                      </p>
                    </div>
                  )}
                </FieldGroup>
              </form>
            </TabsContent>
          </Tabs>
        </AppDialogContent>
      </Dialog>

      <Dialog open={deleteFieldOpen} onOpenChange={setDeleteFieldOpen}>
        <AppDialogContent
          title="Delete custom field?"
          variant="confirm-destructive"
          size="sm"
          confirmContent={{
            heading: (() => {
              const targetLabel = customFieldsData?.find(
                (item) => item._id === deleteFieldId,
              )?.label;
              return targetLabel
                ? `Delete “${targetLabel}”?`
                : "Delete this custom field?";
            })(),
            message:
              "Deleting this custom field permanently removes it from this product version. This action cannot be undone.",
            icon: Delete02Icon,
          }}
          primaryAction={{
            label: "Delete field",
            loadingLabel: "Deleting…",
            onClick: () => {
              if (deleteFieldId) {
                handleDeleteCustomField(deleteFieldId);
              }
            },
            loading: isPending,
            disabled: isPending || isContentLocked,
            variant: "destructive",
          }}
          secondaryAction={{
            label: "Cancel",
            disabled: isPending,
          }}
        />
      </Dialog>
    </>
  );
}
