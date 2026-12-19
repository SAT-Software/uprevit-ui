import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";

export function InfoTooltip({
  content,
  className,
  ContentClassName,
}: {
  content: string;
  className?: string;
  ContentClassName?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label="More info"
          className={cn(
            "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            className,
          )}
        >
          <Icon icon={InformationCircleIcon} size={12} strokeWidth={2} />
        </button>
      </TooltipTrigger>
      <TooltipContent className={cn(ContentClassName)}>
        <p>{content}</p>
      </TooltipContent>
    </Tooltip>
  );
}
