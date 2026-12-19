import type { ReactNode } from "react";
import type { CellFormat } from "@/types/product-data-table";
import { WORKBOOK_FONT_SIZES } from "@/utils/product/workbook-cell-utils";
import { Button } from "@uprevit/ui/components/ui/button";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import {
  TextAlignLeftIcon,
  TextAlignCenterIcon,
  TextAlignRightIcon,
  AlignTopIcon,
  AlignVerticalCenterIcon,
  AlignBottomIcon,
} from "@hugeicons/core-free-icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";

export function WorkbookTextFormatToolbar({
  formats,
  disabled,
  onFormat,
  onDecimals,
  children,
}: {
  formats: CellFormat[];
  disabled: boolean;
  onFormat: (format: Partial<CellFormat>) => void;
  onDecimals: (change: number) => void;
  children: ReactNode;
}) {
  const all = (key: "bold" | "italic" | "underline") =>
    formats.length > 0 && formats.every((format) => format[key]);
  const fontSize = formats[0]?.fontSize ?? 14;
  const sameSize = formats.every(
    (format) => (format.fontSize ?? 14) === fontSize,
  );
  const separator = <div className="mx-1 h-4 w-px shrink-0 bg-separator" />;

  return (
    <div
      className="flex max-w-full flex-wrap items-center gap-1"
      role="group"
      aria-label="Cell formatting"
    >
      <div className="flex items-center gap-0.5" role="group" aria-label="Text style">
        {(["bold", "italic", "underline"] as const).map((key) => {
          const isAll = all(key);
          const isMixed = !isAll && formats.some((format) => format[key]);
          const label = key[0].toUpperCase() + key.slice(1);
          return (
            <Tooltip key={key}>
              <TooltipTrigger asChild>
                <Button
                  aria-label={label}
                  aria-pressed={isAll ? true : isMixed ? "mixed" : false}
                  variant="ghost"
                  size="icon-xs"
                  disabled={disabled}
                  onClick={() => onFormat({ [key]: !isAll })}
                  className={cn(
                    "size-7 rounded-sm text-[12.5px] leading-4 text-muted-foreground hover:bg-surface-hover hover:text-foreground",
                    isAll &&
                      "bg-surface-selected text-foreground hover:bg-surface-selected",
                    isMixed && "bg-surface-hover text-foreground/80",
                  )}
                >
                  <span
                    className={
                      key === "bold"
                        ? "font-bold"
                        : key === "italic"
                          ? "font-medium italic"
                          : "font-medium underline underline-offset-2"
                    }
                  >
                    {key === "bold" ? "B" : key === "italic" ? "I" : "U"}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">{label}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      <Select
        disabled={disabled}
        value={sameSize ? String(fontSize) : ""}
        onValueChange={(value) => onFormat({ fontSize: Number(value) })}
      >
        <SelectTrigger
          aria-label="Font size"
          className="ml-0.5 h-[26px] w-[54px] gap-1 rounded-sm border-border bg-card px-2 py-0 text-label font-medium text-foreground shadow-none hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3 [&_svg]:size-3 [&_svg]:text-icon"
        >
          <SelectValue placeholder="—" />
        </SelectTrigger>
        <SelectContent className="min-w-[76px] rounded-xl border-0 p-1.5 shadow-[0_0_0_1px_var(--stroke-primary),0_12px_32px_rgb(0_0_0/0.1)] dark:shadow-[0_0_0_1px_var(--edge-2),0_12px_32px_rgb(0_0_0/0.5)]">
          {WORKBOOK_FONT_SIZES.map((size) => (
            <SelectItem
              key={size}
              value={String(size)}
              className="rounded-md text-body-s focus:bg-surface-hover focus:text-foreground"
            >
              {size}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {separator}

      <div className="flex items-center gap-0.5" role="group" aria-label="Cell colors">
        {children}
      </div>

      {separator}

      {(
        [
          {
            key: "alignment",
            label: "Horizontal alignment",
            fallback: "left",
            options: [
              { value: "left", label: "Align left", icon: TextAlignLeftIcon },
              {
                value: "center",
                label: "Align center",
                icon: TextAlignCenterIcon,
              },
              {
                value: "right",
                label: "Align right",
                icon: TextAlignRightIcon,
              },
            ],
          },
          {
            key: "verticalAlignment",
            label: "Vertical alignment",
            fallback: "middle",
            options: [
              { value: "top", label: "Align top", icon: AlignTopIcon },
              {
                value: "middle",
                label: "Align middle",
                icon: AlignVerticalCenterIcon,
              },
              { value: "bottom", label: "Align bottom", icon: AlignBottomIcon },
            ],
          },
        ] as const
      ).map(({ key, label, fallback, options }, groupIndex) => {
        const first = formats[0]?.[key] ?? fallback;
        const mixed = formats.some(
          (format) => (format[key] ?? fallback) !== first,
        );
        return (
          <div key={key} className="flex items-center">
            {groupIndex > 0 && separator}
            <div className="flex items-center gap-0.5" role="group" aria-label={label}>
              {options.map(({ value, label, icon }) => {
                const pressed = formats.length > 0 && !mixed && first === value;
                return (
                  <Tooltip key={value}>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        disabled={disabled}
                        aria-label={label}
                        aria-pressed={mixed ? "mixed" : pressed}
                        onClick={() => onFormat({ [key]: value })}
                        className={cn(
                          "size-7 rounded-sm text-muted-foreground hover:bg-surface-hover hover:text-foreground",
                          pressed &&
                            "bg-surface-selected text-foreground hover:bg-surface-selected",
                        )}
                      >
                        <Icon icon={icon} size={14} strokeWidth={1.85} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      {label}
                      {mixed ? " (mixed selection)" : ""}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        );
      })}

      {separator}

      <div className="flex items-center gap-0.5" role="group" aria-label="Decimal places">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Decrease decimal places"
              size="icon-xs"
              variant="ghost"
              disabled={disabled}
              onClick={() => onDecimals(-1)}
              className="size-7 rounded-sm font-ui tabular-nums text-[11px] leading-[14px] text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            >
              .0
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Decrease decimal places</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Increase decimal places"
              size="icon-xs"
              variant="ghost"
              disabled={disabled}
              onClick={() => onDecimals(1)}
              className="size-7 rounded-sm font-ui tabular-nums text-[11px] leading-[14px] text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            >
              .00
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Increase decimal places</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
