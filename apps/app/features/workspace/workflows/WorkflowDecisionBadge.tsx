import { Badge } from "@uprevit/ui/components/ui/badge";
import { cn } from "@uprevit/ui/lib/utils";
import type { WorkflowDecision } from "@/types/workflow";
import { WORKFLOW_DECISION_LABELS } from "@/utils/workflow/workflow-labels";

const NEUTRAL_BADGE_SURFACE =
  "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] dark:bg-surface-3 dark:text-foreground dark:shadow-[inset_0_0_0_1px_var(--edge-3)]";

const DECISION_DOT_STYLES: Record<WorkflowDecision, string> = {
  pending: "bg-muted-foreground",
  approved: "bg-success",
  rejected: "bg-destructive",
  changes_requested: "bg-warning",
};

export function WorkflowDecisionBadge({
  decision,
  closed = false,
  className,
}: {
  decision: WorkflowDecision;
  closed?: boolean;
  className?: string;
}) {
  const undecided = closed && decision === "pending";

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-[22px] gap-1.5 rounded-sm border-0 px-2 font-ui text-label leading-[14px] font-medium whitespace-nowrap",
        undecided
          ? "bg-subtle text-faint-foreground shadow-[inset_0_0_0_1px_var(--stroke-primary)] dark:bg-transparent dark:text-muted-foreground dark:shadow-[inset_0_0_0_1px_var(--edge-4)]"
          : NEUTRAL_BADGE_SURFACE,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          undecided
            ? "ring-[1.5px] ring-inset ring-faint-foreground dark:ring-muted-foreground"
            : DECISION_DOT_STYLES[decision],
        )}
      />
      {undecided ? "No decision" : WORKFLOW_DECISION_LABELS[decision]}
    </Badge>
  );
}
