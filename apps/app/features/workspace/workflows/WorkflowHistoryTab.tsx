"use client";

import Link from "next/link";
import {
  AlertCircleIcon,
  ArrowUpRight01Icon,
  CancelCircleIcon,
  CheckmarkBadge01Icon,
  Clock01Icon,
  FileEditIcon,
  MessageEdit01Icon,
  PlayIcon,
  ReplyIcon,
  SentIcon,
  StopCircleIcon,
  TaskDone01Icon,
  Tick02Icon,
  UserSwitchIcon,
  UserWarning01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import { ErrorState } from "@/components/common/ErrorState";
import { InfoTooltip } from "@/components/common/InfoTooltip";
import {
  formatAuditDateTime,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { ProductMemberAvatar } from "@/features/workspace/products/ProductMemberAvatar";
import { useWorkflowHistory } from "@/hooks/workflow/useWorkflows";
import type {
  WorkflowDetail,
  WorkflowEvent,
  WorkflowEventType,
} from "@/types/workflow";
import { pluralize } from "@/utils/pluralize";

const EVENT_STYLES: Record<
  WorkflowEventType,
  { icon: typeof PlayIcon; verb: string }
> = {
  started: {
    icon: PlayIcon,
    verb: "started the workflow",
  },
  approved: {
    icon: Tick02Icon,
    verb: "approved",
  },
  approval_reconfirmed: {
    icon: Tick02Icon,
    verb: "approved again on the latest content",
  },
  content_changed: {
    icon: FileEditIcon,
    verb: "changed",
  },
  changes_requested: {
    icon: MessageEdit01Icon,
    verb: "requested changes",
  },
  change_request_addressed: {
    icon: Tick02Icon,
    verb: "addressed a change request",
  },
  discussion_replied: {
    icon: ReplyIcon,
    verb: "replied",
  },
  approver_replaced: {
    icon: UserSwitchIcon,
    verb: "replaced",
  },
  approver_unavailable: {
    icon: UserWarning01Icon,
    verb: "removed",
  },
  reminder_sent: {
    icon: SentIcon,
    verb: "sent a reminder",
  },
  ready_to_complete: {
    icon: TaskDone01Icon,
    verb: "made the workflow ready to complete",
  },
  completed: {
    icon: CheckmarkBadge01Icon,
    verb: "completed the workflow",
  },
  rejected: {
    icon: CancelCircleIcon,
    verb: "rejected the workflow",
  },
  cancelled: {
    icon: StopCircleIcon,
    verb: "cancelled the workflow",
  },
};

const FALLBACK_STYLE = {
  icon: Clock01Icon,
  verb: "updated the workflow",
};

function eventContext(event: WorkflowEvent, workflow: WorkflowDetail) {
  const product = event.lineageId
    ? workflow.products.find((item) => item.lineageId === event.lineageId)
    : undefined;
  if (event.type === "changes_requested") {
    const scope = `on ${product ? product.name : "the whole workflow"}`;
    return `as ${event.data.functionLabel} · ${scope}${event.data.reopened ? " · back to In review" : ""}`;
  }
  if (event.type === "change_request_addressed") {
    return `from ${event.data.requestedBy} · on ${product ? product.name : "the whole workflow"}`;
  }
  if (event.type === "discussion_replied") {
    const subject =
      event.data.kind === "change_request" ? "change request" : "comment";
    return `to ${event.data.repliedTo}'s ${subject} · on ${product ? product.name : "the whole workflow"}`;
  }
  if (event.type === "content_changed") {
    const notified = event.data.notified ?? [];
    return `${event.data.productName ?? product?.name ?? "a product"} · ${notified.length ? `notified ${notified.join(", ")}` : "no new notices"}`;
  }
  if (event.type === "approver_replaced") {
    return `${event.data.from?.name ?? "an approver"} with ${event.data.to?.name ?? "another member"} · as ${event.data.functionLabel}${product ? ` · ${product.name}` : ""}`;
  }
  if (event.type === "approver_unavailable") {
    const from =
      event.data.cause === "removed_from_workspace"
        ? "the workspace"
        : "the Product Team";
    return `${event.data.approver?.name ?? "an approver"} from ${from} · needs replacement as ${event.data.functionLabel}${product ? ` · ${product.name}` : ""}`;
  }
  if (event.type === "reminder_sent") {
    return `to ${(event.data.notified ?? []).join(", ")}`;
  }
  if (event.type === "ready_to_complete") return "with the final approval";
  if (event.type === "completed") {
    const released = `${pluralize(event.data.productCount ?? 0, "product")} released`;
    return event.data.automatic
      ? `automatically with the final approval · ${released}`
      : released;
  }
  if (event.type === "started") {
    const { productCount = 0, assignmentCount = 0 } = event.data;
    return `· ${pluralize(productCount, "Product")}, ${pluralize(assignmentCount, "assignment")}`;
  }
  if (!event.data.functionLabel) return null;
  return `as ${event.data.functionLabel}${product ? ` · ${product.name}` : ""}`;
}

function HistoryItem({
  event,
  workflow,
  isLast,
}: {
  event: WorkflowEvent;
  workflow: WorkflowDetail;
  isLast: boolean;
}) {
  const style = EVENT_STYLES[event.type] ?? FALLBACK_STYLE;
  const context = eventContext(event, workflow);
  const note = event.reason ?? event.comment;

  return (
    <li className="flex gap-4">
      <div className="flex w-[34px] shrink-0 flex-col items-center">
        <div className="relative size-[34px] shrink-0">
          <ProductMemberAvatar
            member={{ name: event.actorSnapshot.name }}
            className="size-[34px]"
          />
          <span
            aria-hidden="true"
            className="absolute -right-[3px] -bottom-[3px] flex size-[17px] items-center justify-center rounded-full border border-stroke-strong bg-card text-fg-secondary shadow-[0_1px_2px_rgb(0_0_0/0.06)] dark:border-edge-3 dark:bg-surface-3"
          >
            <Icon icon={style.icon} size={9} strokeWidth={2.2} />
          </span>
        </div>
        {!isLast ? (
          <div
            aria-hidden="true"
            className="my-1.5 w-px flex-1 bg-separator"
          />
        ) : null}
      </div>

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-2",
          !isLast && "pb-5",
        )}
      >
        <div className="flex flex-col gap-0.5">
          <p className="text-body-s leading-[18px] text-muted-foreground">
            <span
              className="font-semibold text-foreground"
              title={event.actorSnapshot.email}
            >
              {event.actorSnapshot.name} {style.verb}
            </span>
            {context ? ` ${context}` : null}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-label leading-4 text-muted-foreground tabular-nums">
            <time dateTime={event.createdAt}>
              {formatAuditDateTime(event.createdAt)}
            </time>
            {event.type === "content_changed" && event.data.productVersionId ? (
              <Link
                href={`/products/${event.data.productVersionId}/logs`}
                className="inline-flex items-center gap-0.5 font-medium text-foreground underline-offset-2 hover:underline"
              >
                View changes
                <Icon icon={ArrowUpRight01Icon} size={12} strokeWidth={2} />
              </Link>
            ) : null}
          </div>
        </div>

        {note ? (
          <div className="rounded-md border border-separator bg-subtle px-3 py-[9px] text-[12.5px] leading-[18px] whitespace-pre-wrap break-words text-foreground">
            {event.reason ? (
              <span className="font-medium text-foreground">Reason: </span>
            ) : null}
            {note}
          </div>
        ) : null}
      </div>
    </li>
  );
}

