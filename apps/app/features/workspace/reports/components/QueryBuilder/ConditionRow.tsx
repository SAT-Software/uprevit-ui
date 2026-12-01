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
          className="h-8 w-52 shrink-0 justify-between px-2.5 text-sm font-normal"
        >
          <span
            className={cn(
              "truncate",
              !selectedCategory && "text-muted-foreground",
            )}
          >
            {selectedCategory ? selectedCategory.label : "Category"}
          </span>
          <Icon
            icon={UnfoldMoreIcon}
            size={14}
            className="ml-1.5 shrink-0 opacity-50"
          />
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
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string | string[];
  multiple: boolean;
  position: number;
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

  const triggerLabel =
    selectedLabels.length === 0
      ? multiple
        ? "Select values…"
        : "Select value…"
      : selectedLabels.length <= 2
        ? selectedLabels.join(", ")
        : `${selectedLabels.slice(0, 2).join(", ")} +${selectedLabels.length - 2}`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label={`Condition ${position} value`}
          className="h-8 min-w-40 flex-1 justify-between px-2.5 text-sm font-normal"
        >
          <span
            className={cn(
              "truncate",
              selectedLabels.length === 0 && "text-muted-foreground",
            )}
          >
            {triggerLabel}
          </span>
          <Icon
            icon={UnfoldMoreIcon}
            size={14}
            className="ml-1.5 shrink-0 opacity-50"
          />
        </Button>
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
                    <span className="truncate">{option.label}</span>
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
            className="h-8 min-w-36 flex-1 text-sm"
            aria-label={`Condition ${position} value`}
          >
            <SelectValue placeholder="Value" />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    if (isMultiValue) {
      return (
        <div className="min-w-[180px] flex-1">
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
        className="h-8 min-w-[140px] flex-1 text-sm"
      />
    );
  };

  const fieldGroups = resolvedCategory?.fieldGroups ?? [];
  const hasMultipleFieldGroups = fieldGroups.length > 1;
  const fieldSelectValue = selectedField
    ? encodeFieldValue(selectedField.tab, selectedField.key)
    : "";

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/30 p-2 transition-colors hover:border-foreground/20">
      <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground/8 text-xs font-medium text-foreground">
        {position}
      </div>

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
          className="h-8 w-52 shrink-0 text-sm [&>span]:truncate"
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
          className="h-8 w-40 shrink-0 text-sm [&>span]:truncate"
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
            className="shrink-0 text-muted-foreground hover:text-destructive"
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
