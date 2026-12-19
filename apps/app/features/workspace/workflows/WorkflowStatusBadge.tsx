import { Badge } from "@uprevit/ui/components/ui/badge";
import { cn } from "@uprevit/ui/lib/utils";
import type { WorkflowStatus } from "@/types/workflow";
import { WORKFLOW_STATUS_LABELS } from "@/utils/workflow/workflow-labels";

const NEUTRAL_BADGE_SURFACE =
  "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] dark:bg-surface-3 dark:text-foreground dark:shadow-[inset_0_0_0_1px_var(--edge-3)]";

const STATUS_STYLES: Record<
  WorkflowStatus,
  { badge: string; dot: string }
> = {
  draft: {
    badge: NEUTRAL_BADGE_SURFACE,
    dot: "bg-stage-draft",
  },
  in_review: {
    badge: NEUTRAL_BADGE_SURFACE,
    dot: "bg-stage-review",
  },
  ready_to_complete: {
    badge: NEUTRAL_BADGE_SURFACE,
    dot: "bg-stage-submitted",
  },
  completed: {
    badge: NEUTRAL_BADGE_SURFACE,
    dot: "bg-stage-released",
  },
  rejected: {
    badge: NEUTRAL_BADGE_SURFACE,
    dot: "bg-destructive",
  },
  cancelled: {
    badge:
      "bg-subtle text-faint-foreground shadow-[inset_0_0_0_1px_var(--stroke-primary)] dark:bg-transparent dark:text-muted-foreground dark:shadow-[inset_0_0_0_1px_var(--edge-4)]",
    dot: "ring-[1.5px] ring-inset ring-faint-foreground dark:ring-muted-foreground",
  },
};

export function WorkflowStatusBadge({
  status,
  className,
}: {
  status: WorkflowStatus;
  className?: string;
}) {
  const style = STATUS_STYLES[status];

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-[22px] gap-1.5 rounded-sm border-0 px-2 font-ui text-label leading-[14px] font-medium whitespace-nowrap",
        style.badge,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 shrink-0 rounded-full", style.dot)}
      />
      {WORKFLOW_STATUS_LABELS[status]}
    </Badge>
  );
}
