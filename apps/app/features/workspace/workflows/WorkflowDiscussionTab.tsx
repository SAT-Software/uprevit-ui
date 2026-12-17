"use client";

import { useRef, useState } from "react";
import {
  AlertCircleIcon,
  BubbleChatIcon,
  Layers01Icon,
  ReplyIcon,
  SentIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Badge } from "@uprevit/ui/components/ui/badge";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@uprevit/ui/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { ErrorState } from "@/components/common/ErrorState";
import { InfoTooltip } from "@/components/common/InfoTooltip";
import {
  formatAuditDateTime,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { ProductMemberAvatar } from "@/features/workspace/products/ProductMemberAvatar";
import { useWorkflowAttachmentUploads } from "@/hooks/workflow/useWorkflowAttachmentUploads";
import {
  useAddWorkflowComment,
  useReplyToDiscussion,
  useWorkflowDiscussion,
} from "@/hooks/workflow/useWorkflows";
import type {
  WorkflowActor,
  WorkflowDetail,
  WorkflowDiscussionItem,
  WorkflowDiscussionKind,
  WorkflowDiscussionScope,
} from "@/types/workflow";
import { AddressRequestDialog } from "./AddressRequestDialog";
import {
  WorkflowAttachButton,
  WorkflowAttachmentGallery,
  WorkflowAttachmentUploadList,
} from "./WorkflowAttachments";
import { getScopeLabel, WorkflowScopeSelect } from "./WorkflowScope";

const COMMENT_MAX_LENGTH = 1000;

const FILTERS: {
  value: "all" | WorkflowDiscussionKind;
  label: string;
  icon: typeof Layers01Icon;
}[] = [
  { value: "all", label: "All", icon: Layers01Icon },
  { value: "change_request", label: "Change requests", icon: AlertCircleIcon },
  { value: "comment", label: "Comments", icon: BubbleChatIcon },
];

type ThreadEntry = {
  key: string;
  author: WorkflowActor;
  action?: string;
  createdAt?: string;
  body?: string;
  attachments?: WorkflowDiscussionItem["attachments"];
};

function threadEntries(item: WorkflowDiscussionItem): ThreadEntry[] {
  const entries: ThreadEntry[] = (item.replies ?? []).map((reply) => ({
    key: reply._id,
    author: reply.authorSnapshot,
    createdAt: reply.createdAt,
    body: reply.body,
    attachments: reply.attachments,
  }));
  if (item.status === "addressed" && item.addressedBySnapshot) {
    entries.push({
      key: "addressed",
      author: item.addressedBySnapshot,
      action: "addressed this",
      createdAt: item.addressedAt,
      body: item.addressNote,
    });
  }
  return entries.sort((a, b) =>
    (a.createdAt ?? "").localeCompare(b.createdAt ?? ""),
  );
}

function ThreadRow({
  isLast,
  children,
}: {
  isLast: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-stretch gap-2.5">
      <div aria-hidden="true" className="relative w-8 shrink-0">
        {!isLast ? (
          <div className="absolute top-[5px] bottom-0 left-[15.25px] w-[1.5px] bg-separator" />
        ) : null}
        <div className="ml-[15.25px] h-[13px] w-[22px] rounded-bl-[8px] border-b-[1.5px] border-l-[1.5px] border-separator" />
      </div>
      <div className={cn("min-w-0 flex-1", !isLast && "pb-2.5")}>
        {children}
      </div>
    </div>
  );
}

function ThreadReply({ entry }: { entry: ThreadEntry }) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <ProductMemberAvatar
        member={{ name: entry.author.name }}
        className="size-6 shrink-0"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-lg border border-separator bg-subtle px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              className="truncate text-[12.5px] leading-4 font-semibold text-foreground"
              title={entry.author.formerMember ? undefined : entry.author.email}
            >
              {entry.author.name}
              {entry.author.formerMember && entry.author.name !== "Former member" && (
                <span className="ml-1 text-xs font-normal text-muted-foreground">· Former member</span>
              )}
            </span>
            {entry.action ? (
              <span className="shrink-0 text-label leading-4 text-muted-foreground">
                {entry.action}
              </span>
            ) : null}
          </div>
          {entry.createdAt ? (
            <time
              dateTime={entry.createdAt}
              className="text-[11.5px] leading-4 text-muted-foreground tabular-nums"
            >
              {formatAuditDateTime(entry.createdAt)}
            </time>
          ) : null}
        </div>
        {entry.body ? (
          <p className="text-body-s leading-[19px] whitespace-pre-wrap break-words text-foreground">
            {entry.body}
          </p>
        ) : null}
        <div className="[&_a]:bg-card dark:[&_a]:bg-surface-3">
          <WorkflowAttachmentGallery attachments={entry.attachments} />
        </div>
      </div>
    </div>
  );
}

