"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  Blockchain03Icon,
  BubbleChatIcon,
  CancelCircleIcon,
  CheckmarkBadge01Icon,
  CheckmarkCircle02Icon,
  PencilEdit02Icon,
  StopCircleIcon,
  TaskDone01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import { cn } from "@uprevit/ui/lib/utils";
import { InfoTooltip } from "@/components/common/InfoTooltip";
import { ProductProgressHoverCard } from "@/components/common/ProductProgressHoverCard";
import { ProductStatusBadge } from "@/components/common/ProductStatusBadge";
import {
  formatAuditDateTime,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { ProductMemberAvatar } from "@/features/workspace/products/ProductMemberAvatar";
import type { WorkflowDetail } from "@/types/workflow";
import { pluralize } from "@/utils/pluralize";
import {
  getProductProgressColor,
  PRODUCT_COMPLETION_TAB_COUNT,
} from "@/utils/product/product-lifecycle";
import {
  WORKFLOW_COMPLETION_MODE_OPTIONS,
  WORKFLOW_RELATIONSHIP_LABELS,
  WORKFLOW_STATUS_LABELS,
} from "@/utils/workflow/workflow-labels";
import { StartWorkflowDialog } from "./StartWorkflowDialog";
import { WorkflowDecisionBadge } from "./WorkflowDecisionBadge";
import { UpdateWorkflowDialog } from "./WorkflowDetailsDialog";
import { WorkflowReadinessChecklist } from "./WorkflowReadinessChecklist";
import { WorkflowStatusBadge } from "./WorkflowStatusBadge";

const EXTRA_MILESTONES: {
  key: keyof WorkflowDetail["dates"];
  label: string;
}[] = [
  { key: "readyToCompleteAt", label: "Ready to complete" },
  { key: "completedAt", label: "Completed" },
  { key: "rejectedAt", label: "Rejected" },
  { key: "cancelledAt", label: "Cancelled" },
];

const BANNER_ICON_STYLES = {
  green: "text-success-strong",
  blue: "text-info-strong",
  red: "text-destructive",
};

function getOutcome(workflow: WorkflowDetail) {
  const { status, dates, endedBy, endReason } = workflow;
  if (status === "completed") {
    return {
      tone: "green" as const,
      icon: CheckmarkBadge01Icon,
      title: "Completed",
      date: dates.completedAt,
      note: "All products in this workflow are released. This workflow is now a read-only record.",
    };
  }
  if (status === "ready_to_complete") {
    return {
      tone: "blue" as const,
      icon: TaskDone01Icon,
      title: "Everyone approved",
      date: dates.readyToCompleteAt,
      note: workflow.canComplete
        ? "Complete the workflow to release all products together."
        : "Waiting for the initiator or an admin to complete it and release the products.",
    };
  }
  if (status === "rejected" || status === "cancelled") {
    const rejected = status === "rejected";
    return {
      tone: "red" as const,
      icon: rejected ? CancelCircleIcon : StopCircleIcon,
      title: `${rejected ? "Rejected" : "Cancelled"}${endedBy ? ` by ${endedBy.name}` : ""}`,
      date: rejected ? dates.rejectedAt : dates.cancelledAt,
      reason: endReason,
      note: "The products returned to Submitted. Create a new workflow to send them for approval again.",
    };
  }
  return null;
}

function WorkflowOutcomeBanner({ workflow }: { workflow: WorkflowDetail }) {
  const outcome = getOutcome(workflow);
  if (!outcome) return null;

  return (
    <section
      className={cn(
        WORKSPACE_PANEL_CLASS,
        "flex items-start gap-3 px-[18px] py-3.5",
      )}
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg border border-stroke-primary bg-muted dark:border-edge-2 dark:bg-surface-3",
          BANNER_ICON_STYLES[outcome.tone],
        )}
      >
        <Icon icon={outcome.icon} size={16} strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-body-s leading-5 font-semibold text-foreground">
          {outcome.title}
          {outcome.date ? (
            <span className="font-normal text-muted-foreground tabular-nums">
              {" · "}
              {formatAuditDateTime(outcome.date)}
            </span>
          ) : null}
        </p>
        {outcome.reason ? (
          <p className="rounded-md border border-separator bg-subtle px-3 py-2 text-[12.5px] leading-[18px] whitespace-pre-wrap break-words text-foreground">
            {outcome.reason}
          </p>
        ) : null}
        <p className="text-label leading-4 text-muted-foreground">
          {outcome.note}
        </p>
      </div>
    </section>
  );
}

