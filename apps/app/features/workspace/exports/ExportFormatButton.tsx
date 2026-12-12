"use client";

import { File01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";

const FORMAT_TAGS = {
  pdf: { label: "PDF", className: "bg-[#EA580C]" },
  excel: { label: "XLSX", className: "bg-[#16A34A]" },
};

export function ExportFormatButton({
  format,
  tooltip,
  onClick,
  disabled,
  isPending,
  tooltipSide = "bottom",
}: {
  format: keyof typeof FORMAT_TAGS;
  tooltip: string;
  onClick: () => void;
  disabled?: boolean;
  isPending?: boolean;
  tooltipSide?: "top" | "bottom";
}) {
  const tag = FORMAT_TAGS[format];

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">
          <button
            type="button"
            aria-label={tooltip}
            onClick={onClick}
            disabled={disabled || isPending}
            className="relative flex h-7 w-[30px] shrink-0 cursor-pointer items-center justify-center rounded-sm border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            {isPending ? (
              <Spinner className="size-3.5" />
            ) : (
              <>
                <Icon
                  icon={File01Icon}
                  size={18}
                  strokeWidth={1}
                  className="text-faint-foreground"
                />
                <span
                  className={cn(
                    "absolute top-[13px] left-[6px] rounded-[2px] px-0.5 text-[5px] leading-[7px] font-bold text-white",
                    tag.className,
                  )}
                >
                  {tag.label}
                </span>
              </>
            )}
          </button>
        </span>
      </TooltipTrigger>
      <TooltipContent side={tooltipSide}>{tooltip}</TooltipContent>
    </Tooltip>
  );
}
