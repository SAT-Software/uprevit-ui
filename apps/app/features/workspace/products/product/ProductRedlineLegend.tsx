import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { RedlineTag } from "@/components/common/RedlineTag";
import { RedlineValue } from "@/components/common/RedlineValue";
import { REDLINE_TINT_CLASS } from "@/utils/redlineStyles";
import { cn } from "@uprevit/ui/lib/utils";

const LEGEND_ROWS = [
  { status: "modified", label: "Updated" },
  { status: "removed", label: "Removed" },
  { status: "added", label: "Added" },
] as const;

export function ProductRedlineLegend({
  className,
  counts,
}: {
  className?: string;
  counts?: Record<(typeof LEGEND_ROWS)[number]["status"], number>;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="What the colors mean"
          className={className}
        >
          <Icon
            icon={InformationCircleIcon}
            size={13}
            strokeWidth={1.9}
            className="text-icon"
          />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-[264px] flex-col gap-2.5 p-3.5">
        <p className="text-body-s leading-4 font-semibold text-foreground">
          What the colors mean
        </p>
        {LEGEND_ROWS.map(({ status, label }) => (
          <div key={status} className="flex items-center text-[12.5px] leading-4">
            <span className="w-[72px] shrink-0 text-foreground">{label}</span>
            <span
              data-redline={status}
              className={cn(
                "relative overflow-hidden rounded-md border border-separator px-2 pt-3.5 pb-1",
                REDLINE_TINT_CLASS,
              )}
            >
              <RedlineTag status={status} />
              <RedlineValue
                value=""
                diff={{
                  path: status,
                  status,
                  old_value: "Old value",
                  new_value: "New value",
                }}
              />
            </span>
            <span className="ml-auto text-muted-foreground tabular-nums">
              {counts?.[status]}
            </span>
          </div>
        ))}
      </PopoverContent>
    </Popover>
  );
}
