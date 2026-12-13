import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";

export function ProductImportIconFrame({ icon, className }: { icon: IconSvgElement; className?: string }) {
  return (
    <span className="relative flex shrink-0 rounded-xl border border-separator bg-file-frame p-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
      <span className="flex size-9 items-center justify-center rounded-[9px] bg-card shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] dark:bg-surface-2">
        <Icon icon={icon} size={18} strokeWidth={1.8} className={cn("shrink-0 text-muted-foreground", className)} />
      </span>
    </span>
  );
}
