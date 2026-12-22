"use client";

import { useId, useLayoutEffect, useState } from "react";
import { Alert02Icon, AlertCircleIcon, FolderAddIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Field, FieldError } from "@uprevit/ui/components/ui/field";
import { InputGroup, InputGroupInput, InputGroupTextarea } from "@uprevit/ui/components/ui/input-group";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@uprevit/ui/components/ui/sheet";
import { cn } from "@uprevit/ui/lib/utils";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { NEUTRAL_BADGE_SURFACE } from "@/components/common/ProductStatusBadge";
import { getErrorMessage } from "@/lib/api-error";
import {
  PRODUCT_CARD_ACTION_CLASS,
  PRODUCT_TAB_COUNT_CLASS,
  ProductCodeChip,
} from "@/features/workspace/products/product/ProductTabPrimitives";
import type { ImportedProduct, ImportIssue } from "@/types/product-import";
import {
  IMPORT_COUNTRY_OPTIONS,
  IMPORT_DEVICE_CLASS_OPTIONS,
  IMPORT_MARKET_OPTIONS,
} from "@/utils/product/product-import-fields";
import type { ImportRow } from "@/utils/product/product-import-review";
import { ProductImportDestination } from "./ProductImportDestination";
import { ProductImportStatusBadge } from "./ProductImportStatusBadge";

type InfoField = keyof ImportedProduct["product_information"];

const INFO_FIELDS: Array<{ field: InfoField; label: string; options?: string[] }> = [
  { field: "market_geography", label: "Market / Geography", options: IMPORT_MARKET_OPTIONS },
  { field: "country_of_origin", label: "Country of Origin", options: IMPORT_COUNTRY_OPTIONS },
  { field: "oem_contract_manufacturer", label: "OEM / Contract Manufacturer" },
  { field: "commercial_clinical", label: "Commercial / Clinical", options: ["Commercial", "Clinical"] },
  { field: "manufacturing_location", label: "Manufacturing Location" },
  { field: "class_of_device", label: "Class of Device", options: IMPORT_DEVICE_CLASS_OPTIONS },
  { field: "basic_udi_di", label: "Basic UDI-DI" },
];

