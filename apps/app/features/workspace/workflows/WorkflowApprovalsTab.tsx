"use client";

import { useState } from "react";
import { useAuth } from "react-oidc-context";
import {
  Blockchain03Icon,
  CancelCircleIcon,
  Delete02Icon,
  MessageEdit01Icon,
  MoreHorizontalIcon,
  Tick02Icon,
  UserAdd01Icon,
  UserSwitchIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Badge } from "@uprevit/ui/components/ui/badge";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@uprevit/ui/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import {
  InputGroup,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { InfoTooltip } from "@/components/common/InfoTooltip";
import {
  formatAuditDateTime,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { ProductMemberAvatar } from "@/features/workspace/products/ProductMemberAvatar";
import ProductMemberCombobox from "@/features/workspace/products/ProductMemberCombobox";
import { useUpdateWorkflow } from "@/hooks/workflow/useWorkflows";
import { APPROVER_USER_TYPES } from "@/types/user";
import type {
  WorkflowAssignmentDetail,
  WorkflowDetail,
  WorkflowProductDetail,
} from "@/types/workflow";
import { pluralize } from "@/utils/pluralize";
import { WORKFLOW_RELATIONSHIP_LABELS } from "@/utils/workflow/workflow-labels";
import { ApproveAssignmentDialog } from "./ApproveAssignmentDialog";
import { ConfirmWorkflowRemovalDialog } from "./ConfirmWorkflowRemovalDialog";
import { RejectWorkflowDialog } from "./RejectWorkflowDialog";
import { ReplaceApproverDialog } from "./ReplaceApproverDialog";
import { RequestChangesDialog } from "./RequestChangesDialog";
import { WorkflowDecisionBadge } from "./WorkflowDecisionBadge";

type UpdateWorkflow = ReturnType<typeof useUpdateWorkflow>;

type RemovalTarget = {
  assignment: WorkflowAssignmentDetail;
  groupLabel: string;
};
type DecisionTarget = RemovalTarget & {
  decision: "approve" | "reject" | "request_changes" | "replace";
};

type RowContext = {
  canEdit: boolean;
  canReplace: boolean;
  replacedNames: Map<string, string>;
  isOnTeam: (assignment: WorkflowAssignmentDetail) => boolean;
  disabled: boolean;
  isInReview: boolean;
  isActive: boolean;
  isEnded: boolean;
  currentUserId?: string;
  onRemove: (target: RemovalTarget) => void;
  onDecide: (target: DecisionTarget) => void;
};

function AddApproverButton(props: React.ComponentProps<typeof Button>) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          aria-label="Add approver"
          className="size-7 rounded-[7px] border-border bg-card text-icon hover:bg-surface-hover hover:text-foreground dark:border-edge-3 dark:bg-surface-2"
          {...props}
        >
          <Icon icon={UserAdd01Icon} size={14} strokeWidth={1.8} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Add approver</TooltipContent>
    </Tooltip>
  );
}

