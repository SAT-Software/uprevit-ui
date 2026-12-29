"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { format } from "date-fns";

import { Button } from "@uprevit/ui/components/ui/button";
import { Calendar } from "@uprevit/ui/components/ui/calendar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import { Input } from "@uprevit/ui/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import type {
  ListFilter,
  ListFilterColumn,
  ListFilterOperator,
} from "@/lib/workspace-list-query";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Calendar03Icon,
  Cancel01Icon,
  FilterIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";

type DraftFilter = {
  id: string;
  field: string;
  operator: string;
  value: string;
};

type WorkspaceListControlsProps = {
  filters: ListFilter[];
  filterColumns: ListFilterColumn[];
  onApplyFilters: (filters: ListFilter[]) => void;
  onClearFilters: () => void;
  tooltip?: string;
  align?: "start" | "center" | "end";
};

const selectContentStyle: CSSProperties = {
  zIndex: 1000,
};

const generateId = () => Math.random().toString(36).substring(2, 9);

const DEFAULT_FILTER_COLUMN: ListFilterColumn = {
  name: "",
  label: "",
  type: "text",
};

const TEXT_ONLY_OPERATORS = [
  { value: "contains", label: "contains" },
  { value: "not_contains", label: "does not contain" },
  { value: "starts_with", label: "starts with" },
  { value: "ends_with", label: "ends with" },
];

const isTextOnlyOperator = (operator: string) =>
  TEXT_ONLY_OPERATORS.some((item) => item.value === operator);

const getOperators = (
  type: ListFilterColumn["type"],
  currentOperator: string,
) => {
  if (type === "number" || type === "date") {
    return [
      { value: "eq", label: "equals" },
      { value: "neq", label: "not equals" },
      { value: "gt", label: "greater than" },
      { value: "gte", label: "greater than or equals" },
      { value: "lt", label: "less than" },
      { value: "lte", label: "less than or equals" },
      { value: "is_null", label: "is empty" },
      { value: "is_not_null", label: "is not empty" },
    ];
  }

  if (type === "boolean") {
    return [
      { value: "eq", label: "equals" },
      { value: "is_null", label: "is empty" },
      { value: "is_not_null", label: "is not empty" },
    ];
  }

  if (type === "select") {
    return [
      { value: "eq", label: "equals" },
      { value: "neq", label: "not equals" },
      ...TEXT_ONLY_OPERATORS.filter((item) => item.value === currentOperator),
      { value: "is_null", label: "is empty" },
      { value: "is_not_null", label: "is not empty" },
    ];
  }

  return [
    { value: "eq", label: "equals" },
    { value: "neq", label: "not equals" },
    ...TEXT_ONLY_OPERATORS,
    { value: "is_null", label: "is empty" },
    { value: "is_not_null", label: "is not empty" },
  ];
};

const toDraftFilters = (filters: ListFilter[]): DraftFilter[] =>
  filters.map((filter) => ({
    id: generateId(),
    field: filter.field,
    operator: filter.operator,
    value: filter.value === undefined ? "" : String(filter.value),
  }));

const parseDateValue = (value: string) => {
  if (!value) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return undefined;

  return new Date(year, month - 1, day);
};

const formatDateValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function DateFilterInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selectedDate = parseDateValue(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          data-empty={!selectedDate}
          className="h-7 w-[150px] justify-start rounded-sm border-border bg-card text-left text-label font-normal text-foreground hover:bg-surface-hover data-[empty=true]:text-muted-foreground dark:border-edge-3 dark:bg-surface-2 dark:hover:bg-surface-4"
        >
          <Icon icon={Calendar03Icon} size={13} strokeWidth={2} className="text-icon" />
          <span className="truncate">
            {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="z-1000 w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => {
            if (!date) return;
            onChange(formatDateValue(date));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function SelectFilterInput({
  label,
  value,
  options,
  emptyMessage = "No options available",
  onChange,
}: {
  label: string;
  value: string;
  options: NonNullable<ListFilterColumn["options"]>;
  emptyMessage?: string;
  onChange: (value: string) => void;
}) {
  const items =
    !value || options.some((option) => option.value === value)
      ? options
      : [...options, { value, label: value }];

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label={`${label} value`}
        className="h-7 w-auto min-w-[150px] grow rounded-sm text-label"
      >
        <SelectValue placeholder="Select value" />
      </SelectTrigger>
      <SelectContent style={selectContentStyle}>
        {items.map((option) => (
          <SelectItem
            className="text-label"
            key={option.value}
            value={option.value}
          >
            {option.label}
          </SelectItem>
        ))}
        {options.length === 0 && (
          <p
            role="status"
            className="px-2 py-1.5 text-label text-muted-foreground"
          >
            {emptyMessage}
          </p>
        )}
      </SelectContent>
    </Select>
  );
}

export function WorkspaceListControls({
  filters,
  filterColumns,
  onApplyFilters,
  onClearFilters,
  tooltip = "Filter",
  align = "start",
}: WorkspaceListControlsProps) {
  const [open, setOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<DraftFilter[]>(() =>
    toDraftFilters(filters),
  );

  const [previousFilters, setPreviousFilters] = useState(filters);
  if (previousFilters !== filters) {
    setPreviousFilters(filters);
    setDraftFilters(toDraftFilters(filters));
  }

  const getColumnByName = (name: string) =>
    filterColumns.find((column) => column.name === name) ??
    DEFAULT_FILTER_COLUMN;

  const handleAddFilter = () => {
    setDraftFilters((current) => [
      ...current,
      { id: generateId(), field: "", operator: "", value: "" },
    ]);
  };

  const handleRemoveFilter = (id: string) => {
    setDraftFilters((current) => current.filter((filter) => filter.id !== id));
  };

  const handleFilterChange = (
    id: string,
    field: keyof DraftFilter,
    value: string,
  ) => {
    setDraftFilters((current) =>
      current.map((filter) => {
        if (filter.id !== id) return filter;
        if (field === "field") {
          return { ...filter, field: value, operator: "", value: "" };
        }
        if (
          field === "operator" &&
          getColumnByName(filter.field).type === "select" &&
          isTextOnlyOperator(filter.operator)
        ) {
          return { ...filter, operator: value, value: "" };
        }
        return { ...filter, [field]: value };
      }),
    );
  };

  const handleApplyFilters = () => {
    const validFilters = draftFilters
      .filter(
        (filter) =>
          filter.field &&
          filter.operator &&
          (filter.value !== "" ||
            ["is_null", "is_not_null"].includes(filter.operator)),
      )
      .map((filter) => {
        const column = filterColumns.find((item) => item.name === filter.field);
        const value =
          column?.type === "number" && filter.value !== ""
            ? Number(filter.value)
            : filter.value;

        return {
          field: filter.field,
          operator: filter.operator as ListFilterOperator,
          ...(filter.operator === "is_null" || filter.operator === "is_not_null"
            ? {}
            : { value }),
        };
      });

    onApplyFilters(validFilters);
    setOpen(false);
  };

  const handleClearFilters = () => {
    setDraftFilters([]);
    onClearFilters();
    setOpen(false);
  };

  const hasActiveFilters = filters.length > 0;
  const hasDraftFilters = draftFilters.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size={hasActiveFilters ? "sm" : "icon-xs"}
                aria-label={
                  hasActiveFilters
                    ? `${tooltip}, ${filters.length} active`
                    : tooltip
                }
                className={
                  hasActiveFilters
                    ? "h-7 gap-1.5 rounded-sm border-stroke-strong bg-muted px-2 text-label font-medium text-foreground hover:bg-surface-selected dark:border-edge-4 dark:bg-surface-3 dark:hover:bg-surface-4"
                    : "size-7 rounded-sm border-border bg-card text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3"
                }
              >
                <Icon icon={FilterIcon} size={13} strokeWidth={2} />
                {hasActiveFilters && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-tile bg-invert px-1 text-[10px] font-semibold text-invert-foreground tabular-nums">
                    {filters.length}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
        <DropdownMenuContent
          className="w-auto max-w-[calc(100vw-1rem)] min-w-[min(340px,calc(100vw-1rem))] rounded-xl border border-border bg-popover p-0 shadow-lg"
          align={align}
        >
          {!hasDraftFilters ? (
            <div className="px-4 py-3.5">
              <p className="text-body-s font-medium text-foreground">
                No filters applied to this view
              </p>
              <p className="mt-0.5 text-label text-muted-foreground">
                Add a column condition below to narrow the list.
              </p>
            </div>
          ) : (
            <div className="space-y-2 p-3">
              {draftFilters.map((filter) => {
                const selectedColumn = getColumnByName(filter.field);
                const operators = getOperators(
                  selectedColumn.type,
                  filter.operator,
                );
                const showValueInput = !["is_null", "is_not_null"].includes(
                  filter.operator,
                );

                return (
                  <div
                    key={filter.id}
                    className="flex items-center gap-1.5 text-label max-sm:flex-wrap"
                  >
                    <Select
                      value={filter.field}
                      onValueChange={(value) =>
                        handleFilterChange(filter.id, "field", value)
                      }
                    >
                      <SelectTrigger className="h-7 w-auto min-w-[140px] rounded-sm text-label whitespace-nowrap">
                        <SelectValue placeholder="Select column" />
                      </SelectTrigger>
                      <SelectContent style={selectContentStyle}>
                        {filterColumns.map((column) => (
                          <SelectItem
                            className="text-label"
                            key={column.name}
                            value={column.name}
                          >
                            {column.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select
                      value={filter.operator}
                      onValueChange={(value) =>
                        handleFilterChange(filter.id, "operator", value)
                      }
                    >
                      <SelectTrigger className="h-7 min-w-[110px] rounded-sm text-label max-sm:w-auto max-sm:grow">
                        <SelectValue placeholder="Condition" />
                      </SelectTrigger>
                      <SelectContent style={selectContentStyle}>
                        {operators.map((operator) => (
                          <SelectItem
                            className="text-label"
                            key={operator.value}
                            value={operator.value}
                          >
                            {operator.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {showValueInput && selectedColumn.type === "date" ? (
                      <DateFilterInput
                        value={filter.value}
                        onChange={(value) =>
                          handleFilterChange(filter.id, "value", value)
                        }
                      />
                    ) : showValueInput &&
                      selectedColumn.type === "select" &&
                      !isTextOnlyOperator(filter.operator) ? (
                      <SelectFilterInput
                        label={selectedColumn.label}
                        value={filter.value}
                        options={selectedColumn.options ?? []}
                        emptyMessage={selectedColumn.emptyOptionsMessage}
                        onChange={(value) =>
                          handleFilterChange(filter.id, "value", value)
                        }
                      />
                    ) : showValueInput ? (
                      <Input
                        type={
                          selectedColumn.type === "number" ? "number" : "text"
                        }
                        placeholder="Enter value"
                        value={filter.value}
                        onChange={(event) =>
                          handleFilterChange(
                            filter.id,
                            "value",
                            event.target.value,
                          )
                        }
                        className="h-7 min-w-[130px] grow rounded-sm text-label max-sm:w-auto"
                      />
                    ) : null}

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleRemoveFilter(filter.id)}
                      className="size-7 shrink-0 rounded-sm text-icon hover:bg-surface-hover hover:text-foreground"
                    >
                      <Icon icon={Cancel01Icon} size={13} strokeWidth={2} />
                      <span className="sr-only">Remove filter</span>
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          <DropdownMenuSeparator className="my-0 bg-separator" />

          <div className="flex items-center justify-between gap-2 bg-subtle px-3 py-2 dark:bg-surface-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 gap-1 rounded-sm border-border bg-card px-2.5 text-label font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-4"
              onClick={handleAddFilter}
            >
              <Icon icon={PlusSignIcon} size={12} strokeWidth={2.25} className="text-icon" />
              Add filter
            </Button>
            <div className="flex items-center gap-1.5">
              {(hasDraftFilters || hasActiveFilters) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 rounded-sm px-2 text-label font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                  onClick={handleClearFilters}
                >
                  Clear all
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                disabled={!hasDraftFilters && !hasActiveFilters}
                className="h-7 rounded-sm bg-invert px-2.5 text-label font-medium text-invert-foreground hover:bg-invert/90 disabled:bg-muted disabled:text-muted-foreground disabled:opacity-60"
                onClick={handleApplyFilters}
              >
                Apply filter
              </Button>
            </div>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {hasActiveFilters && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 gap-1 rounded-sm border-border bg-card px-2 text-label font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3"
          onClick={handleClearFilters}
        >
          <Icon icon={Cancel01Icon} size={12} strokeWidth={2} className="text-icon" />
          Clear filters
        </Button>
      )}
    </div>
  );
}