function Section({ title, count, action, children }: { title: string; count?: number; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-b border-separator px-5 py-4 last:border-0">
      <div className="flex min-h-[30px] items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-body-s leading-4 font-medium text-foreground">
          {title}
          {count !== undefined && <span className={PRODUCT_TAB_COUNT_CLASS}>{count}</span>}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-label text-faint-foreground">{children}</p>;
}

function fieldErrors(issues: ImportIssue[], field: string) {
  return issues.filter((issue) => issue.field === field && issue.level === "error").map((issue) => ({ message: issue.message }));
}

interface ProductImportDetailsSheetProps {
  row: ImportRow | null;
  excludedColumns: Set<string>;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
  onSave: (product: ImportedProduct) => Promise<void>;
  onAssignProject: (trigger: HTMLElement) => void;
}

export function ProductImportDetailsSheet({ row, onOpenChange, onCloseAutoFocus, ...props }: ProductImportDetailsSheetProps) {
  const [pending, setPending] = useState({ dirty: false, saving: false });
  const handleOpenChange = (open: boolean) => {
    if (!open && (pending.saving || (pending.dirty && !window.confirm("Discard your unsaved changes to this product?")))) return;
    onOpenChange(open);
  };
  return (
    <Sheet open={!!row} onOpenChange={handleOpenChange}>
      <SheetContent
        className="flex flex-col gap-0 overflow-hidden bg-card p-0 sm:max-w-[520px] dark:border-edge-2"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <SheetHeader className="static flex h-auto w-full shrink-0 flex-row items-center gap-2 border-b border-separator bg-card px-5 py-3.5 pr-12">
          <SheetTitle className="font-sans text-[15px] leading-5 font-semibold text-foreground">Product details</SheetTitle>
          {row?.product.product_plan_number ? (
            <ProductCodeChip className="max-w-[220px] truncate">{row.product.product_plan_number}</ProductCodeChip>
          ) : null}
          <SheetDescription className="sr-only">Review and fix what the import read for this product</SheetDescription>
        </SheetHeader>
        {row && <ProductImportDetailsForm key={row.product.row} row={row} onPendingChange={setPending} onClose={() => handleOpenChange(false)} {...props} />}
      </SheetContent>
    </Sheet>
  );
}

function ProductImportDetailsForm({
  row,
  excludedColumns,
  onSave,
  onAssignProject,
  onClose,
  onPendingChange,
}: Omit<ProductImportDetailsSheetProps, "row" | "onOpenChange" | "onCloseAutoFocus"> & {
  row: ImportRow;
  onClose: () => void;
  onPendingChange: (pending: { dirty: boolean; saving: boolean }) => void;
}) {
  const id = useId();
  const { product } = row;
  const [draft, setDraft] = useState<ImportedProduct>(product);
  const [base, setBase] = useState(product);
  if (base !== product) {
    setBase(product);
    setDraft(product);
  }
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(product);
  useLayoutEffect(() => {
    onPendingChange({ dirty, saving });
    return () => onPendingChange({ dirty: false, saving: false });
  }, [dirty, onPendingChange, saving]);
  const customFields = draft.custom_fields.filter((field) => !excludedColumns.has(field.label));
  const dateErrors = draft.issues.some((issue) => issue.field === "target_date") ? fieldErrors(row.issues, "target_date") : [];
  const errorCount = row.issues.filter((issue) => issue.level === "error").length;

  const set = (patch: Partial<ImportedProduct>) => setDraft((current) => ({ ...current, ...patch }));
  const setInfo = (field: InfoField, value: string) =>
    setDraft((current) => ({ ...current, product_information: { ...current.product_information, [field]: value } }));
  const setCustom = (label: string, value: string) =>
    setDraft((current) => ({
      ...current,
      custom_fields: current.custom_fields.map((field) => (field.label === label ? { ...field, value } : field)),
    }));

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const trimmed: ImportedProduct = {
        ...draft,
        product_plan_number: draft.product_plan_number.trim(),
        product_name: draft.product_name.trim(),
        product_description: draft.product_description.trim(),
        target_date: draft.target_date || null,
        product_information: Object.fromEntries(
          Object.entries(draft.product_information).map(([key, value]) => [key, value.trim()]),
        ) as ImportedProduct["product_information"],
        custom_fields: draft.custom_fields.map((field) => ({ ...field, value: field.value.trim() })),
      };
      await onSave(trimmed);
    } catch (caught) {
      setSaveError(getErrorMessage(caught, "The changes couldn't be checked against your workspace. Try again."));
    } finally {
      setSaving(false);
    }
  };

  const textField = (field: "product_plan_number" | "product_name", label: string, tooltip?: string) => {
    const errors = fieldErrors(row.issues, field);
    return (
      <Field data-invalid={errors.length > 0}>
        <FormFieldLabel htmlFor={`${id}-${field}`} label={label} tooltip={tooltip} />
        <InputGroup size="md" className="bg-background">
          <InputGroupInput
            id={`${id}-${field}`}
            value={draft[field]}
            onChange={(event) => set({ [field]: event.target.value })}
            aria-invalid={errors.length > 0}
            className={field === "product_plan_number" ? "font-ui tabular-nums" : undefined}
          />
        </InputGroup>
        <FieldError errors={errors} />
      </Field>
    );
  };

  return (
    <>
      <fieldset disabled={saving} className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-2 border-b border-separator px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <ProductImportStatusBadge row={row} />
            <span className="text-label text-muted-foreground tabular-nums">Row {product.row} on Products</span>
          </div>
          <p className={cn("font-sans text-[17px] leading-6 font-medium tracking-[-0.01em] text-pretty", product.product_name ? "text-foreground" : "text-faint-foreground")}>
            {product.product_name || "No product name"}
          </p>
          {errorCount > 0 && (
            <p className="text-body-s leading-5 text-muted-foreground text-pretty">
              Fix the fields marked below and save. Standards, languages and label components can only be changed in the file.
            </p>
          )}
        </div>

        {row.issues.length > 0 && (
          <Section title="Problems" count={row.issues.length}>
            <ul className="flex flex-col gap-2">
              {row.issues.map((issue, index) => (
                <li key={index} className="flex gap-2 text-body-s leading-5 text-foreground">
                  <Icon
                    icon={issue.level === "error" ? AlertCircleIcon : Alert02Icon}
                    size={15}
                    strokeWidth={1.9}
                    className={cn("mt-[3px] shrink-0", issue.level === "error" ? "text-destructive" : "text-warning-foreground")}
                  />
                  <span className="text-pretty">
                    <span className="sr-only">{issue.level === "error" ? "Error: " : "Warning: "}</span>
                    {issue.message}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section
          title="Project"
          action={
            <Button
              type="button"
              variant="outline"
              className={PRODUCT_CARD_ACTION_CLASS}
              onClick={(event) => onAssignProject(event.currentTarget)}
            >
              <Icon icon={FolderAddIcon} size={14} strokeWidth={1.9} />
              {row.destination.kind === "none" ? "Assign project" : "Change project"}
            </Button>
          }
        >
          <ProductImportDestination row={row} />
          {product.project && row.destination.kind === "none" && (
            <p className="text-label text-muted-foreground">The file says &ldquo;{product.project}&rdquo;.</p>
          )}
        </Section>

        <Section title="Product">
          <div className="flex flex-col gap-3.5">
            {textField("product_plan_number", "Product Plan Number", "Must be unique in your workspace")}
            {textField("product_name", "Product Name")}
            <Field data-invalid={fieldErrors(row.issues, "product_description").length > 0}>
              <FormFieldLabel htmlFor={`${id}-description`} label="Product Description" />
              <InputGroup size="md" className="bg-background">
                <InputGroupTextarea
                  id={`${id}-description`}
                  value={draft.product_description}
                  onChange={(event) => set({ product_description: event.target.value })}
                  aria-invalid={fieldErrors(row.issues, "product_description").length > 0}
                  className="min-h-20"
                />
              </InputGroup>
              <FieldError errors={fieldErrors(row.issues, "product_description")} />
            </Field>
            <Field data-invalid={dateErrors.length > 0}>
              <FormFieldLabel htmlFor={`${id}-target-date`} label="Target Date" optional />
              <InputGroup size="md" className="bg-background">
                <InputGroupInput
                  id={`${id}-target-date`}
                  type="date"
                  value={draft.target_date ?? ""}
                  onChange={(event) => set({ target_date: event.target.value || null })}
                  aria-invalid={dateErrors.length > 0}
                  className="font-ui tabular-nums"
                />
              </InputGroup>
              {dateErrors.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <FieldError errors={dateErrors} />
                  {!draft.target_date && (
                    <button
                      type="button"
                      onClick={() => set({ issues: draft.issues.filter((issue) => issue.field !== "target_date") })}
                      className="cursor-pointer rounded-sm text-label font-medium text-foreground underline underline-offset-2 hover:text-fg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Leave it blank
                    </button>
                  )}
                </div>
              )}
            </Field>
          </div>
        </Section>

        <Section title="Product information">
          <div className="grid gap-3.5 sm:grid-cols-2">
            {INFO_FIELDS.map(({ field, label, options }) => {
              const errors = fieldErrors(row.issues, field);
              return (
                <Field key={field} data-invalid={errors.length > 0}>
                  <FormFieldLabel htmlFor={`${id}-${field}`} label={label} />
                  <InputGroup size="md" className="bg-background">
                    <InputGroupInput
                      id={`${id}-${field}`}
                      value={draft.product_information[field]}
                      onChange={(event) => setInfo(field, event.target.value)}
                      list={options ? `${id}-${field}-options` : undefined}
                      aria-invalid={errors.length > 0}
                    />
                  </InputGroup>
                  {options && (
                    <datalist id={`${id}-${field}-options`}>
                      {options.map((option) => (
                        <option key={option} value={option} />
                      ))}
                    </datalist>
                  )}
                  <FieldError errors={errors} />
                </Field>
              );
            })}
            {customFields.map((field) => (
              <Field key={field.label}>
                <FormFieldLabel htmlFor={`${id}-custom-${field.label}`} label={field.label} tooltip="Custom field" />
                <InputGroup size="md" className="bg-background">
                  <InputGroupInput
                    id={`${id}-custom-${field.label}`}
                    value={field.value}
                    onChange={(event) => setCustom(field.label, event.target.value)}
                  />
                </InputGroup>
              </Field>
            ))}
          </div>
        </Section>

        <Section title="Standards" count={product.compliance.length}>
          {product.compliance.length ? (
            <ul className="flex flex-wrap gap-1.5">
              {product.compliance.map((item) => (
                <li
                  key={item.standard}
                  className={cn("inline-flex max-w-full items-center gap-1 rounded-sm px-2 py-0.5 text-label leading-4 font-medium", NEUTRAL_BADGE_SURFACE)}
                >
                  <span className="break-words">{item.standard}</span>
                  {item.custom && <span className="font-normal text-muted-foreground">· Custom</span>}
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No standards marked Yes.</Empty>
          )}
        </Section>

        <Section title="Languages" count={product.languages.length}>
          {product.languages.length ? (
            <p className="text-body-s leading-5 text-foreground text-pretty">{product.languages.map((language) => language.name).join(", ")}</p>
          ) : (
            <Empty>No languages marked Yes.</Empty>
          )}
        </Section>

        <Section title="Label components" count={product.label_components.length}>
          {product.label_components.length ? (
            <ul className="divide-y divide-separator overflow-hidden rounded-lg border border-stroke-primary dark:border-edge-2">
              {product.label_components.map((component, index) => (
                <li key={`${component.component_number}-${index}`} className="flex flex-col gap-1 px-3 py-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-ui text-label leading-4 font-medium text-foreground tabular-nums">{component.component_number || "No number"}</span>
                    <span className="text-caption text-muted-foreground">
                      {component.component_type === "Preprinted" ? "Pre-printed" : component.component_type}
                    </span>
                  </div>
                  {component.component_description && <p className="text-body-s leading-5 text-foreground text-pretty">{component.component_description}</p>}
                  <p className="text-label text-muted-foreground">
                    {[component.label_type.join(", "), component.dimensions, component.print_direction].filter(Boolean).join(" · ") || "No other details"}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No label components.</Empty>
          )}
        </Section>
      </fieldset>

      <div className="flex shrink-0 flex-col gap-2 border-t border-separator bg-card px-5 py-3">
        {saveError && (
          <p role="alert" className="text-label text-destructive">
            {saveError}
          </p>
        )}
        <div className="flex items-center justify-between gap-2">
          <p className="text-label text-muted-foreground" aria-live="polite">
            {dirty ? "Unsaved changes" : "No changes"}
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              className={PRODUCT_CARD_ACTION_CLASS}
              onClick={() => (dirty ? setDraft(product) : onClose())}
            >
              {dirty ? "Discard" : "Close"}
            </Button>
            <Button
              type="button"
              variant="invert"
              disabled={!dirty || saving}
              onClick={save}
              className="h-[30px] gap-1.5 rounded-[7px] px-3 text-[12.5px] leading-4 font-medium"
            >
              {saving ? "Checking…" : "Save changes"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
