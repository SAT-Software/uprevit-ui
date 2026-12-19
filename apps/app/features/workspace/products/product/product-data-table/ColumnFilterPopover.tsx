"use client";

import { useState } from "react";
import { Button } from "@uprevit/ui/components/ui/button";
import { Input } from "@uprevit/ui/components/ui/input";
import {
  Popover,
  PopoverAnchor,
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { FilterIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import type {
  ColumnDataType,
  ColumnFilter,
  FilterOperator,
} from "@/types/product-data-table";
import { getFilterOperators } from "./column-filter-utils";

interface ColumnFilterPopoverProps {
  columnName?: string;
  dataType: ColumnDataType;
  filter: ColumnFilter | undefined;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onApply: (filter: ColumnFilter) => void;
  onClear: () => void;
}

export function ColumnFilterPopover({
  columnName,
  dataType,
  filter,
  open: controlledOpen,
  onOpenChange,
  onApply,
  onClear,
}: ColumnFilterPopoverProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const operators = getFilterOperators(dataType);
  const [operator, setOperator] = useState<FilterOperator>(
    filter?.operator ?? operators[0].value,
  );
  const [value, setValue] = useState(filter?.value ?? "");
  const [prevOpen, setPrevOpen] = useState(open);

  if (open && !prevOpen) {
    setPrevOpen(true);
    setOperator(filter?.operator ?? operators[0].value);
    setValue(filter?.value ?? "");
  } else if (!open && prevOpen) {
    setPrevOpen(false);
  }

  const hasFilter = !!filter;

  const handleApply = () => {
    if (value.trim()) {
      onApply({ operator, value: value.trim() });
      setOpen(false);
    }
  };

  const handleClear = () => {
    onClear();
    setValue("");
    setOperator(operators[0].value);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {hasFilter ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon-2xs"
                aria-label="Edit column filter (active)"
                className="size-5 rounded-[4px] bg-foreground text-background transition-colors hover:bg-foreground/90 hover:text-background"
              >
                <Icon icon={FilterIcon} size={11} strokeWidth={2.2} />
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent side="top">Filter active</TooltipContent>
        </Tooltip>
      ) : (
        <PopoverAnchor asChild>
          <span className="h-5 w-0 shrink-0" aria-hidden="true" />
        </PopoverAnchor>
      )}
      <PopoverContent className="w-[264px] p-3.5" align="end">
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-body-s font-semibold text-foreground">
              {columnName ? `Filter · ${columnName}` : "Filter column"}
            </span>
            <button
              type="button"
              onClick={handleClear}
              disabled={!hasFilter}
              className="shrink-0 text-label text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              Clear
            </button>
          </div>

          <Select
            value={operator}
            onValueChange={(v) => setOperator(v as FilterOperator)}
          >
            <SelectTrigger className="h-[30px] rounded-sm border-border bg-card px-2.5 text-label text-foreground shadow-none dark:border-edge-2 dark:bg-surface-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-0 p-1.5 shadow-[0_0_0_1px_var(--stroke-primary),0_12px_32px_rgb(0_0_0/0.1)] dark:shadow-[0_0_0_1px_var(--edge-2),0_12px_32px_rgb(0_0_0/0.5)]">
              {operators.map((op) => (
                <SelectItem
                  key={op.value}
                  value={op.value}
                  className="rounded-md text-body-s focus:bg-surface-hover focus:text-foreground"
                >
                  {op.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            autoFocus
            placeholder={
              dataType === "number" ? "Enter number…" : "Enter value…"
            }
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="h-[30px] rounded-sm border-border bg-card px-2.5 font-ui tabular-nums text-label text-foreground shadow-none focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/[0.06] dark:border-edge-2 dark:bg-surface-2 dark:focus-visible:ring-foreground/10"
            type={dataType === "number" ? "number" : "text"}
            onKeyDown={(e) => e.key === "Enter" && handleApply()}
          />

          <div className="flex items-center justify-end gap-1.5 border-t border-separator pt-2.5">
            <Button
              variant="outline"
              size="sm"
              className="h-7 rounded-sm border-border bg-card px-2.5 text-label font-medium text-foreground shadow-none hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-2"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="invert"
              size="sm"
              className="h-7 rounded-sm px-2.5 text-label font-medium shadow-none"
              onClick={handleApply}
              disabled={!value.trim()}
            >
              Apply filter
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
