import { Badge } from "@uprevit/ui/components/ui/badge";
import { cn } from "@uprevit/ui/lib/utils";
import type { ProductStatus } from "@/types/product";
import { PRODUCT_STATUS_LABELS } from "@/utils/product/product-lifecycle";

const STATUS_STYLES: Record<
  ProductStatus,
  { badge: string; dot: string }
> = {
  draft: {
    badge:
      "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] dark:bg-surface-hover dark:text-muted-foreground dark:shadow-[inset_0_0_0_1px_var(--edge-3)]",
    dot: "bg-stage-draft",
  },
  submitted: {
    badge:
      "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] dark:bg-info-soft dark:text-info-strong dark:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--info)_35%,transparent)]",
    dot: "bg-stage-submitted",
  },
  in_review: {
    badge:
      "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] dark:bg-warning-soft dark:text-warning-strong dark:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--warning)_35%,transparent)]",
    dot: "bg-stage-review",
  },
  released: {
    badge:
      "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] dark:bg-success-soft dark:text-success-strong dark:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--success)_35%,transparent)]",
    dot: "bg-stage-released",
  },
  obsolete: {
    badge:
      "bg-subtle text-faint-foreground shadow-[inset_0_0_0_1px_var(--stroke-primary)] dark:bg-transparent dark:text-muted-foreground dark:shadow-[inset_0_0_0_1px_var(--edge-4)]",
    dot: "ring-[1.5px] ring-inset ring-faint-foreground dark:ring-muted-foreground",
  },
};

export function ProductStatusBadge({
  status,
  className,
}: {
  status?: ProductStatus;
  className?: string;
}) {
  const style = status && STATUS_STYLES[status];
  if (!style) return null;

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 rounded-sm border-0 px-[9px] py-[3px] font-ui text-label leading-4 font-medium",
        style.badge,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 shrink-0 rounded-full", style.dot)}
      />
      {PRODUCT_STATUS_LABELS[status]}
    </Badge>
  );
}
