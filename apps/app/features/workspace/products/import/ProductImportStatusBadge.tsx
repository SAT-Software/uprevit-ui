import { Badge } from "@uprevit/ui/components/ui/badge";
import { cn } from "@uprevit/ui/lib/utils";
import { NEUTRAL_BADGE_SURFACE } from "@/components/common/ProductStatusBadge";
import { pluralize } from "@/utils/pluralize";
import type { ImportRow } from "@/utils/product/product-import-review";

function statusDisplay(row: ImportRow) {
  if (row.status === "excluded") {
    return {
      label: "Left out",
      badge:
        "bg-subtle text-faint-foreground shadow-[inset_0_0_0_1px_var(--stroke-primary)] dark:bg-transparent dark:text-muted-foreground dark:shadow-[inset_0_0_0_1px_var(--edge-4)]",
      dot: "ring-[1.5px] ring-inset ring-faint-foreground dark:ring-muted-foreground",
    };
  }
  if (row.status === "error") {
    const count = row.issues.filter((issue) => issue.level === "error").length;
    return { label: pluralize(count, "error"), badge: NEUTRAL_BADGE_SURFACE, dot: "bg-destructive" };
  }
  if (row.status === "needs-project") {
    return { label: "Needs project", badge: NEUTRAL_BADGE_SURFACE, dot: "bg-warning" };
  }
  return { label: "Ready", badge: NEUTRAL_BADGE_SURFACE, dot: "bg-success" };
}

export function ProductImportStatusBadge({ row }: { row: ImportRow }) {
  const { label, badge, dot } = statusDisplay(row);
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 rounded-sm border-0 px-[9px] py-[3px] font-ui text-label leading-4 font-medium tabular-nums", badge)}
    >
      <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", dot)} />
      {label}
    </Badge>
  );
}
