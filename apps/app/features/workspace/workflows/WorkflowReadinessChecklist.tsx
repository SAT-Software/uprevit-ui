"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircleIcon,
  ArrowRight01Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  PlayIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@uprevit/ui/components/ui/collapsible";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { ErrorState } from "@/components/common/ErrorState";
import { InfoTooltip } from "@/components/common/InfoTooltip";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { useWorkflowReadiness } from "@/hooks/workflow/useWorkflows";
import type { WorkflowReadinessCheck } from "@/types/workflow";

const CHECK_TABS: Record<string, { tab: string; label: string }> = {
  products: { tab: "products", label: "Products" },
  product_versions: { tab: "products", label: "Products" },
  other_active_workflows: { tab: "products", label: "Products" },
  product_team: { tab: "approvals", label: "Approvals" },
  functions: { tab: "approvals", label: "Approvals" },
  assignees: { tab: "approvals", label: "Approvals" },
  independent_approval: { tab: "approvals", label: "Approvals" },
};

function FailedCheck({ check }: { check: WorkflowReadinessCheck }) {
  const pathname = usePathname();
  const target = CHECK_TABS[check.key];

  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <Icon
        icon={CancelCircleIcon}
        size={16}
        strokeWidth={2}
        className="mt-0.5 shrink-0 text-destructive"
        aria-label="Failed"
      />
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-body-s leading-4 font-medium text-foreground">
          {check.label}
        </p>
        <p className="text-label leading-4 text-muted-foreground">
          {check.message}
        </p>
      </div>
      {target ? (
        <Button
          variant="outline"
          size="sm"
          className="h-7 shrink-0 rounded-md border-stroke-strong bg-card px-2.5 text-label font-medium hover:bg-surface-hover dark:border-edge-3 dark:bg-surface-2"
          asChild
        >
          <Link href={`${pathname}?tab=${target.tab}`}>
            Go to {target.label}
          </Link>
        </Button>
      ) : null}
    </li>
  );
}

function PassedCheck({ check }: { check: WorkflowReadinessCheck }) {
  return (
    <li className="flex min-h-9 items-center gap-3 px-4 py-1.5">
      <Icon
        icon={CheckmarkCircle02Icon}
        size={15}
        strokeWidth={2}
        className="shrink-0 text-success-strong"
        aria-label="Passed"
      />
      <p className="min-w-0 flex-1 text-body-s leading-4 text-foreground">
        {check.label}
      </p>
      <p className="hidden shrink-0 text-label leading-4 text-muted-foreground sm:block">
        {check.message}
      </p>
    </li>
  );
}

export function WorkflowReadinessChecklist({
  workflowId,
  onStart,
}: {
  workflowId: string;
  onStart?: () => void;
}) {
  const { data, isPending, isError, refetch } = useWorkflowReadiness(workflowId);
  const [showPassed, setShowPassed] = useState(false);
  const checks = data?.readiness.checks ?? [];
  const failed = checks.filter((check) => !check.passed);
  const passed = checks.filter((check) => check.passed);

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
      <div className="flex h-[44px] items-center justify-between gap-2 border-b border-separator bg-muted/50 px-4">
        <div className="flex items-center gap-1.5">
          <h2 className="text-[13.5px] leading-[18px] font-semibold text-foreground">
            Ready to start?
          </h2>
          <InfoTooltip content="Everything below must pass before the workflow can be started." />
        </div>
        <div className="flex items-center gap-3">
          {data ? (
            <span
              className={cn(
                "text-label leading-4 font-medium tabular-nums",
                failed.length ? "text-muted-foreground" : "text-success-strong",
              )}
            >
              {passed.length} of {checks.length} passed
            </span>
          ) : null}
          {onStart ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className="inline-flex rounded-md"
                  tabIndex={data?.readiness.ready ? undefined : 0}
                >
                  <Button
                    type="button"
                    size="sm"
                    disabled={!data?.readiness.ready}
                    onClick={onStart}
                    className="h-7 gap-1.5 rounded-md border border-primary-700 px-2.5 text-label font-medium shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(106_18_220/0.25)] hover:bg-primary-hover"
                  >
                    <Icon icon={PlayIcon} size={13} strokeWidth={2} />
                    Start workflow
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="bottom" align="end">
                {data?.readiness.ready
                  ? "Send this workflow to its approvers"
                  : "Every check must pass first"}
              </TooltipContent>
            </Tooltip>
          ) : null}
        </div>
      </div>

      {isPending ? (
        <div className="space-y-2 p-4">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-8 w-full rounded-md" />
          ))}
        </div>
      ) : isError && !data ? (
        <ErrorState
          embedded
          icon={AlertCircleIcon}
          title="Failed to check readiness"
          onRetry={() => refetch()}
        />
      ) : (
        <>
          {failed.length ? (
            <ul className="divide-y divide-separator">
              {failed.map((check) => (
                <FailedCheck key={check.key} check={check} />
              ))}
            </ul>
          ) : (
            <div className="flex items-center gap-2.5 px-4 py-3.5">
              <Icon
                icon={CheckmarkCircle02Icon}
                size={16}
                strokeWidth={2}
                className="shrink-0 text-success-strong"
              />
              <p className="text-body-s leading-4 font-medium text-foreground">
                All checks passed. This workflow is ready to start.
              </p>
            </div>
          )}

          {passed.length ? (
            <Collapsible
              open={showPassed}
              onOpenChange={setShowPassed}
              className="border-t border-separator"
            >
              <CollapsibleTrigger className="flex h-9 w-full cursor-pointer items-center gap-1.5 px-4 text-label text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                <Icon
                  icon={ArrowRight01Icon}
                  size={13}
                  className={cn(
                    "transition-[rotate] duration-150",
                    showPassed && "rotate-90",
                  )}
                />
                {showPassed ? "Hide" : "Show"} {passed.length} passed{" "}
                {passed.length === 1 ? "check" : "checks"}
              </CollapsibleTrigger>
              <CollapsibleContent>
                <ul className="border-t border-separator pb-1.5">
                  {passed.map((check) => (
                    <PassedCheck key={check.key} check={check} />
                  ))}
                </ul>
              </CollapsibleContent>
            </Collapsible>
          ) : null}
        </>
      )}
    </section>
  );
}
