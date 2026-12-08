"use client";

import { Fragment, useMemo, useState } from "react";
import {
  Cancel01Icon,
  Tick01Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@uprevit/ui/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import { Input } from "@uprevit/ui/components/ui/input";
import { Button } from "@uprevit/ui/components/ui/button";
import { TagInput, Tag } from "@uprevit/ui/components/ui/tag-input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import {
  NEUTRAL_BADGE_SURFACE,
  PRODUCT_STATUS_STYLES,
  ProductStatusBadge,
} from "@/components/common/ProductStatusBadge";
import type { ProductStatus } from "@/types/product";
import { QueryCondition } from "@/types/reports";
import {
  FILTER_ENTITY_GROUPS,
  FIELD_OPERATORS,
  NO_VALUE_OPERATORS,
  ARRAY_FIELD_OPERATORS,
  getCategoryForCondition,
  getFieldOptions,
  getFilterCategory,
  getQueryableField,
  type FilterCategory,
  type Operator,
} from "@/data/reports-config";

interface ConditionRowProps {
  condition: QueryCondition;
  onUpdate: (updates: Partial<Omit<QueryCondition, "id">>) => void;
  onRemove: () => void;
  position: number;
}

export const CONDITION_CONTROL_CLASS =
  "h-8 shrink-0 justify-between gap-1.5 rounded-[7px] border-border bg-card px-2.5 text-body-s font-normal text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.03)] hover:bg-card dark:border-edge-3 dark:bg-surface-2 [&_svg]:text-faint-foreground";

const INPUT_TYPES: Partial<Record<string, string>> = {
  number: "number",
  count: "number",
  date: "date",
};

const matchesTokens = (haystack: string, tokens: string[]) =>
  tokens.every((token) => haystack.includes(token));

const encodeFieldValue = (tab: string, key: string) => `${tab}:${key}`;

const decodeFieldValue = (encoded: string) => {
  const separatorIndex = encoded.indexOf(":");
  if (separatorIndex === -1) return { tab: "", key: encoded };
  return {
    tab: encoded.slice(0, separatorIndex),
    key: encoded.slice(separatorIndex + 1),
  };
};

