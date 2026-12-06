"use client";

import { useState, type ComponentProps } from "react";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import {
  NO_FILL_COLOR,
  isDefaultWorkbookTextColor,
} from "@/utils/product/workbook-cell-colors";

type WorkbookColorPopoverProps = {
  icon: ComponentProps<typeof Icon>["icon"];
  label: string;
  colors: readonly string[];
  currentColor: string | undefined;
  isMixed: boolean;
  disabled?: boolean;
  variant: "fill" | "text";
  onSelect: (color: string) => void;
};

function ColorSwatch({
  color,
  variant,
  isSelected,
  onClick,
}: {
  color: string;
  variant: "fill" | "text";
  isSelected: boolean;
  onClick: () => void;
}) {
  const isNoFill = variant === "fill" && color === NO_FILL_COLOR;
  const isDefaultText = variant === "text" && isDefaultWorkbookTextColor(color);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "size-7 rounded-sm border border-stroke-primary transition-all duration-150 hover:scale-105 hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isSelected &&
          "border-foreground ring-1 ring-foreground ring-offset-1 ring-offset-popover",
        variant === "text" && "flex items-center justify-center bg-card dark:bg-surface-2",
      )}
      style={
        isNoFill
          ? {
              backgroundColor: "var(--card)",
              backgroundImage:
                "linear-gradient(135deg, transparent 45%, var(--destructive) 45%, var(--destructive) 55%, transparent 55%)",
            }
          : variant === "fill"
            ? { backgroundColor: color }
            : undefined
      }
      aria-label={
        isNoFill ? "No fill" : isDefaultText ? "Default text color" : color
      }
      aria-pressed={isSelected}
      title={isNoFill ? "No fill" : isDefaultText ? "Default" : color}
    >
      {variant === "text" && (
        <span className="text-label font-semibold leading-none" style={{ color }}>
          A
        </span>
      )}
    </button>
  );
}

function ColorIndicatorBar({
  color,
  isMixed,
  variant,
}: {
  color: string | undefined;
  isMixed: boolean;
  variant: "fill" | "text";
}) {
  if (isMixed) {
    return (
      <span
        className="h-[2.5px] w-3.5 shrink-0 rounded-[1px]"
        style={{
          backgroundImage:
            "linear-gradient(90deg, var(--muted-foreground) 0%, var(--muted-foreground) 40%, transparent 40%, transparent 60%, var(--muted-foreground) 60%, var(--muted-foreground) 100%)",
        }}
      />
    );
  }

  const isNoFill = variant === "fill" && (!color || color === NO_FILL_COLOR);

  return (
    <span
      className="h-[2.5px] w-3.5 shrink-0 rounded-[1px] border border-stroke-primary/60"
      style={
        isNoFill
          ? {
              backgroundColor: "transparent",
              backgroundImage:
                "linear-gradient(135deg, transparent 42%, var(--destructive) 42%, var(--destructive) 58%, transparent 58%)",
            }
          : {
              backgroundColor: color ?? "var(--foreground)",
              borderColor: "transparent",
            }
      }
    />
  );
}

export function WorkbookColorPopover({
  icon,
  label,
  colors,
  currentColor,
  isMixed,
  disabled,
  variant,
  onSelect,
}: WorkbookColorPopoverProps) {
  const [open, setOpen] = useState(false);

  const handleSelect = (color: string) => {
    onSelect(color);
    setOpen(false);
  };

  const isSelected = (color: string) => {
    if (isMixed) return false;
    if (variant === "fill") {
      const normalized = currentColor ?? NO_FILL_COLOR;
      return color === normalized;
    }
    if (isDefaultWorkbookTextColor(color)) {
      return isDefaultWorkbookTextColor(currentColor);
    }
    return color === currentColor;
  };

  const resetColor = variant === "fill" ? NO_FILL_COLOR : colors[0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon-xs"
              disabled={disabled}
              className="size-7 flex-col gap-[1px] rounded-sm text-muted-foreground hover:bg-surface-hover hover:text-foreground data-[state=open]:bg-surface-selected data-[state=open]:text-foreground"
              aria-label={label}
            >
              {variant === "text" ? (
                <span className="text-label font-semibold leading-3">A</span>
              ) : (
                <Icon icon={icon} size={13} strokeWidth={1.9} />
              )}
              <ColorIndicatorBar
                color={currentColor}
                isMixed={isMixed}
                variant={variant}
              />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom">{label}</TooltipContent>
      </Tooltip>
      <PopoverContent className="w-[156px] p-2.5" align="start">
        <div className="flex flex-col gap-2.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            {label}
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {colors.map((color) => (
              <ColorSwatch
                key={`${variant}-${color}`}
                color={color}
                variant={variant}
                isSelected={isSelected(color)}
                onClick={() => handleSelect(color)}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => handleSelect(resetColor)}
            className="border-t border-separator pt-2 text-left text-label font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Reset to default
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