function DiscussionComposer({
  workflowId,
  label,
  placeholder,
  submitLabel,
  pendingLabel,
  isPending,
  onSubmit,
  toolbar,
  onCancel,
  autoFocus,
}: {
  workflowId: string;
  label: string;
  placeholder: string;
  submitLabel: string;
  pendingLabel: string;
  isPending: boolean;
  onSubmit: (
    input: { body: string; attachments: string[] },
    reset: () => void,
  ) => void;
  toolbar?: React.ReactNode;
  onCancel?: () => void;
  autoFocus?: boolean;
}) {
  const [body, setBody] = useState("");
  const uploads = useWorkflowAttachmentUploads(workflowId);
  const trimmed = body.trim();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trimmed || isPending || uploads.isUploading) return;
    onSubmit({ body: trimmed, attachments: uploads.keys }, () => {
      setBody("");
      uploads.reset();
    });
  };

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-3 rounded-lg border border-stroke-strong bg-card px-3.5 py-3 shadow-[0_1px_2px_rgb(0_0_0/0.03)] transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 dark:border-edge-3 dark:bg-surface-2"
    >
      <textarea
        aria-label={label}
        placeholder={placeholder}
        rows={2}
        maxLength={COMMENT_MAX_LENGTH}
        value={body}
        disabled={isPending}
        autoFocus={autoFocus}
        onChange={(event) => setBody(event.target.value)}
        onPaste={uploads.onPaste}
        onKeyDown={(event) => {
          if (event.key === "Escape" && onCancel && !isPending) onCancel();
        }}
        className="min-h-[44px] w-full resize-none bg-transparent text-body-s leading-5 text-foreground placeholder:text-placeholder focus:outline-none disabled:opacity-50"
      />

      {uploads.attachments.length > 0 || uploads.isUploading ? (
        <WorkflowAttachmentUploadList uploads={uploads} disabled={isPending} />
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-separator pt-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {toolbar}
          <WorkflowAttachButton
            uploads={uploads}
            disabled={isPending}
            label={toolbar ? "Attach image" : undefined}
          />
        </div>
        <div className="flex items-center gap-1.5">
          {onCancel ? (
            <Button
              type="button"
              variant="ghost"
              size="default"
              disabled={isPending}
              onClick={onCancel}
              className="h-[30px] rounded-md px-3 text-[12.5px] font-medium"
            >
              Cancel
            </Button>
          ) : null}
          <Button
            type="submit"
            variant="invert"
            size="default"
            disabled={!trimmed || isPending || uploads.isUploading}
            className="h-[30px] gap-1.5 rounded-md px-3 text-[12.5px] font-medium"
          >
            <Icon icon={SentIcon} size={13} strokeWidth={1.8} />
            {isPending ? pendingLabel : submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}

function ReplyComposer({
  workflowId,
  itemId,
  authorName,
  onClose,
}: {
  workflowId: string;
  itemId: string;
  authorName: string;
  onClose: () => void;
}) {
  const { mutate: reply, isPending } = useReplyToDiscussion(workflowId);

  return (
    <DiscussionComposer
      workflowId={workflowId}
      label={`Reply to ${authorName}`}
      placeholder="Write a reply…"
      submitLabel="Reply"
      pendingLabel="Replying…"
      isPending={isPending}
      autoFocus
      onCancel={onClose}
      onSubmit={(input, reset) =>
        reply(
          { itemId, ...input },
          {
            onSuccess: () => {
              reset();
              onClose();
            },
          },
        )
      }
    />
  );
}

function DiscussionItem({
  item,
  workflow,
  canAddress,
  canReply,
  onAddress,
}: {
  item: WorkflowDiscussionItem;
  workflow: WorkflowDetail;
  canAddress: boolean;
  canReply: boolean;
  onAddress: (item: WorkflowDiscussionItem) => void;
}) {
  const [replying, setReplying] = useState(false);
  const replyButtonRef = useRef<HTMLButtonElement>(null);
  const closeReply = () => {
    setReplying(false);
    requestAnimationFrame(() => replyButtonRef.current?.focus());
  };
  const isRequest = item.kind === "change_request";
  const addressed = item.status === "addressed";
  const functionLabel = workflow.assignments.find(
    (assignment) => assignment._id === item.assignmentId,
  )?.functionLabel;
  const scopeLabel = getScopeLabel(item.scope, workflow.products);
  const metaParts = [functionLabel, scopeLabel].filter(Boolean);

  const entries = threadEntries(item);
  const showComposer = replying && canReply;
  const hasThread = entries.length > 0 || showComposer;

  return (
    <li className="flex flex-col px-5 py-[18px]">
      <div className="flex items-stretch gap-2.5">
        <div className="flex w-8 shrink-0 flex-col items-center">
          <ProductMemberAvatar
            member={{ name: item.authorSnapshot.name }}
            className="size-8 shrink-0"
          />
          {hasThread ? (
            <div
              aria-hidden="true"
              className="w-[1.5px] flex-1 bg-separator"
            />
          ) : null}
        </div>

        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col gap-2.5",
            hasThread && "pb-3",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-px">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <span
                  className="text-body-s leading-[17px] font-semibold text-foreground"
                  title={item.authorSnapshot.formerMember ? undefined : item.authorSnapshot.email}
                >
                  {item.authorSnapshot.name}
                  {item.authorSnapshot.formerMember && item.authorSnapshot.name !== "Former member" && (
                    <span className="ml-1 text-xs font-normal text-muted-foreground">· Former member</span>
                  )}
                </span>
                {metaParts.length > 0 ? (
                  <span className="truncate text-label leading-4 text-muted-foreground">
                    {metaParts.join(" · ")}
                  </span>
                ) : null}
              </div>
              <time
                dateTime={item.createdAt}
                className="text-[11.5px] leading-[15px] text-muted-foreground tabular-nums"
              >
                {formatAuditDateTime(item.createdAt)}
              </time>
            </div>

            {isRequest || canAddress ? (
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                {isRequest ? (
                  <Badge
                    variant="outline"
                    className="h-[22px] shrink-0 gap-1.5 rounded-sm border-0 bg-card pr-[9px] pl-2 font-ui text-[11.5px] leading-[14px] font-medium whitespace-nowrap text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.03)] dark:bg-surface-3 dark:shadow-[inset_0_0_0_1px_var(--edge-3)]"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        addressed ? "bg-success" : "bg-warning",
                      )}
                    />
                    {addressed ? "Request addressed" : "Change request"}
                  </Badge>
                ) : null}
                {canAddress ? (
                  <Button
                    type="button"
                    size="default"
                    variant="invert"
                    onClick={() => onAddress(item)}
                    className="h-7 gap-1.5 rounded-md px-2.5 text-label font-medium has-[>svg]:px-2.5"
                  >
                    <Icon icon={Tick02Icon} size={13} strokeWidth={2} />
                    Mark addressed
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>

          <p className="text-[13.5px] leading-5 whitespace-pre-wrap break-words text-foreground">
            {item.body}
          </p>

          <WorkflowAttachmentGallery attachments={item.attachments} />

          {canReply && !replying ? (
            <Button
              ref={replyButtonRef}
              type="button"
              variant="plain"
              size="sm"
              aria-label={`Reply to ${item.authorSnapshot.name}`}
              onClick={() => setReplying(true)}
              className="h-6 w-fit gap-1.5 px-0 text-label font-medium has-[>svg]:px-0"
            >
              <Icon icon={ReplyIcon} size={13} strokeWidth={1.8} />
              Reply
            </Button>
          ) : null}
        </div>
      </div>

      {entries.map((entry, index) => (
        <ThreadRow
          key={entry.key}
          isLast={index === entries.length - 1 && !showComposer}
        >
          <ThreadReply entry={entry} />
        </ThreadRow>
      ))}

      {showComposer ? (
        <ThreadRow isLast>
          <ReplyComposer
            workflowId={workflow._id}
            itemId={item._id}
            authorName={item.authorSnapshot.name}
            onClose={closeReply}
          />
        </ThreadRow>
      ) : null}
    </li>
  );
}

function CommentComposer({ workflow }: { workflow: WorkflowDetail }) {
  const [scope, setScope] = useState<WorkflowDiscussionScope>({
    type: "package",
  });
  const { mutate: addComment, isPending } = useAddWorkflowComment(workflow._id);

  return (
    <div className="border-t border-separator bg-card px-5 py-4">
      <DiscussionComposer
        workflowId={workflow._id}
        label="Comment"
        placeholder="Write a comment, or paste a screenshot…"
        submitLabel="Comment"
        pendingLabel="Posting…"
        isPending={isPending}
        toolbar={
          <WorkflowScopeSelect
            products={workflow.products}
            value={scope}
            disabled={isPending}
            className="h-[30px] w-auto max-w-64 rounded-md px-2.5 text-[12.5px] font-medium shadow-[0_1px_2px_rgb(0_0_0/0.03)]"
            onValueChange={setScope}
          />
        }
        onSubmit={(input, reset) =>
          addComment({ ...input, scope }, { onSuccess: reset })
        }
      />
    </div>
  );
}

export function WorkflowDiscussionTab({
  workflow,
}: {
  workflow: WorkflowDetail;
}) {
  const [filter, setFilter] = useState<"all" | WorkflowDiscussionKind>("all");
  const [addressOpen, setAddressOpen] = useState(false);
  const [addressTarget, setAddressTarget] =
    useState<WorkflowDiscussionItem | null>(null);
  const isDraft = workflow.status === "draft";
  const isActive =
    workflow.status === "in_review" || workflow.status === "ready_to_complete";
  const { data, isPending, isError, refetch } = useWorkflowDiscussion(
    workflow._id,
    workflow.status,
    filter === "all" ? undefined : filter,
  );
  const items = data?.items ?? [];

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-separator bg-muted/50 px-5">
        <div className="flex items-center gap-1.5">
          <h2 className="text-[13.5px] leading-[18px] font-semibold text-foreground">
            Discussion
          </h2>
          <InfoTooltip content="Comments and change requests on one product or the whole workflow. Change requests, their answers and replies send notifications." />
        </div>
        {!isDraft ? (
          <ToggleGroup
            type="single"
            value={filter}
            onValueChange={(value) =>
              value && setFilter(value as typeof filter)
            }
            aria-label="Filter discussion"
            className="h-[30px] gap-0.5 rounded-md border border-separator bg-muted p-0.5 dark:border-edge-2 dark:bg-surface-2"
          >
            {FILTERS.map(({ value, label, icon }) => (
              <Tooltip key={value}>
                <TooltipTrigger asChild>
                  <ToggleGroupItem
                    value={value}
                    aria-label={label}
                    className={cn(
                      "h-[24px] w-7 min-w-0 rounded-sm border border-transparent p-0 text-icon hover:bg-transparent hover:text-foreground",
                      filter === value &&
                        "border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)] hover:bg-card dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-3",
                    )}
                  >
                    <Icon icon={icon} size={14} strokeWidth={1.6} />
                  </ToggleGroupItem>
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            ))}
          </ToggleGroup>
        ) : null}
      </div>

      {isDraft ? (
        <EmptyDiscussion text="Discussion opens when the workflow starts." />
      ) : isPending ? (
        <div className="space-y-4 p-5">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="flex gap-3">
              <Skeleton className="size-8 rounded-full" />
              <div className="flex-1 space-y-2 pt-0.5">
                <Skeleton className="h-4 w-64" />
                <Skeleton className="h-3.5 w-full max-w-md" />
              </div>
            </div>
          ))}
        </div>
      ) : isError && !data ? (
        <ErrorState
          embedded
          icon={AlertCircleIcon}
          title="Failed to load discussion"
          onRetry={() => refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyDiscussion
          text={
            filter === "change_request"
              ? "No change requests."
              : filter === "comment"
                ? "No comments yet."
                : "No comments or change requests yet."
          }
        />
      ) : (
        <ol className="divide-y divide-separator">
          {items.map((item) => (
            <DiscussionItem
              key={item._id}
              item={item}
              workflow={workflow}
              canAddress={isActive && item.canAddress}
              canReply={isActive && Boolean(data?.canComment)}
              onAddress={(target) => {
                setAddressTarget(target);
                setAddressOpen(true);
              }}
            />
          ))}
        </ol>
      )}

      {isActive && data?.canComment ? (
        <CommentComposer workflow={workflow} />
      ) : null}

      {isActive && addressTarget ? (
        <AddressRequestDialog
          workflowId={workflow._id}
          item={addressTarget}
          open={addressOpen}
          onOpenChange={setAddressOpen}
        />
      ) : null}
    </section>
  );
}

function EmptyDiscussion({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 px-5 py-6 text-body-s text-muted-foreground">
      <Icon icon={BubbleChatIcon} size={15} className="text-icon" />
      {text}
    </div>
  );
}
