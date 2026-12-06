"use client";

import { useState } from "react";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import type { WorkbookConditionalRule } from "@/types/product-data-table";
import { workbookNumber } from "@/utils/product/workbook-cell-utils";
import {
  NO_FILL_COLOR,
  isDefaultWorkbookTextColor,
} from "@/utils/product/workbook-cell-colors";
import { Button } from "@uprevit/ui/components/ui/button";
import { Input } from "@uprevit/ui/components/ui/input";
import { Label } from "@uprevit/ui/components/ui/label";
import {
  Dialog,
  DialogTrigger,
} from "@uprevit/ui/components/ui/dialog";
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
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Cancel01Icon,
  Grid2x2CheckIcon,
  PaintBucketIcon,
  PencilEdit02Icon,
  TextSquareIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "@uprevit/ui/lib/utils";
import { WorkbookColorPopover } from "./WorkbookColorPopover";

const OPERATORS = {
  gt: "Greater than",
  lt: "Less than",
  eq: "Equal to",
  contains: "Text contains",
} as const;

function describePositions(positions: number[]) {
  const ranges: string[] = [];
  for (let index = 0; index < positions.length; index++) {
    const start = positions[index];
    while (positions[index + 1] === positions[index] + 1) index++;
    const end = positions[index];
    ranges.push(start === end ? String(start) : `${start}–${end}`);
  }
  return ranges.join(", ");
}

