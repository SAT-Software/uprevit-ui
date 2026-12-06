"use client";

import { useState } from "react";
import { ColumnsThreeCogIcon, Refresh04Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Table, Column } from "@tanstack/react-table";
import { Button } from "@uprevit/ui/components/ui/button";
import { Checkbox } from "@uprevit/ui/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";

type ColumnLabelMeta = {
  label?: string;
};

const getColumnLabel = <TData,>(column: Column<TData, unknown>) => {
  const meta = column.columnDef.meta as ColumnLabelMeta | undefined;
  return meta?.label ?? column.id;
};

function ShowOrHideTableColumnsDropdown<TData>({
  table,
  onResetDefault,
}: {
  table: Table<TData>;
  onResetDefault?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const fixedColumns = table
    .getAllColumns()
    .filter(
      (column) =>
        !column.getCanHide() &&
        column.id !== "actions" &&
        column.id !== "expander",
    );
  const toggleableColumns = table
    .getAllColumns()
    .filter(
      (column) =>
        column.getCanHide() &&
        column.id !== "actions" &&
        column.id !== "expander",
    );

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) setTooltipOpen(false);
      }}
    >
      <Tooltip
        open={open ? false : tooltipOpen}
        onOpenChange={(nextOpen) => {
          if (!open) setTooltipOpen(nextOpen);
        }}
      >
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon-xs"
              aria-label="Show or hide columns"
              className="size-7 rounded-sm border-border bg-card text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors duration-150 ease-out hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3"
            >
              <Icon icon={ColumnsThreeCogIcon} size={13} strokeWidth={2} />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Show or hide columns</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        align="end"
        className="w-52 rounded-xl border border-border bg-popover p-1.5 shadow-lg"
      >
        {fixedColumns.length > 0 && (
          <>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-2 py-1 text-caption font-medium text-faint-foreground">
                Always shown
              </DropdownMenuLabel>
              {fixedColumns.map((column) => (
                <div
                  key={column.id}
                  aria-disabled="true"
                  className="relative flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-label text-muted-foreground select-none"
                >
                  <Checkbox
                    checked={column.getIsVisible()}
                    disabled
                    tabIndex={-1}
                    aria-hidden="true"
                    className="pointer-events-none"
                  />
                  <span className="truncate font-normal text-muted-foreground">
                    {getColumnLabel(column)}
                  </span>
                </div>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="my-1 bg-separator" />
          </>
        )}

        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1 text-caption font-medium text-faint-foreground">
            Columns
          </DropdownMenuLabel>
          {toggleableColumns.map((column) => {
            const isVisible = column.getIsVisible();
            return (
              <DropdownMenuItem
                key={column.id}
                role="menuitemcheckbox"
                aria-checked={isVisible}
                onSelect={(event) => {
                  event.preventDefault();
                  column.toggleVisibility(!isVisible);
                }}
                className="gap-2 rounded-md px-2 py-1.5 text-label font-normal text-foreground"
              >
                <Checkbox
                  checked={isVisible}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="pointer-events-none"
                />
                <span className="truncate">{getColumnLabel(column)}</span>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="my-1 bg-separator" />
        <DropdownMenuGroup>
          <DropdownMenuItem
            className="gap-2 rounded-md px-2 py-1.5 text-label font-medium text-muted-foreground hover:text-foreground"
            onClick={() => {
              if (onResetDefault) {
                onResetDefault();
                return;
              }
              table.resetColumnVisibility();
            }}
          >
            <Icon icon={Refresh04Icon} size={13} strokeWidth={2} />
            Reset to default
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ShowOrHideTableColumnsDropdown;