function ReportCategoryPicker({
  selectedCategory,
  position,
  onSelect,
}: {
  selectedCategory?: FilterCategory;
  position: number;
  onSelect: (category: FilterCategory) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredEntities = useMemo(() => {
    const tokens = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return FILTER_ENTITY_GROUPS;

    return FILTER_ENTITY_GROUPS.map((entity) => ({
      ...entity,
      categories: entity.categories.filter((category) => {
        const fieldKeywords = category.fieldGroups.flatMap((group) => [
          group.label ?? "",
          ...group.fields.flatMap((field) => [
            field.label,
            ...(field.keywords ?? []),
          ]),
        ]);
        const haystack = [entity.label, category.label, ...fieldKeywords]
          .join(" ")
          .toLowerCase();
        return matchesTokens(haystack, tokens);
      }),
    })).filter((entity) => entity.categories.length > 0);
  }, [search]);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) setSearch("");
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label={`Condition ${position} category`}
          className={cn(CONDITION_CONTROL_CLASS, "w-[176px]")}
        >
          <span
            className={cn(
              "truncate",
              !selectedCategory && "text-muted-foreground",
            )}
          >
            {selectedCategory ? selectedCategory.label : "Category"}
          </span>
          <Icon icon={UnfoldMoreIcon} size={13} strokeWidth={1.6} />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-64 p-0"
        align="start"
        onWheel={(event) => event.stopPropagation()}
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search categories…"
            className="h-9"
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className="max-h-80">
            {filteredEntities.length === 0 ? (
              <CommandEmpty>No matching categories found.</CommandEmpty>
            ) : (
              filteredEntities.map((entity, entityIndex) => {
                const coreCategories = entity.categories.filter(
                  (category) => !category.isProductTab,
                );
                const tabCategories = entity.categories.filter(
                  (category) => category.isProductTab,
                );

                return (
                  <Fragment key={entity.id}>
                    {entityIndex > 0 ? <CommandSeparator /> : null}
                    {coreCategories.length > 0 ? (
                      <CommandGroup heading={entity.label}>
                        {coreCategories.map((category) => {
                          const isSelected =
                            selectedCategory?.id === category.id;
                          return (
                            <CommandItem
                              key={category.id}
                              value={category.id}
                              onSelect={() => {
                                onSelect(category);
                                handleOpenChange(false);
                              }}
                              className="justify-between"
                            >
                              <span className="truncate">{category.label}</span>
                              <Icon
                                icon={Tick01Icon}
                                size={14}
                                className={cn(
                                  "shrink-0",
                                  isSelected ? "opacity-100" : "opacity-0",
                                )}
                              />
                            </CommandItem>
                          );
                        })}
                      </CommandGroup>
                    ) : null}
                    {tabCategories.length > 0 ? (
                      <>
                        {coreCategories.length > 0 ? (
                          <CommandSeparator />
                        ) : null}
                        <CommandGroup heading="Product Tabs">
                          {tabCategories.map((category) => {
                            const isSelected =
                              selectedCategory?.id === category.id;
                            return (
                              <CommandItem
                                key={category.id}
                                value={category.id}
                                onSelect={() => {
                                  onSelect(category);
                                  handleOpenChange(false);
                                }}
                                className="justify-between"
                              >
                                <span className="truncate">
                                  {category.label}
                                </span>
                                <Icon
                                  icon={Tick01Icon}
                                  size={14}
                                  className={cn(
                                    "shrink-0",
                                    isSelected ? "opacity-100" : "opacity-0",
                                  )}
                                />
                              </CommandItem>
                            );
                          })}
                        </CommandGroup>
                      </>
                    ) : null}
                  </Fragment>
                );
              })
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function ReportOptionPicker({
  options,
  value,
  multiple,
  position,
  dotClass,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string | string[];
  multiple: boolean;
  position: number;
  dotClass?: (value: string) => string | undefined;
  onChange: (next: string | string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const selectedValues = useMemo(
    () => (Array.isArray(value) ? value : value ? [value] : []),
    [value],
  );

  const selectedLabels = useMemo(
    () =>
      selectedValues.map(
        (selected) =>
          options.find((option) => option.value === selected)?.label ??
          selected,
      ),
    [options, selectedValues],
  );

  const toggleOption = (optionValue: string) => {
    if (!multiple) {
      onChange(optionValue);
      setOpen(false);
      return;
    }
    const next = selectedValues.includes(optionValue)
      ? selectedValues.filter((item) => item !== optionValue)
      : [...selectedValues, optionValue];
    onChange(next);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`Condition ${position} value`}
          className={cn(
            CONDITION_CONTROL_CLASS,
            "flex min-w-40 flex-1 cursor-pointer items-center border pl-1.5 outline-none focus-visible:border-foreground/25 focus-visible:ring-[3px] focus-visible:ring-foreground/5",
            open && "border-foreground/25 ring-[3px] ring-foreground/5",
            (selectedValues.length === 0 || !multiple) && "pl-2.5",
          )}
        >
          {selectedValues.length === 0 || !multiple ? (
            <span
              className={cn(
                "truncate",
                selectedValues.length === 0 && "text-muted-foreground",
              )}
            >
              {selectedLabels[0] ?? (multiple ? "Select values…" : "Select value…")}
            </span>
          ) : (
            <span className="flex min-w-0 flex-1 items-center gap-[5px] overflow-hidden">
              {selectedValues.map((selected, index) => (
                <span
                  key={selected}
                  className={cn(
                    NEUTRAL_BADGE_SURFACE,
                    "flex h-[22px] shrink-0 items-center gap-1.5 rounded-sm pr-1.5 pl-2 text-label leading-4 font-medium",
                  )}
                >
                  {dotClass?.(selected) ? (
                    <span
                      className={cn("size-1.5 shrink-0 rounded-full", dotClass(selected))}
                    />
                  ) : null}
                  {selectedLabels[index]}
                  <span
                      aria-hidden
                      onPointerDown={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        toggleOption(selected);
                      }}
                      className="-mr-0.5 flex size-3.5 items-center justify-center rounded-[3px] text-faint-foreground hover:bg-surface-hover hover:text-foreground"
                    >
                      <Icon icon={Cancel01Icon} size={10} strokeWidth={2} />
                    </span>
                </span>
              ))}
            </span>
          )}
          <Icon icon={UnfoldMoreIcon} size={13} strokeWidth={1.6} className="ml-auto" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-64 p-0"
        align="start"
        onWheel={(event) => event.stopPropagation()}
      >
        <Command>
          {options.length > 6 ? (
            <CommandInput placeholder="Search options…" className="h-9" />
          ) : null}
          <CommandList className="max-h-64">
            <CommandEmpty>No options found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selectedValues.includes(option.value);
                return (
                  <CommandItem
                    key={option.value}
                    value={`${option.label} ${option.value}`}
                    onSelect={() => toggleOption(option.value)}
                    className="justify-between"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {dotClass?.(option.value) ? (
                        <span
                          className={cn(
                            "size-1.5 shrink-0 rounded-full",
                            dotClass(option.value),
                          )}
                        />
                      ) : null}
                      <span className="truncate">{option.label}</span>
                    </span>
                    <Icon
                      icon={Tick01Icon}
                      size={14}
                      className={cn(
                        "shrink-0",
                        isSelected ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

const statusDot = (value: string) =>
  PRODUCT_STATUS_STYLES[value as ProductStatus]?.dot;

export function ConditionRow({
  condition,
  onUpdate,
  onRemove,
  position,
}: ConditionRowProps) {
  const [pickedCategoryId, setPickedCategoryId] = useState<string>("");

  const resolvedCategory = condition.field
    ? getCategoryForCondition(condition.tab, condition.field)
    : (getFilterCategory(pickedCategoryId) ??
      getCategoryForCondition(condition.tab, ""));

  const selectedField = getQueryableField(condition.tab, condition.field);
  const operators = selectedField ? FIELD_OPERATORS[selectedField.type] : [];
  const options = getFieldOptions(selectedField);
  const needsValue = !NO_VALUE_OPERATORS.includes(condition.operator);
  const isMultiValue = ARRAY_FIELD_OPERATORS.includes(condition.operator);

  const tags: Tag[] = Array.isArray(condition.value)
    ? condition.value.map((text, index) => ({
        id: `tag-${index}-${text}`,
        text,
      }))
    : [];

  const handleCategorySelect = (category: FilterCategory) => {
    setPickedCategoryId(category.id);
    onUpdate({
      tab: category.defaultTab,
      field: "",
      operator: "equals",
      value: "",
    });
  };

  const handleFieldChange = (encodedValue: string) => {
    const { tab, key } = decodeFieldValue(encodedValue);
    const field = getQueryableField(tab, key);
    if (!field) return;
    onUpdate({
      tab: field.tab,
      field: field.key,
      operator: FIELD_OPERATORS[field.type][0].value,
      value: field.type === "boolean" ? "true" : "",
    });
  };

  const handleOperatorChange = (value: string) => {
    const operator = value as Operator;
    const wasMultiValue = ARRAY_FIELD_OPERATORS.includes(condition.operator);
    const isNextMultiValue = ARRAY_FIELD_OPERATORS.includes(operator);
    onUpdate(
      wasMultiValue === isNextMultiValue
        ? { operator }
        : { operator, value: isNextMultiValue ? [] : "" },
    );
  };

  const renderValueInput = () => {
    if (options) {
      if (isMultiValue || options.length > 10) {
        return (
          <ReportOptionPicker
            options={options}
            value={condition.value ?? (isMultiValue ? [] : "")}
            multiple={isMultiValue}
            position={position}
            dotClass={selectedField?.key === "status" ? statusDot : undefined}
            onChange={(value) => onUpdate({ value })}
          />
        );
      }

      return (
        <Select
          value={(condition.value as string) || ""}
          onValueChange={(value) => onUpdate({ value })}
        >
          <SelectTrigger
            className={cn(CONDITION_CONTROL_CLASS, "min-w-36 flex-1")}
            aria-label={`Condition ${position} value`}
          >
            <SelectValue placeholder="Value" />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {selectedField?.key === "status" ? (
                  <ProductStatusBadge
                    status={option.value as ProductStatus}
                    className="py-px"
                  />
                ) : (
                  option.label
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    if (isMultiValue) {
      return (
        <div className="min-w-[180px] flex-1 [&_input]:rounded-[7px] [&_input]:bg-card">
          <TagInput
            tags={tags}
            setTags={(next: Tag[]) =>
              onUpdate({ value: next.map((tag) => tag.text) })
            }
            placeholder="Add values…"
          />
        </div>
      );
    }

    return (
      <Input
        type={INPUT_TYPES[selectedField?.type ?? ""] ?? "text"}
        min={selectedField?.type === "count" ? 0 : undefined}
        step={selectedField?.type === "count" ? 1 : undefined}
        placeholder={selectedField?.placeholder ?? "Enter value…"}
        value={(condition.value as string) || ""}
        onChange={(event) => onUpdate({ value: event.target.value })}
        disabled={!selectedField}
        aria-label={`Condition ${position} value`}
        className={cn(
          CONDITION_CONTROL_CLASS,
          "min-w-[140px] flex-1 border md:text-body-s",
        )}
      />
    );
  };

  const fieldGroups = resolvedCategory?.fieldGroups ?? [];
  const hasMultipleFieldGroups = fieldGroups.length > 1;
  const fieldSelectValue = selectedField
    ? encodeFieldValue(selectedField.tab, selectedField.key)
    : "";

  return (
    <div className="flex flex-wrap items-center gap-2">

      <ReportCategoryPicker
        selectedCategory={resolvedCategory}
        position={position}
        onSelect={handleCategorySelect}
      />

      <Select
        value={fieldSelectValue}
        onValueChange={handleFieldChange}
        disabled={!resolvedCategory}
      >
        <SelectTrigger
          className={cn(CONDITION_CONTROL_CLASS, "w-[176px] [&>span]:truncate")}
          aria-label={`Condition ${position} field`}
        >
          <SelectValue placeholder="Field" />
        </SelectTrigger>
        <SelectContent>
          {fieldGroups.map((group, groupIndex) => (
            <Fragment key={group.id}>
              {groupIndex > 0 ? <SelectSeparator /> : null}
              {hasMultipleFieldGroups && group.label ? (
                <SelectGroup>
                  <SelectLabel>{group.label}</SelectLabel>
                  {group.fields.map((field) => (
                    <SelectItem
                      key={encodeFieldValue(field.tab, field.key)}
                      value={encodeFieldValue(field.tab, field.key)}
                    >
                      {field.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ) : (
                group.fields.map((field) => (
                  <SelectItem
                    key={encodeFieldValue(field.tab, field.key)}
                    value={encodeFieldValue(field.tab, field.key)}
                  >
                    {field.label}
                  </SelectItem>
                ))
              )}
            </Fragment>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={condition.operator}
        onValueChange={handleOperatorChange}
        disabled={!selectedField}
      >
        <SelectTrigger
          className={cn(CONDITION_CONTROL_CLASS, "w-[138px] [&>span]:truncate")}
          aria-label={`Condition ${position} operator`}
        >
          <SelectValue placeholder="Operator" />
        </SelectTrigger>
        <SelectContent>
          {operators.map((operator) => (
            <SelectItem key={operator.value} value={operator.value}>
              {operator.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {needsValue ? renderValueInput() : null}

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onRemove}
            className="ml-auto size-7 shrink-0 rounded-sm text-icon hover:bg-surface-hover hover:text-destructive"
            aria-label="Remove condition"
          >
            <Icon icon={Cancel01Icon} size={14} strokeWidth={2} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Remove condition</TooltipContent>
      </Tooltip>
    </div>
  );
}