export function WorkbookConditionalFormatDialog({
  rules,
  scope,
  rowOrder,
  columnOrder,
  fillColors,
  textColors,
  disabled,
  onChange,
}: {
  rules: WorkbookConditionalRule[];
  scope: { rows: number[]; columns: number[] } | null;
  rowOrder: number[];
  columnOrder: string[];
  fillColors: readonly string[];
  textColors: readonly string[];
  disabled: boolean;
  onChange: (rules: WorkbookConditionalRule[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<WorkbookConditionalRule | null>(null);
  const describe = (rule: { rows: number[]; columns: number[] }) => {
    const rows = rule.rows
      .map((row) => rowOrder.indexOf(row) + 1)
      .sort((a, b) => a - b);
    const columns = rule.columns
      .map((col) => columnOrder.indexOf(`col-${col}`) + 1)
      .sort((a, b) => a - b);
    const cells = rows.length * columns.length;
    return `Rows ${describePositions(rows)} · Cols ${describePositions(columns)} (${cells} ${cells === 1 ? "cell" : "cells"})`;
  };
  const valid =
    draft &&
    draft.value.trim() !== "" &&
    (draft.bgColor || draft.textColor) &&
    (draft.operator === "contains" ||
      workbookNumber(draft.value) !== undefined);
  const numberError =
    !!draft &&
    draft.operator !== "contains" &&
    draft.value !== "" &&
    workbookNumber(draft.value) === undefined;
  const existing = rules.some((rule) => rule.id === draft?.id);
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setDraft(null);
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button
              size={rules.length ? "sm" : "icon-xs"}
              variant="ghost"
              aria-label="Conditional formatting"
              className={cn(
                "h-7 rounded-sm text-muted-foreground hover:bg-surface-hover hover:text-foreground",
                rules.length
                  ? "gap-1 bg-surface-selected px-2 text-label font-medium text-foreground hover:bg-surface-selected"
                  : "w-7",
              )}
            >
              <Icon icon={Grid2x2CheckIcon} size={14} strokeWidth={1.85} />
              {rules.length > 0 && (
                <span className="font-mono text-[11px] tabular-nums">
                  {rules.length}
                </span>
              )}
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom">Conditional formatting</TooltipContent>
      </Tooltip>
      <AppDialogContent
        title="Conditional formatting"
        description="Color cells when a condition matches. Later rules take priority."
        size="md"
        primaryAction={{ label: "Done", onClick: () => setOpen(false) }}
      >
        <div className="space-y-3.5 p-5">
          <div className="max-h-60 space-y-2 overflow-y-auto">
            {!rules.length && (
              <p className="rounded-[10px] border border-dashed border-stroke-primary bg-subtle px-4 py-5 text-center text-body-s text-muted-foreground">
                No rules yet. Select cells to add your first condition.
              </p>
            )}
            {rules.map((rule, index) => (
              <div
                key={rule.id}
                className="flex items-center gap-2.5 rounded-[10px] border border-stroke-primary bg-card px-3 py-2.5"
              >
                <span
                  className="flex size-[26px] shrink-0 items-center justify-center rounded-sm border border-stroke-primary text-[11px] font-semibold"
                  style={{
                    backgroundColor: rule.bgColor,
                    color: rule.textColor,
                  }}
                >
                  Aa
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium text-foreground">
                    {OPERATORS[rule.operator]} “{rule.value}”
                  </p>
                  <p className="truncate text-[11.5px] text-muted-foreground">
                    {describe(rule)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    size="icon-2xs"
                    variant="ghost"
                    disabled={disabled}
                    aria-label={`Edit rule ${index + 1}`}
                    className="size-6 rounded-sm text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                    onClick={() => setDraft({ ...rule })}
                  >
                    <Icon icon={PencilEdit02Icon} size={13} strokeWidth={1.9} />
                  </Button>
                  <Button
                    size="icon-2xs"
                    variant="ghost"
                    disabled={disabled}
                    aria-label={`Remove rule ${index + 1}`}
                    className="size-6 rounded-sm text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                    onClick={() => {
                      onChange(rules.filter((item) => item.id !== rule.id));
                      if (draft?.id === rule.id) setDraft(null);
                    }}
                  >
                    <Icon icon={Cancel01Icon} size={13} strokeWidth={2} />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {!draft && (
            <div className="space-y-1.5">
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-md border-border bg-card px-3 text-label font-medium text-foreground shadow-none hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-2"
                disabled={disabled || !scope}
                onClick={() =>
                  scope &&
                  setDraft({
                    id: crypto.randomUUID(),
                    ...scope,
                    operator: "gt",
                    value: "",
                    bgColor: "#fef08a",
                  })
                }
              >
                New rule for selection
              </Button>
              {!scope && (
                <p className="text-label text-muted-foreground">
                  Select a rectangular range to create a rule.
                </p>
              )}
            </div>
          )}

          {draft && !disabled && (
            <div className="space-y-3 rounded-[10px] border border-stroke-primary bg-subtle p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-medium text-muted-foreground">
                  {existing ? "Edit rule" : "New rule"} · {describe(draft)}
                </span>
                {existing && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 rounded-sm px-2 text-[11px]"
                    disabled={disabled || !scope}
                    onClick={() => scope && setDraft({ ...draft, ...scope })}
                  >
                    Use selection
                  </Button>
                )}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="workbook-rule-operator" className="text-label">
                    Condition
                  </Label>
                  <Select
                    value={draft.operator}
                    onValueChange={(value) =>
                      setDraft({
                        ...draft,
                        operator: value as WorkbookConditionalRule["operator"],
                      })
                    }
                  >
                    <SelectTrigger
                      id="workbook-rule-operator"
                      className="h-8 rounded-sm border-border bg-card text-[12.5px] shadow-none dark:border-edge-2 dark:bg-surface-2"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-0 p-1.5 shadow-[0_0_0_1px_var(--stroke-primary),0_12px_32px_rgb(0_0_0/0.1)] dark:shadow-[0_0_0_1px_var(--edge-2),0_12px_32px_rgb(0_0_0/0.5)]">
                      {Object.entries(OPERATORS).map(([value, label]) => (
                        <SelectItem
                          key={value}
                          value={value}
                          className="rounded-md text-body-s focus:bg-surface-hover focus:text-foreground"
                        >
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="workbook-rule-value" className="text-label">
                    {draft.operator === "contains"
                      ? "Text (case insensitive)"
                      : "Number"}
                  </Label>
                  <Input
                    id="workbook-rule-value"
                    className="h-8 rounded-sm border-border bg-card text-[12.5px] shadow-none dark:border-edge-2 dark:bg-surface-2"
                    value={draft.value}
                    aria-invalid={numberError}
                    aria-describedby={
                      numberError ? "workbook-rule-value-error" : undefined
                    }
                    onChange={(event) =>
                      setDraft({ ...draft, value: event.target.value })
                    }
                  />
                  {numberError && (
                    <p
                      id="workbook-rule-value-error"
                      className="text-label text-destructive"
                    >
                      Enter a plain number, such as 12 or -0.5.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-separator pt-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-label text-muted-foreground">Fill</span>
                  <WorkbookColorPopover
                    icon={PaintBucketIcon}
                    label="Rule fill color"
                    colors={fillColors}
                    currentColor={draft.bgColor}
                    isMixed={false}
                    variant="fill"
                    onSelect={(color) =>
                      setDraft({
                        ...draft,
                        bgColor: color === NO_FILL_COLOR ? undefined : color,
                      })
                    }
                  />
                  <span className="text-label text-muted-foreground">Text</span>
                  <WorkbookColorPopover
                    icon={TextSquareIcon}
                    label="Rule text color"
                    colors={textColors}
                    currentColor={draft.textColor}
                    isMixed={false}
                    variant="text"
                    onSelect={(color) =>
                      setDraft({
                        ...draft,
                        textColor: isDefaultWorkbookTextColor(color)
                          ? undefined
                          : color,
                      })
                    }
                  />
                  <span
                    className="rounded-sm border border-stroke-primary px-2.5 py-0.5 text-label font-medium"
                    style={{
                      backgroundColor: draft.bgColor,
                      color: draft.textColor,
                    }}
                  >
                    Preview
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 rounded-sm px-2.5 text-label"
                    onClick={() => setDraft(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="invert"
                    size="sm"
                    disabled={!valid}
                    className="h-7 rounded-sm px-3 text-label font-medium shadow-none"
                    onClick={() => {
                      onChange(
                        existing
                          ? rules.map((rule) =>
                              rule.id === draft.id ? draft : rule,
                            )
                          : [...rules, draft],
                      );
                      setDraft(null);
                    }}
                  >
                    {existing ? "Update rule" : "Add rule"}
                  </Button>
                </div>
              </div>
            </div>
          )}

          <p className="text-[11.5px] leading-4 text-muted-foreground">
            Ranges follow the original row order. Inserted rows and columns are
            excluded until you update the range.
          </p>
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