export function WorkflowHistoryTab({ workflow }: { workflow: WorkflowDetail }) {
  const isDraft = workflow.status === "draft";
  const { data, isPending, isError, refetch } = useWorkflowHistory(
    workflow._id,
    workflow.status,
  );
  const events = data?.events ?? [];

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
      <div className="flex h-[46px] shrink-0 items-center justify-between gap-2 border-b border-separator bg-muted/50 px-5">
        <div className="flex items-center gap-1.5">
          <h2 className="text-[13.5px] leading-[18px] font-semibold text-foreground">
            History
          </h2>
          <InfoTooltip content="Every decision and status change, newest first. Names and emails are saved as they were at the time." />
        </div>
        {!isDraft && events.length > 0 ? (
          <span className="text-label leading-4 text-muted-foreground tabular-nums">
            {pluralize(events.length, "event")}
          </span>
        ) : null}
      </div>

      {isDraft ? (
        <EmptyHistory text="History starts when the workflow is started." />
      ) : isPending ? (
        <div className="space-y-4 px-6 py-5">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="flex gap-4">
              <Skeleton className="size-[34px] shrink-0 rounded-full" />
              <div className="flex-1 space-y-1.5 pt-1">
                <Skeleton className="h-4 w-72" />
                <Skeleton className="h-3 w-36" />
              </div>
            </div>
          ))}
        </div>
      ) : isError && !data ? (
        <ErrorState
          embedded
          icon={AlertCircleIcon}
          title="Failed to load history"
          onRetry={() => refetch()}
        />
      ) : events.length === 0 ? (
        <EmptyHistory text="No events yet." />
      ) : (
        <ol className="flex flex-col px-6 py-5">
          {events.map((event, index) => (
            <HistoryItem
              key={event._id}
              event={event}
              workflow={workflow}
              isLast={index === events.length - 1}
            />
          ))}
        </ol>
      )}
    </section>
  );
}

function EmptyHistory({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 px-5 py-6 text-body-s text-muted-foreground">
      <Icon icon={Clock01Icon} size={15} className="text-icon" />
      {text}
    </div>
  );
}