function WorkflowApprovalStrip({
  workflow,
  onNavigateTab,
}: {
  workflow: WorkflowDetail;
  onNavigateTab?: (tab: string) => void;
}) {
  const total = workflow.assignments.length;
  if (workflow.status === "draft" || total === 0) return null;

  const approved = workflow.assignments.filter(
    (a) => a.decision === "approved",
  ).length;
  const changesRequested = workflow.assignments.filter(
    (a) => a.decision === "changes_requested",
  ).length;
  const rejected = workflow.assignments.filter(
    (a) => a.decision === "rejected",
  ).length;
  const pending = Math.max(total - approved - changesRequested - rejected, 0);
  const openRequests = workflow.assignments.reduce(
    (sum, a) => sum + (a.openChangeRequestCount ?? 0),
    0,
  );
  const percentage = Math.round((approved / total) * 100);

  return (
    <section
      className={cn(
        WORKSPACE_PANEL_CLASS,
        "flex flex-wrap items-center justify-between gap-5 px-[18px] py-3.5",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4">
        <div className="flex shrink-0 items-center border-r border-separator pr-4">
          <span className="font-sans text-[24px] leading-7 font-semibold tracking-[-0.03em] text-foreground tabular-nums">
            {percentage}%
          </span>
        </div>
        <div className="flex w-full max-w-[360px] flex-col gap-1.5">
          <p className="text-body-s leading-[17px] font-semibold text-foreground tabular-nums">
            {approved} of {total} approvals complete
          </p>
          <div
            className="flex h-[6px] w-full items-center gap-[3px]"
            role="progressbar"
            aria-label="Approval progress"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={approved}
          >
            {approved > 0 ? (
              <div
                className="h-full rounded-full bg-success"
                style={{ flexGrow: approved }}
              />
            ) : null}
            {changesRequested > 0 ? (
              <div
                className="h-full rounded-full bg-warning"
                style={{ flexGrow: changesRequested }}
              />
            ) : null}
            {rejected > 0 ? (
              <div
                className="h-full rounded-full bg-destructive"
                style={{ flexGrow: rejected }}
              />
            ) : null}
            {pending > 0 ? (
              <div
                className="h-full rounded-full bg-stroke-strong dark:bg-edge-3"
                style={{ flexGrow: pending }}
              />
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11.5px] leading-[14px] text-muted-foreground tabular-nums">
            {openRequests > 0 ? (
              <span className="inline-flex items-center gap-[5px]">
                <span className="size-1.5 shrink-0 rounded-full bg-warning" />
                {pluralize(openRequests, "change request")}
              </span>
            ) : changesRequested > 0 ? (
              <span className="inline-flex items-center gap-[5px]">
                <span className="size-1.5 shrink-0 rounded-full bg-warning" />
                {changesRequested} awaiting re-review
              </span>
            ) : null}
            {rejected > 0 ? (
              <span className="inline-flex items-center gap-[5px]">
                <span className="size-1.5 shrink-0 rounded-full bg-destructive" />
                {rejected} rejected
              </span>
            ) : null}
            {pending > 0 ? (
              <span className="inline-flex items-center gap-[5px]">
                <span className="size-1.5 shrink-0 rounded-full bg-stage-draft" />
                {pending} pending
              </span>
            ) : null}
            {approved === total ? (
              <span className="inline-flex items-center gap-[5px]">
                <span className="size-1.5 shrink-0 rounded-full bg-success" />
                All approvals signed off
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {onNavigateTab ? (
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="default"
            onClick={() => onNavigateTab("discussion")}
            className="h-8 gap-1.5 rounded-md border-stroke-strong bg-card px-3 text-body-s font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-surface-hover dark:border-edge-3 dark:bg-surface-2 dark:hover:bg-surface-4"
          >
            <Icon
              icon={BubbleChatIcon}
              size={14}
              strokeWidth={1.6}
              className="text-fg-secondary"
            />
            {openRequests > 0
              ? `View discussion (${openRequests})`
              : "View discussion"}
          </Button>
          <Button
            type="button"
            variant="invert"
            size="default"
            onClick={() => onNavigateTab("approvals")}
            className="h-8 gap-1.5 rounded-md px-3 text-body-s font-medium"
          >
            <Icon icon={CheckmarkCircle02Icon} size={14} strokeWidth={1.8} />
            Review approvals
          </Button>
        </div>
      ) : null}
    </section>
  );
}

function DetailCell({
  label,
  info,
  className,
  children,
}: {
  label: string;
  info?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-[5px] border-b border-separator px-4 py-3.5",
        className,
      )}
    >
      <div className="flex items-center gap-[5px] text-[11.5px] leading-[14px] font-medium text-muted-foreground">
        <span>{label}</span>
        {info ? <InfoTooltip content={info} /> : null}
      </div>
      <div className="flex min-w-0 items-center gap-2">{children}</div>
    </div>
  );
}

function SummaryPanelActionButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-label font-medium text-muted-foreground outline-none transition-colors duration-150 ease-out hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      {label}
      <Icon
        icon={ArrowUpRight01Icon}
        size={12}
        strokeWidth={2}
        className="text-icon transition-colors duration-150 ease-out group-hover:text-foreground"
      />
    </button>
  );
}

export function WorkflowSummaryTab({
  workflow,
  onNavigateTab,
}: {
  workflow: WorkflowDetail;
  onNavigateTab?: (tab: string) => void;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const completionMode = WORKFLOW_COMPLETION_MODE_OPTIONS.find(
    (option) => option.value === workflow.completionMode,
  );
  const isEnded = ["completed", "rejected", "cancelled"].includes(
    workflow.status,
  );
  const extraMilestones = EXTRA_MILESTONES.filter(
    ({ key }) => !!workflow.dates[key],
  );
  const productsPreview = workflow.products.slice(0, 5);
  const approversPreview = workflow.assignments.slice(0, 5);

  const getAssignmentScopeLabel = (
    assignment: WorkflowDetail["assignments"][number],
  ) => {
    if (assignment.functionType === "product_team") {
      return (
        workflow.products.find((p) => p.lineageId === assignment.lineageId)
          ?.name ?? assignment.functionLabel
      );
    }
    return assignment.functionLabel;
  };

  return (
    <div className="flex flex-col gap-4">
      <WorkflowOutcomeBanner workflow={workflow} />
      <WorkflowApprovalStrip
        workflow={workflow}
        onNavigateTab={onNavigateTab}
      />

      <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
        <div className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-separator bg-muted/50 px-4">
          <h2 className="text-[13.5px] leading-[18px] font-semibold text-foreground">
            Details
          </h2>
          {workflow.canEdit ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(true)}
              className="h-7 gap-1.5 rounded-md border-stroke-strong bg-card px-2.5 text-label font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover dark:border-edge-3 dark:bg-surface-2"
            >
              <Icon icon={PencilEdit02Icon} size={13} strokeWidth={1.8} />
              Edit
            </Button>
          ) : (
            <span className="text-label leading-4 text-muted-foreground">
              {isEnded
                ? "Read-only record"
                : `Locked while ${WORKFLOW_STATUS_LABELS[workflow.status]}`}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3">
          <DetailCell label="Number" className="sm:border-r">
            <span className="font-ui tabular-nums text-body-s leading-4 text-foreground">
              {workflow.numberLabel}
            </span>
          </DetailCell>
          <DetailCell label="Status" className="sm:border-r">
            <WorkflowStatusBadge status={workflow.status} />
          </DetailCell>
          <DetailCell
            label="Completion mode"
            info={completionMode?.description}
          >
            <span className="text-body-s leading-4 font-medium text-foreground">
              {completionMode?.label}
            </span>
          </DetailCell>

          <DetailCell label="Initiator" className="sm:border-r">
            <ProductMemberAvatar
              member={{ name: workflow.initiator.name }}
              className="size-5 shrink-0"
            />
            <span className="truncate text-body-s leading-4 font-medium text-foreground">
              {workflow.initiator.name}
            </span>
            {workflow.initiator.email ? (
              <span className="truncate text-label leading-4 text-muted-foreground">
                {workflow.initiator.email}
              </span>
            ) : null}
          </DetailCell>
          <DetailCell label="Created" className="sm:border-r">
            <span className="text-body-s leading-4 font-medium text-foreground tabular-nums">
              {formatAuditDateTime(workflow.dates.createdAt)}
            </span>
          </DetailCell>
          <DetailCell label="Started">
            {workflow.dates.startedAt ? (
              <span className="text-body-s leading-4 font-medium text-foreground tabular-nums">
                {formatAuditDateTime(workflow.dates.startedAt)}
              </span>
            ) : (
              <span className="text-body-s leading-4 text-muted-foreground">
                Not started
              </span>
            )}
          </DetailCell>

          {extraMilestones.map(({ key, label }, index) => (
            <DetailCell
              key={key}
              label={label}
              className={cn(index % 3 !== 2 && "sm:border-r")}
            >
              <span className="text-body-s leading-4 font-medium text-foreground tabular-nums">
                {formatAuditDateTime(workflow.dates[key])}
              </span>
            </DetailCell>
          ))}
          {extraMilestones.length > 0 && extraMilestones.length % 3 !== 0
            ? Array.from({
                length: 3 - (extraMilestones.length % 3),
              }).map((_, idx) => (
                <div
                  key={`pad-${idx}`}
                  aria-hidden="true"
                  className="hidden border-b border-separator sm:block"
                />
              ))
            : null}
        </div>

        <div className="flex flex-col gap-[5px] px-4 py-3.5">
          <span className="text-[11.5px] leading-[14px] font-medium text-muted-foreground">
            Description
          </span>
          <p className="text-body-s leading-5 whitespace-pre-wrap text-foreground">
            {workflow.description || "No description provided."}
          </p>
        </div>
      </section>

      {workflow.status === "draft" ? (
        <WorkflowReadinessChecklist
          workflowId={workflow._id}
          onStart={workflow.canEdit ? () => setStartOpen(true) : undefined}
        />
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
          <div className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-separator bg-muted/50 pr-2 pl-4">
            <div className="flex items-center gap-2">
              <h2 className="text-[13.5px] leading-[18px] font-semibold text-foreground">
                Products in scope
              </h2>
              <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-tile bg-muted px-1.5 text-caption leading-[14px] font-medium text-muted-foreground tabular-nums dark:bg-surface-3">
                {workflow.products.length}
              </span>
            </div>
            {onNavigateTab ? (
              <SummaryPanelActionButton
                label="View all"
                onClick={() => onNavigateTab("products")}
              />
            ) : null}
          </div>

          {productsPreview.length === 0 ? (
            <div className="px-4 py-6 text-body-s text-muted-foreground">
              {workflow.canEdit
                ? "No products added yet. Open the Products tab to add products to this workflow."
                : "No products in this workflow."}
            </div>
          ) : (
            <>
              <div className="flex h-8 shrink-0 items-center gap-3 border-b border-separator px-4 text-[11.5px] leading-[14px] font-medium text-muted-foreground">
                <span className="min-w-0 flex-1">Product</span>
                <span className="w-12 shrink-0">Version</span>
                <span className="w-[74px] shrink-0">Progress</span>
                <span className="w-[108px] shrink-0">Status</span>
              </div>
              <div className="divide-y divide-separator">
                {productsPreview.map((product) => {
                  const pct = Math.max(
                    0,
                    Math.min(100, product.completeCount ?? 0),
                  );
                  return (
                    <div
                      key={product.lineageId}
                      className="flex items-center gap-3 px-4 py-[11px] transition-colors duration-150 ease-out hover:bg-surface-hover"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-[7px] border border-stroke-primary bg-muted dark:border-edge-2 dark:bg-surface-2">
                          <Icon
                            icon={Blockchain03Icon}
                            size={14}
                            strokeWidth={1.6}
                            className="text-icon"
                          />
                        </div>
                        <div className="flex min-w-0 flex-col gap-px">
                          <Link
                            href={`/products/${product.productVersionId}/product-information`}
                            className="truncate text-body-s leading-[17px] font-medium text-foreground hover:underline underline-offset-2"
                            title={product.name}
                          >
                            {product.name}
                          </Link>
                          <span className="truncate font-ui tabular-nums text-caption leading-[14px] text-muted-foreground">
                            {product.planNumber}
                          </span>
                        </div>
                      </div>
                      <div className="flex w-12 shrink-0 items-center">
                        <span className="rounded-[5px] bg-muted px-1.5 py-0.5 font-ui tabular-nums text-[11.5px] leading-[14px] font-medium text-fg-secondary dark:bg-surface-3">
                          v{product.version}
                        </span>
                      </div>
                      <div className="flex w-[74px] shrink-0 items-center">
                        <ProductProgressHoverCard
                          percentage={pct}
                          colorClass={getProductProgressColor(
                            pct,
                            product.status,
                          )}
                          size={15}
                          progress={pct}
                          product_name={product.name}
                          tabsCompleted={Math.round(
                            (pct / 100) * PRODUCT_COMPLETION_TAB_COUNT,
                          )}
                          totalTabs={PRODUCT_COMPLETION_TAB_COUNT}
                          href={`/products/${product.productVersionId}/product-information`}
                        />
                      </div>
                      <div className="flex w-[108px] shrink-0 items-center">
                        {product.status ? (
                          <ProductStatusBadge status={product.status} />
                        ) : (
                          <span className="text-label text-muted-foreground">
                            Missing
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              {workflow.products.length > productsPreview.length &&
              onNavigateTab ? (
                <div className="border-t border-separator bg-muted/30 px-4 py-2">
                  <button
                    type="button"
                    onClick={() => onNavigateTab("products")}
                    className="group inline-flex cursor-pointer items-center gap-1 text-label font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    +{workflow.products.length - productsPreview.length} more
                    products
                    <Icon
                      icon={ArrowRight02Icon}
                      size={12}
                      strokeWidth={2}
                      className="transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                    />
                  </button>
                </div>
              ) : null}
            </>
          )}
        </section>

        <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
          <div className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-separator bg-muted/50 pr-2 pl-4">
            <div className="flex items-center gap-2">
              <h2 className="text-[13.5px] leading-[18px] font-semibold text-foreground">
                Approvers snapshot
              </h2>
              <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-tile bg-muted px-1.5 text-caption leading-[14px] font-medium text-muted-foreground tabular-nums dark:bg-surface-3">
                {workflow.assignments.length}
              </span>
            </div>
            {onNavigateTab ? (
              <SummaryPanelActionButton
                label="Manage"
                onClick={() => onNavigateTab("approvals")}
              />
            ) : null}
          </div>

          {approversPreview.length === 0 ? (
            <div className="px-4 py-6 text-body-s text-muted-foreground">
              {workflow.canEdit
                ? "No approvers assigned yet. Open the Approvals tab to assign Product Team and Function approvers."
                : "No approvers assigned to this workflow."}
            </div>
          ) : (
            <>
              <div className="flex h-8 shrink-0 items-center gap-3 border-b border-separator px-4 text-[11.5px] leading-[14px] font-medium text-muted-foreground">
                <span className="w-[152px] shrink-0">Approver</span>
                <span className="min-w-0 flex-1">Product / Function</span>
                <span className="w-[140px] shrink-0 text-right">Status</span>
              </div>
              <div className="divide-y divide-separator">
                {approversPreview.map((assignment) => (
                  <div
                    key={assignment._id}
                    className="flex items-center gap-3 px-4 py-2.5 transition-colors duration-150 ease-out hover:bg-surface-hover"
                  >
                    <div className="w-[152px] shrink-0">
                      <HoverCard openDelay={200} closeDelay={100}>
                        <HoverCardTrigger asChild>
                          <div className="inline-flex max-w-full cursor-default items-center gap-2">
                            <ProductMemberAvatar
                              member={{ name: assignment.userSnapshot.name }}
                              className="size-[22px] shrink-0"
                            />
                            <span className="truncate text-[12.5px] leading-4 font-medium text-foreground">
                              {assignment.userSnapshot.name}
                            </span>
                          </div>
                        </HoverCardTrigger>
                        <HoverCardContent
                          align="start"
                          sideOffset={6}
                          className="w-[248px] overflow-hidden p-0"
                        >
                          <div className="flex items-center gap-2.5 px-3.5 py-2.5">
                            <ProductMemberAvatar
                              member={{ name: assignment.userSnapshot.name }}
                              className="size-8 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-body-s leading-4 font-medium text-foreground">
                                {assignment.userSnapshot.name}
                              </p>
                              <p className="mt-0.5 truncate text-caption leading-3.5 text-muted-foreground">
                                {assignment.userSnapshot.email}
                              </p>
                            </div>
                          </div>
                          {assignment.relationship ? (
                            <div className="flex items-center justify-between border-t border-separator px-3.5 py-2 text-label">
                              <span className="text-muted-foreground">Role</span>
                              <span className="font-medium text-foreground">
                                {
                                  WORKFLOW_RELATIONSHIP_LABELS[
                                    assignment.relationship
                                  ]
                                }
                              </span>
                            </div>
                          ) : null}
                        </HoverCardContent>
                      </HoverCard>
                    </div>
                    <span
                      className="min-w-0 flex-1 truncate text-label leading-4 text-muted-foreground"
                      title={getAssignmentScopeLabel(assignment)}
                    >
                      {getAssignmentScopeLabel(assignment)}
                    </span>
                    <div className="flex w-[140px] shrink-0 justify-end">
                      <WorkflowDecisionBadge
                        decision={assignment.decision}
                        closed={isEnded}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {workflow.assignments.length > approversPreview.length &&
              onNavigateTab ? (
                <div className="border-t border-separator bg-muted/30 px-4 py-2">
                  <button
                    type="button"
                    onClick={() => onNavigateTab("approvals")}
                    className="group inline-flex cursor-pointer items-center gap-1 text-label font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    +{workflow.assignments.length - approversPreview.length} more
                    approvers
                    <Icon
                      icon={ArrowRight02Icon}
                      size={12}
                      strokeWidth={2}
                      className="transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                    />
                  </button>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>

      {workflow.canEdit ? (
        <>
          <UpdateWorkflowDialog
            workflow={workflow}
            open={editOpen}
            onOpenChange={setEditOpen}
          />
          <StartWorkflowDialog
            workflow={workflow}
            open={startOpen}
            onOpenChange={setStartOpen}
          />
        </>
      ) : null}
    </div>
  );
}