function ApprovalProgress({ workflow }: { workflow: WorkflowDetail }) {
  const total = workflow.assignments.length;
  const approved = workflow.assignments.filter(
    (assignment) => assignment.decision === "approved",
  ).length;
  const changesRequested = workflow.assignments.filter(
    (assignment) => assignment.decision === "changes_requested",
  ).length;
  const rejected = workflow.assignments.filter(
    (assignment) => assignment.decision === "rejected",
  ).length;
  const pending = Math.max(total - approved - changesRequested - rejected, 0);
  const percentage = total ? Math.round((approved / total) * 100) : 0;

  return (
    <section
      className={cn(
        WORKSPACE_PANEL_CLASS,
        "flex flex-col gap-3 px-[18px] py-4",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="font-sans text-h4 leading-6 font-semibold tracking-[-0.02em] text-foreground tabular-nums">
            {percentage}%
          </span>
          <span className="text-body-s leading-[18px] font-medium text-foreground">
            Approval progress
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-6 items-center gap-1.5 rounded-sm bg-card px-[9px] text-label leading-[14px] font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] tabular-nums dark:bg-surface-3 dark:shadow-[inset_0_0_0_1px_var(--edge-3)]">
            <span className="size-1.5 shrink-0 rounded-full bg-success" />
            {approved} Approved
          </span>
          {changesRequested > 0 ? (
            <span className="inline-flex h-6 items-center gap-1.5 rounded-sm bg-card px-[9px] text-label leading-[14px] font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] tabular-nums dark:bg-surface-3 dark:shadow-[inset_0_0_0_1px_var(--edge-3)]">
              <span className="size-1.5 shrink-0 rounded-full bg-warning" />
              {changesRequested} Changes requested
            </span>
          ) : null}
          {rejected > 0 ? (
            <span className="inline-flex h-6 items-center gap-1.5 rounded-sm bg-card px-[9px] text-label leading-[14px] font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] tabular-nums dark:bg-surface-3 dark:shadow-[inset_0_0_0_1px_var(--edge-3)]">
              <span className="size-1.5 shrink-0 rounded-full bg-destructive" />
              {rejected} Rejected
            </span>
          ) : null}
          {pending > 0 ? (
            <span className="inline-flex h-6 items-center gap-1.5 rounded-sm bg-card px-[9px] text-label leading-[14px] font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] tabular-nums dark:bg-surface-3 dark:shadow-[inset_0_0_0_1px_var(--edge-3)]">
              <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground" />
              {pending} Pending
            </span>
          ) : null}
        </div>
      </div>

      <div
        className="flex h-2 w-full items-center gap-1"
        role="progressbar"
        aria-label="Approvals"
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
    </section>
  );
}

function ProductTeamPicker({
  product,
  assignedIds,
  update,
}: {
  product: WorkflowProductDetail;
  assignedIds: string[];
  update: UpdateWorkflow;
}) {
  const [open, setOpen] = useState(false);
  const candidates = product.team.filter(
    (member) => !assignedIds.includes(member._id),
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <AddApproverButton disabled={update.isPending} />
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="end">
        <Command>
          <CommandList>
            <CommandEmpty>
              {product.team.length
                ? "Everyone on this Product Team is assigned."
                : "This product has no active owner or contributors."}
            </CommandEmpty>
            <CommandGroup>
              {candidates.map((member) => (
                <CommandItem
                  key={member._id}
                  value={member._id}
                  onSelect={() => {
                    update.mutate({
                      action: "add-assignment",
                      functionType: "product_team",
                      lineageId: product.lineageId,
                      userId: member._id,
                    });
                    setOpen(false);
                  }}
                >
                  <ProductMemberAvatar member={member} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{member.name}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {WORKFLOW_RELATIONSHIP_LABELS[member.relationship]}
                    </span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function ApprovalTableRow({
  leadCell,
  assignment,
  groupLabel,
  context,
  draftAddControl,
  isSubRow = false,
}: {
  leadCell: React.ReactNode;
  assignment: WorkflowAssignmentDetail;
  groupLabel: string;
  context: RowContext;
  draftAddControl?: React.ReactNode;
  isSubRow?: boolean;
}) {
  const { name, email } = assignment.userSnapshot;
  const {
    canEdit,
    canReplace,
    replacedNames,
    isOnTeam,
    disabled,
    isInReview,
    isActive,
    isEnded,
    currentUserId,
    onRemove,
    onDecide,
  } = context;

  const isMine = assignment.userId === currentUserId;
  const isUndecided =
    assignment.decision === "pending" ||
    assignment.decision === "changes_requested";
  const isEligible = !assignment.needsReplacement && isOnTeam(assignment);
  const canDecide = isInReview && isMine && isUndecided && isEligible;
  const canApprove = canDecide && !assignment.openChangeRequestCount;
  const canRequestChanges =
    isActive && isMine && isEligible && assignment.decision !== "rejected";
  const replacedName = replacedNames.get(assignment._id);
  const canApproveAgain =
    isActive &&
    isMine &&
    isEligible &&
    assignment.decision === "approved" &&
    !!assignment.contentChangedSinceDecision;
  const note = assignment.reason ?? assignment.comment;
  const openRequests = assignment.openChangeRequestCount ?? 0;

  const hasOverflowActions =
    canRequestChanges ||
    (canReplace && isUndecided) ||
    canDecide ||
    canEdit;

  const subMetaParts: string[] = [];
  if (replacedName) subMetaParts.push(`Replaced ${replacedName}`);
  if (canDecide && !openRequests) subMetaParts.push("Awaiting your decision");
  if (assignment.decidedAt) {
    subMetaParts.push(formatAuditDateTime(assignment.decidedAt));
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-3 px-4 py-[13px] transition-colors duration-150 ease-out hover:bg-surface-hover md:flex-row md:items-center md:gap-4",
        isSubRow && "bg-subtle/40",
      )}
    >
      <div className="w-full shrink-0 md:w-[240px]">{leadCell}</div>

      <div className="flex w-full shrink-0 items-center gap-[9px] md:w-[210px]">
        <HoverCard openDelay={200} closeDelay={100}>
          <HoverCardTrigger asChild>
            <div className="flex min-w-0 cursor-default items-center gap-[9px]">
              <ProductMemberAvatar
                member={{ name }}
                className="size-6 shrink-0"
              />
              <div className="flex min-w-0 flex-col gap-px">
                <span className="truncate text-[12.5px] leading-4 font-medium text-foreground">
                  {name}
                </span>
                {assignment.relationship ? (
                  <span className="truncate text-[11.5px] leading-[14px] text-muted-foreground">
                    {WORKFLOW_RELATIONSHIP_LABELS[assignment.relationship]}
                  </span>
                ) : null}
              </div>
            </div>
          </HoverCardTrigger>
          <HoverCardContent
            align="start"
            sideOffset={6}
            className="w-[248px] overflow-hidden p-0"
          >
            <div className="flex items-center gap-2.5 px-3.5 py-2.5">
              <ProductMemberAvatar
                member={{ name }}
                className="size-8 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-s leading-4 font-medium text-foreground">
                  {name}
                </p>
                <p className="mt-0.5 truncate text-caption leading-3.5 text-muted-foreground">
                  {email}
                </p>
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>
      </div>

      <div className="flex w-full shrink-0 flex-wrap items-center gap-1.5 md:w-[156px]">
        <WorkflowDecisionBadge
          decision={assignment.decision}
          closed={isEnded}
        />
        {assignment.needsReplacement && isUndecided ? (
          <Badge
            variant="outline"
            className="h-[22px] rounded-sm border-0 bg-warning-soft px-2 text-caption font-medium text-warning-strong"
          >
            Needs replacement
          </Badge>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {assignment.needsReplacement && isUndecided && isMine ? (
          <p className="text-label leading-4 font-medium text-warning-strong">
            You can no longer approve here. The initiator needs to replace you.
          </p>
        ) : null}

        {(assignment.decision === "changes_requested" || openRequests > 0) &&
        (isActive || openRequests > 0) ? (
          <p className="text-label leading-4 font-medium text-warning-strong">
            {openRequests
              ? `${pluralize(openRequests, "open change request")}${isMine && isActive ? ", waiting to be addressed" : ""}`
              : `Addressed, waiting for ${isMine ? "your" : "their"} decision`}
          </p>
        ) : null}

        {assignment.contentChangedSinceDecision ? (
          <p className="text-label leading-4 font-medium text-warning-strong">
            Content changed since this approval
          </p>
        ) : null}

        {note ? (
          <p className="line-clamp-2 text-label leading-4 whitespace-pre-wrap break-words text-foreground">
            {note}
          </p>
        ) : null}

        {subMetaParts.length > 0 ? (
          <p className="text-[11.5px] leading-[15px] text-muted-foreground tabular-nums">
            {subMetaParts.join(" · ")}
          </p>
        ) : !note &&
          !assignment.contentChangedSinceDecision &&
          !openRequests &&
          !(assignment.needsReplacement && isUndecided && isMine) ? (
          <span className="text-label text-faint-foreground">—</span>
        ) : null}
      </div>

      <div className="flex w-full shrink-0 items-center justify-end gap-1.5 md:w-[172px]">
        {canApprove ? (
          <Button
            type="button"
            size="sm"
            disabled={disabled}
            onClick={() =>
              onDecide({ assignment, groupLabel, decision: "approve" })
            }
            className="h-7 gap-1 rounded-[7px] border border-primary-700 px-[11px] text-label font-medium shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(127_34_254/0.2)] hover:bg-primary-hover"
          >
            <Icon icon={Tick02Icon} size={13} strokeWidth={2.2} />
            Approve
          </Button>
        ) : canApproveAgain ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled}
            onClick={() =>
              onDecide({ assignment, groupLabel, decision: "approve" })
            }
            className="h-7 rounded-[7px] border-stroke-strong bg-card px-2.5 text-label font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover dark:border-edge-3 dark:bg-surface-2"
          >
            Approve again
          </Button>
        ) : null}

        {draftAddControl}

        {hasOverflowActions ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                disabled={disabled}
                aria-label={`Actions for ${name}`}
                className="size-7 rounded-[7px] border-border bg-card text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground dark:border-edge-3 dark:bg-surface-2"
              >
                <Icon icon={MoreHorizontalIcon} size={14} strokeWidth={2} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {canRequestChanges ? (
                <DropdownMenuItem
                  onClick={() =>
                    onDecide({
                      assignment,
                      groupLabel,
                      decision: "request_changes",
                    })
                  }
                >
                  <Icon icon={MessageEdit01Icon} size={15} strokeWidth={1.8} />
                  Request changes
                </DropdownMenuItem>
              ) : null}
              {canReplace && isUndecided ? (
                <DropdownMenuItem
                  onClick={() =>
                    onDecide({ assignment, groupLabel, decision: "replace" })
                  }
                >
                  <Icon icon={UserSwitchIcon} size={15} strokeWidth={1.8} />
                  Replace approver
                </DropdownMenuItem>
              ) : null}
              {(canRequestChanges || (canReplace && isUndecided)) &&
              (canDecide || canEdit) ? (
                <DropdownMenuSeparator />
              ) : null}
              {canDecide ? (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() =>
                    onDecide({ assignment, groupLabel, decision: "reject" })
                  }
                >
                  <Icon icon={CancelCircleIcon} size={15} strokeWidth={1.8} />
                  Reject workflow
                </DropdownMenuItem>
              ) : null}
              {canEdit ? (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onRemove({ assignment, groupLabel })}
                >
                  <Icon icon={Delete02Icon} size={15} strokeWidth={1.8} />
                  Remove approver
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </div>
  );
}

function TableHeaderBar({ firstColLabel }: { firstColLabel: string }) {
  return (
    <div className="hidden h-[34px] shrink-0 items-center gap-4 border-b border-separator px-4 text-[11.5px] leading-[14px] font-medium text-muted-foreground md:flex">
      <span className="w-[240px] shrink-0">{firstColLabel}</span>
      <span className="w-[210px] shrink-0">Approver</span>
      <span className="w-[156px] shrink-0">Status</span>
      <span className="min-w-0 flex-1">Notes</span>
      <span className="w-[172px] shrink-0 text-right">Actions</span>
    </div>
  );
}

export function WorkflowApprovalsTab({
  workflow,
}: {
  workflow: WorkflowDetail;
}) {
  const auth = useAuth();
  const update = useUpdateWorkflow(workflow._id);
  const [functionLabel, setFunctionLabel] = useState("");
  const [decisionOpen, setDecisionOpen] = useState(false);
  const [decisionTarget, setDecisionTarget] = useState<DecisionTarget | null>(
    null,
  );
  const [removeOpen, setRemoveOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<RemovalTarget | null>(null);
  const { canEdit } = workflow;
  const isStarted = workflow.status !== "draft";

  const rowContext: RowContext = {
    canEdit,
    canReplace: workflow.canReplace,
    isOnTeam: (assignment) =>
      assignment.functionType !== "product_team" ||
      !!workflow.products
        .find((product) => product.lineageId === assignment.lineageId)
        ?.team.some((member) => member._id === assignment.userId),
    replacedNames: new Map(
      (workflow.replacedAssignments ?? []).map((item) => [
        item.replacementAssignmentId,
        item.userSnapshot.name,
      ]),
    ),
    disabled: update.isPending,
    isInReview: workflow.status === "in_review",
    isActive:
      workflow.status === "in_review" ||
      workflow.status === "ready_to_complete",
    isEnded: ["completed", "rejected", "cancelled"].includes(workflow.status),
    currentUserId: auth.user?.profile?.userId as string | undefined,
    onRemove: (target) => {
      setRemoveTarget(target);
      setRemoveOpen(true);
    },
    onDecide: (target) => {
      setDecisionTarget(target);
      setDecisionOpen(true);
    },
  };

  const confirmRemoval = () => {
    if (!removeTarget) return;
    update.mutate(
      {
        action: "remove-assignment",
        assignmentId: removeTarget.assignment._id,
      },
      { onSuccess: () => setRemoveOpen(false) },
    );
  };

  const productTeams = workflow.products.map((product) => ({
    product,
    assignments: workflow.assignments.filter(
      (assignment) =>
        assignment.functionType === "product_team" &&
        assignment.lineageId === product.lineageId,
    ),
  }));
  const coveredCount = productTeams.filter(
    (team) => team.assignments.length > 0,
  ).length;

  const functionGroups = [
    ...workflow.assignments
      .filter((assignment) => assignment.functionType === "function")
      .reduce((groups, assignment) => {
        const key = assignment.functionLabel.toLowerCase();
        groups.set(key, [...(groups.get(key) ?? []), assignment]);
        return groups;
      }, new Map<string, WorkflowAssignmentDetail[]>())
      .values(),
  ];

  const addFunctionApprover = (label: string, userId: string) =>
    update.mutate(
      {
        action: "add-assignment",
        functionType: "function",
        functionLabel: label,
        userId,
      },
      { onSuccess: () => setFunctionLabel("") },
    );

  return (
    <div className="flex flex-col gap-3.5">
      {isStarted ? <ApprovalProgress workflow={workflow} /> : null}

      <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
        <div className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-separator bg-muted/50 px-4">
          <div className="flex items-center gap-1.5">
            <h2 className="text-[13.5px] leading-[18px] font-semibold text-foreground">
              Product Team
            </h2>
            <InfoTooltip content="Each product needs at least one approver from its own Product Owner or Contributors." />
          </div>
          {productTeams.length > 0 ? (
            <span
              className={cn(
                "text-label leading-4 font-medium tabular-nums",
                coveredCount === productTeams.length
                  ? "text-success-strong"
                  : "text-muted-foreground",
              )}
            >
              {coveredCount} of {productTeams.length} covered
            </span>
          ) : null}
        </div>

        {productTeams.length === 0 ? (
          <p className="px-4 py-4 text-body-s text-muted-foreground">
            Add products first to assign Product Team approvers.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <div className="md:min-w-[920px]">
              <TableHeaderBar firstColLabel="Product" />
              <div className="divide-y divide-separator">
                {productTeams.map(({ product, assignments }) => {
                  const productLead = (
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex size-7 shrink-0 items-center justify-center rounded-[7px] border border-stroke-primary bg-muted dark:border-edge-2 dark:bg-surface-2">
                        <Icon
                          icon={Blockchain03Icon}
                          size={14}
                          strokeWidth={1.6}
                          className="text-icon"
                        />
                      </div>
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            className="truncate text-body-s leading-[17px] font-medium text-foreground"
                            title={product.name}
                          >
                            {product.name}
                          </span>
                          <span className="shrink-0 rounded-[5px] border border-stroke-primary bg-muted px-1.5 py-px font-ui text-[10.5px] leading-[14px] font-medium text-fg-secondary tabular-nums dark:border-edge-2 dark:bg-surface-3">
                            v{product.version}
                          </span>
                        </div>
                        <span className="truncate font-ui tabular-nums text-caption leading-[14px] text-muted-foreground">
                          {product.planNumber}
                        </span>
                      </div>
                    </div>
                  );

                  const addControl = canEdit ? (
                    <ProductTeamPicker
                      product={product}
                      assignedIds={assignments.map((item) => item.userId)}
                      update={update}
                    />
                  ) : null;

                  if (assignments.length === 0) {
                    return (
                      <div
                        key={product.lineageId}
                        className="flex flex-col gap-3 px-4 py-[13px] md:flex-row md:items-center md:gap-4"
                      >
                        <div className="w-full shrink-0 md:w-[240px]">
                          {productLead}
                        </div>
                        <p className="flex-1 text-body-s text-warning-strong">
                          No approver yet
                        </p>
                        <div className="flex w-full shrink-0 items-center justify-end md:w-[172px]">
                          {addControl}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={product.lineageId}
                      className="divide-y divide-separator/70"
                    >
                      {assignments.map((assignment, idx) => (
                        <ApprovalTableRow
                          key={assignment._id}
                          leadCell={
                            idx === 0 ? (
                              productLead
                            ) : (
                              <span className="hidden pl-[38px] text-caption text-muted-foreground md:inline">
                                {product.name}
                              </span>
                            )
                          }
                          assignment={assignment}
                          groupLabel={product.name}
                          context={rowContext}
                          draftAddControl={idx === 0 ? addControl : undefined}
                          isSubRow={idx > 0}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
        <div className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-separator bg-muted/50 px-4">
          <div className="flex items-center gap-1.5">
            <h2 className="text-[13.5px] leading-[18px] font-semibold text-foreground">
              Functions
            </h2>
            <InfoTooltip content="Approve the whole workflow, e.g. Quality or Regulatory. The same person can be assigned under more than one function." />
          </div>
          <span className="text-label leading-4 text-muted-foreground tabular-nums">
            {pluralize(functionGroups.length, "function")}
          </span>
        </div>

        {functionGroups.length === 0 && !canEdit ? (
          <p className="px-4 py-4 text-body-s text-muted-foreground">
            No function approvers assigned.
          </p>
        ) : (
          <>
            {functionGroups.length > 0 ? (
              <div className="overflow-x-auto">
                <div className="md:min-w-[920px]">
                  <TableHeaderBar firstColLabel="Function" />
                  <div className="divide-y divide-separator">
                    {functionGroups.map((assignments) => {
                      const label = assignments[0].functionLabel;
                      const addControl = canEdit ? (
                        <ProductMemberCombobox
                          userTypes={APPROVER_USER_TYPES}
                          placeholder="Add approver"
                          excludeIds={assignments.map((item) => item.userId)}
                          onSelect={(member) =>
                            addFunctionApprover(label, member._id)
                          }
                          trigger={
                            <AddApproverButton disabled={update.isPending} />
                          }
                        />
                      ) : null;

                      return (
                        <div
                          key={label}
                          className="divide-y divide-separator/70"
                        >
                          {assignments.map((assignment, idx) => (
                            <ApprovalTableRow
                              key={assignment._id}
                              leadCell={
                                idx === 0 ? (
                                  <span
                                    className="block truncate text-body-s leading-[17px] font-medium text-foreground"
                                    title={label}
                                  >
                                    {label}
                                  </span>
                                ) : (
                                  <span className="hidden text-caption text-muted-foreground md:inline">
                                    {label}
                                  </span>
                                )
                              }
                              assignment={assignment}
                              groupLabel={label}
                              context={rowContext}
                              draftAddControl={
                                idx === 0 ? addControl : undefined
                              }
                              isSubRow={idx > 0}
                            />
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            {canEdit ? (
              <div
                className={cn(
                  "flex flex-col gap-3 bg-muted/30 px-4 py-3 md:flex-row md:items-center md:gap-4",
                  functionGroups.length > 0 && "border-t border-separator",
                )}
              >
                <div className="w-full shrink-0 md:w-[240px]">
                  <InputGroup size="md">
                    <InputGroupInput
                      aria-label="New function name"
                      placeholder="New function, e.g. Quality"
                      maxLength={60}
                      value={functionLabel}
                      onChange={(event) => setFunctionLabel(event.target.value)}
                    />
                  </InputGroup>
                </div>
                <div className="w-full md:w-[260px]">
                  <ProductMemberCombobox
                    userTypes={APPROVER_USER_TYPES}
                    placeholder={
                      functionLabel.trim()
                        ? "Pick the first approver…"
                        : "Name the function first"
                    }
                    disabled={!functionLabel.trim() || update.isPending}
                    onSelect={(member) =>
                      addFunctionApprover(functionLabel.trim(), member._id)
                    }
                  />
                </div>
              </div>
            ) : null}
          </>
        )}
      </section>

      {decisionTarget?.decision === "approve" ? (
        <ApproveAssignmentDialog
          workflowId={workflow._id}
          assignment={decisionTarget.assignment}
          groupLabel={decisionTarget.groupLabel}
          open={decisionOpen}
          onOpenChange={setDecisionOpen}
        />
      ) : decisionTarget?.decision === "reject" ? (
        <RejectWorkflowDialog
          workflow={workflow}
          assignment={decisionTarget.assignment}
          open={decisionOpen}
          onOpenChange={setDecisionOpen}
        />
      ) : decisionTarget?.decision === "replace" ? (
        <ReplaceApproverDialog
          key={decisionTarget.assignment._id}
          workflow={workflow}
          assignment={decisionTarget.assignment}
          groupLabel={decisionTarget.groupLabel}
          open={decisionOpen}
          onOpenChange={setDecisionOpen}
        />
      ) : decisionTarget?.decision === "request_changes" ? (
        <RequestChangesDialog
          key={decisionTarget.assignment._id}
          workflow={workflow}
          assignment={decisionTarget.assignment}
          open={decisionOpen}
          onOpenChange={setDecisionOpen}
        />
      ) : null}

      {canEdit ? (
        <ConfirmWorkflowRemovalDialog
          open={removeOpen}
          onOpenChange={setRemoveOpen}
          title="Remove approver"
          message={
            <>
              Are you sure you want to remove{" "}
              <strong>{removeTarget?.assignment.userSnapshot.name}</strong> as
              an approver for <strong>{removeTarget?.groupLabel}</strong>?
            </>
          }
          onConfirm={confirmRemoval}
          isPending={update.isPending}
        />
      ) : null}
    </div>
  );
}
