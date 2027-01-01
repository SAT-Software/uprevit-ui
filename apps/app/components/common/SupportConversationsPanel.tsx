"use client";

import { useState } from "react";
import { format, formatDistanceToNowStrict, isToday } from "date-fns";
import type { Ticket, TicketStatus } from "posthog-js";
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  Bug01Icon,
  Cancel01Icon,
  CommandIcon,
  Idea01Icon,
  Message01Icon,
  MessageMultiple01Icon,
  MessageQuestionIcon,
  RefreshIcon,
  SentIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Avatar, AvatarFallback, AvatarImage } from "@uprevit/ui/components/ui/avatar";
import { Button } from "@uprevit/ui/components/ui/button";
import { Kbd, KbdGroup } from "@uprevit/ui/components/ui/kbd";
import { DialogClose, DialogDescription, DialogTitle } from "@uprevit/ui/components/ui/dialog";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { cn } from "@uprevit/ui/lib/utils";
import { NEUTRAL_BADGE_SURFACE } from "@/components/common/ProductStatusBadge";
import {
  useSupportTicketFirstMessage,
  useSupportTicketMessages,
  useSupportTickets,
  useReplySupportMessage,
} from "@/hooks/support/useSupportConversations";
import { getInitials } from "@/features/workspace/settings/SettingsPrimitives";
import { useSupportPrincipal } from "@/hooks/support/useSupportPrincipal";
import { useGetUser } from "@/hooks/user/useGetUser";
import type { SupportConfig } from "@/types/support";
import { usesMacKeys } from "@/utils/usesMacKeys";

const STATUS_CHIPS: Record<TicketStatus, { label: string; dot: string }> = {
  new: { label: "New", dot: "bg-info" },
  open: { label: "Open", dot: "bg-success" },
  pending: { label: "Waiting on you", dot: "bg-warning" },
  on_hold: { label: "On hold", dot: "bg-faint-foreground" },
  resolved: { label: "Resolved", dot: "bg-faint-foreground" },
};

const HEADER_LINE_PATTERN = /^(?:\[(CS\d{8,})\] )?\[(Bug|Feature request|Other)\](?: (.*))?$/;

type TicketCategory = { label: string; icon: typeof Bug01Icon };

const CATEGORIES: Record<string, TicketCategory> = {
  Bug: { label: "Bug", icon: Bug01Icon },
  "Feature request": { label: "Feature", icon: Idea01Icon },
  Other: { label: "Other", icon: MessageQuestionIcon },
};
const GENERAL_CATEGORY: TicketCategory = { label: "General", icon: Message01Icon };
const CHIP_CLASS = cn(
  "inline-flex h-[22px] shrink-0 items-center gap-[5px] rounded-sm px-2 text-caption leading-[14px] font-medium whitespace-nowrap",
  NEUTRAL_BADGE_SURFACE,
);

const timeAgo = (value?: string) =>
  value ? formatDistanceToNowStrict(new Date(value), { addSuffix: true }) : "";

function parseSupportMessage(content = "") {
  const [firstLine = "", ...rest] = content.split("\n");
  const match = firstLine.match(HEADER_LINE_PATTERN);
  if (!match) return { category: null, title: null, body: content.trim() };
  return {
    ticketNumber: match[1],
    category: match[2] ?? null,
    title: match[3]?.trim() || null,
    body: rest.join("\n").trim(),
  };
}

function getTicketSummary(firstMessage: string) {
  const header = parseSupportMessage(firstMessage);
  const category = (header.category && CATEGORIES[header.category]) || GENERAL_CATEGORY;
  const title = header.title || header.body.split("\n")[0]?.trim() || "Support conversation";
  return { category, title, body: header.body, ticketNumber: header.ticketNumber };
}


function SupportCategoryChip({ category }: { category: TicketCategory }) {
  return (
    <span className={CHIP_CLASS}>
      <Icon icon={category.icon} size={12} strokeWidth={1.8} className="text-icon" />
      {category.label}
    </span>
  );
}

export function SupportStatusChip({ status }: { status: TicketStatus }) {
  const chip = STATUS_CHIPS[status] ?? STATUS_CHIPS.open;
  return (
    <span className={CHIP_CLASS}>
      <span aria-hidden className={cn("size-[5.5px] shrink-0 rounded-full", chip.dot)} />
      {chip.label}
    </span>
  );
}

function PanelMessage({
  title,
  description,
  onRetry,
}: {
  title: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <div className="flex size-10 items-center justify-center rounded-lg border border-stroke-primary bg-muted text-icon dark:border-edge-2 dark:bg-surface-3">
        <Icon icon={onRetry ? AlertCircleIcon : MessageMultiple01Icon} size={18} strokeWidth={1.8} />
      </div>
      <p className="text-body-s font-medium text-foreground">{title}</p>
      {description ? (
        <p className="max-w-sm text-label leading-[18px] text-muted-foreground">{description}</p>
      ) : null}
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          <Icon icon={RefreshIcon} size={14} strokeWidth={2} />
          Try again
        </Button>
      ) : null}
    </div>
  );
}

function MessageAvatar({ name, src, team }: { name: string; src?: string; team?: boolean }) {
  return (
    <Avatar
      className={cn(
        "size-7 shrink-0 border-[1.5px]",
        team ? "border-foreground bg-foreground" : "border-foreground",
      )}
    >
      {src ? <AvatarImage src={src} alt={name} /> : null}
      <AvatarFallback
        className={cn(
          "font-sans text-[10.5px] font-semibold",
          team ? "bg-foreground text-background" : "bg-muted text-foreground dark:bg-surface-3",
        )}
      >
        {team ? "UP" : getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

export function SupportTicketThread({
  config,
  ticket,
  onBack,
}: {
  config: SupportConfig | undefined;
  ticket: Ticket;
  onBack: () => void;
}) {
  const { data: messages, isLoading, error: queryError, refetch } =
    useSupportTicketMessages(config, ticket.id);
  const error = messages ? null : queryError;
  const [reply, setReply] = useState("");
  const sendReply = useReplySupportMessage(config, ticket.id);
  const { isCurrent } = useSupportPrincipal();
  const { data: userData } = useGetUser();
  const busy = isLoading || sendReply.isPending || !config?.identityHash;
  const resolved = ticket.status === "resolved";
  const macKeys = usesMacKeys();
  const customerName = userData?.user?.name || "You";
  const summary = messages?.[0] ? getTicketSummary(messages[0].content) : null;
  const startedAt = new Date(ticket.created_at);

  const submitReply = () => {
    if (busy || error || !reply.trim()) return;
    sendReply.mutate(reply, {
      onSuccess: () => {
        if (isCurrent()) setReply("");
      },
    });
  };

  let previousDay = "";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-start gap-2.5 border-b border-separator px-5 py-3.5">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Back to conversations"
          onClick={onBack}
          disabled={sendReply.isPending}
          className="size-7 shrink-0 rounded-[7px] border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover"
        >
          <Icon icon={ArrowLeft01Icon} size={14} strokeWidth={1.8} />
        </Button>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-[3px]">
          <DialogTitle
            title={summary?.title}
            className={cn(
              "line-clamp-2 text-[15px] leading-[21px] font-semibold tracking-[-0.01em] text-foreground",
              !summary && isLoading && "sr-only",
            )}
          >
            {summary?.title ?? "Support conversation"}
          </DialogTitle>
          {!summary && isLoading ? <Skeleton className="h-[21px] w-56 rounded" /> : null}
          <div className="flex flex-wrap items-center gap-2">
            <DialogDescription className="text-label leading-4 text-muted-foreground tabular-nums">
              {summary && <span className="select-text break-all">{summary.ticketNumber ?? ticket.id} · </span>}
              Started {isToday(startedAt) ? "today" : format(startedAt, "MMM d, yyyy")}
            </DialogDescription>
            {summary ? <SupportCategoryChip category={summary.category} /> : null}
            <SupportStatusChip status={ticket.status} />
          </div>
        </div>
        <DialogClose asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Close dialog"
            className="size-7 shrink-0 rounded-md text-icon hover:bg-surface-hover hover:text-foreground"
          >
            <Icon icon={Cancel01Icon} size={15} strokeWidth={2} />
          </Button>
        </DialogClose>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto bg-background">
        {isLoading || !config?.identityHash ? (
          <div className="flex flex-col gap-4 px-5 py-[18px]">
            <Skeleton className="ml-auto h-16 w-2/3 rounded-[14px]" />
            <Skeleton className="h-14 w-3/5 rounded-[14px]" />
          </div>
        ) : error ? (
          <PanelMessage title="Could not load messages" description={error.message} onRetry={() => refetch()} />
        ) : (
          <ol className="flex flex-col gap-4 px-5 py-[18px]">
            {messages?.map((message, index) => {
              const fromCustomer = message.author_type === "customer";
              const date = new Date(message.created_at);
              const day = format(date, "MMM d, yyyy");
              const showDay = day !== previousDay;
              previousDay = day;
              const name = fromCustomer ? customerName : message.author_name || "Uprevit support";
              const content = index === 0 ? parseSupportMessage(message.content).body || message.content : message.content;

              return (
                <li key={message.id} className="flex flex-col gap-4">
                  {showDay ? (
                    <div className="flex items-center gap-3">
                      <span aria-hidden className="h-px flex-1 bg-separator" />
                      <span className="rounded-full bg-muted px-2.5 text-caption leading-[22px] font-medium text-muted-foreground dark:bg-surface-3">
                        {isToday(date) ? `Today · ${day}` : day}
                      </span>
                      <span aria-hidden className="h-px flex-1 bg-separator" />
                    </div>
                  ) : null}
                  <div className={cn("flex items-end gap-2.5", fromCustomer && "flex-row-reverse")}>
                    <MessageAvatar
                      name={name}
                      src={fromCustomer ? userData?.user?.profileAvatar : undefined}
                      team={!fromCustomer}
                    />
                    <div className={cn("flex max-w-[78%] min-w-0 flex-col gap-1", fromCustomer ? "items-end" : "items-start")}>
                      <div className="flex items-center gap-1.5 px-0.5">
                        <span className="text-label leading-[14px] font-medium text-foreground">{name}</span>
                        <span className="text-caption leading-[14px] text-muted-foreground tabular-nums">
                          {format(date, "h:mm a")}
                        </span>
                      </div>
                      <div
                        className={cn(
                          "rounded-t-[14px] px-[13px] py-2.5 text-body-s leading-[19px] break-words whitespace-pre-wrap",
                          fromCustomer
                            ? "rounded-br-tile rounded-bl-[14px] bg-foreground text-background"
                            : "rounded-br-[14px] rounded-bl-tile border border-separator bg-muted text-foreground dark:bg-surface-3",
                        )}
                      >
                        {content}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div className="shrink-0 border-t border-separator bg-subtle px-5 py-3.5 dark:bg-surface-2">
        {resolved ? (
          <p className="text-label leading-4 text-muted-foreground">
            This conversation is resolved. Send a new message if you need more help.
          </p>
        ) : (
          <form
            className="flex flex-col gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20"
            onSubmit={(event) => {
              event.preventDefault();
              submitReply();
            }}
          >
            <textarea
              aria-label="Reply to this conversation"
              placeholder="Write a reply to Uprevit support…"
              value={reply}
              maxLength={5000}
              rows={2}
              onChange={(event) => setReply(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                  event.preventDefault();
                  submitReply();
                }
              }}
              disabled={busy || Boolean(error)}
              className="max-h-40 min-h-9 w-full resize-none bg-transparent text-body-s leading-[18px] text-foreground outline-none placeholder:text-faint-foreground disabled:opacity-60"
            />
            {sendReply.error ? (
              <p role="alert" className="text-label text-destructive">{sendReply.error.message}</p>
            ) : null}
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-label leading-[14px] text-muted-foreground">
                Press
                <KbdGroup>
                  <Kbd>
                    {macKeys ? (
                      <>
                        <Icon icon={CommandIcon} className="size-2.5" />
                        <span className="sr-only">Command</span>
                      </>
                    ) : (
                      "Ctrl"
                    )}
                  </Kbd>
                  <Kbd>{macKeys ? "↵" : "Enter"}</Kbd>
                </KbdGroup>
                to send
              </span>
              <Button
                type="submit"
                size="sm"
                disabled={busy || Boolean(error) || !reply.trim()}
                className="h-[30px] gap-1.5 rounded-[7px] px-3 text-body-s"
              >
                {sendReply.isPending ? <Spinner /> : <Icon icon={SentIcon} size={13} strokeWidth={1.8} />}
                {sendReply.isPending ? "Sending…" : "Send reply"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function SupportTicketCard({
  config,
  ticket,
  onSelect,
}: {
  config: SupportConfig;
  ticket: Ticket;
  onSelect: (ticket: Ticket) => void;
}) {
  const lastIsHeader = ticket.message_count === 1 && HEADER_LINE_PATTERN.test(ticket.last_message?.split("\n")[0] ?? "");
  const firstMessage = useSupportTicketFirstMessage(config, ticket.id, !lastIsHeader);
  const summary =
    lastIsHeader || firstMessage.data !== undefined || firstMessage.isError
      ? getTicketSummary(lastIsHeader ? (ticket.last_message ?? "") : (firstMessage.data ?? ""))
      : null;
  const preview = lastIsHeader ? summary?.body : parseSupportMessage(ticket.last_message).body;
  const unreadCount = ticket.unread_count ?? 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(ticket)}
      className={cn(
        "flex w-full cursor-pointer flex-col gap-1 rounded-xl border px-4 py-3 text-left transition-colors duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring",
        unreadCount
          ? "border-stroke-strong bg-subtle dark:border-edge-3 dark:bg-surface-2"
          : "border-stroke-primary bg-card hover:bg-subtle dark:border-edge-2 dark:hover:bg-surface-2",
      )}
    >
      <div className="flex min-h-[18px] w-full items-center gap-3">
        {unreadCount ? (
          <>
            <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-foreground" />
            <span className="sr-only">
              {unreadCount} new {unreadCount === 1 ? "reply" : "replies"}:
            </span>
          </>
        ) : null}
        {summary ? (
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-body-m leading-[18px] text-foreground",
              unreadCount ? "font-semibold" : "font-medium",
            )}
          >
            {summary.ticketNumber ? `${summary.ticketNumber} · ` : ""}{summary.title}
          </span>
        ) : (
          <Skeleton className="h-3.5 w-48 rounded" />
        )}
        <span className="ml-auto shrink-0 text-label leading-[14px] text-muted-foreground tabular-nums">
          {timeAgo(ticket.last_message_at ?? ticket.created_at)}
        </span>
      </div>
      <div className="flex w-full items-center gap-3">
        <p className="min-w-0 flex-1 truncate text-body-s leading-[22px] text-muted-foreground">
          {preview || "No messages yet"}
        </p>
        {summary ? <SupportCategoryChip category={summary.category} /> : null}
        <SupportStatusChip status={ticket.status} />
      </div>
    </button>
  );
}

export function SupportConversationsPanel({
  config,
  enabled,
  onSelect,
}: {
  config: SupportConfig | undefined;
  enabled: boolean;
  onSelect: (ticket: Ticket) => void;
}) {
  const {
    data: tickets,
    isLoading,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useSupportTickets(config, enabled);

  if (!config?.identityHash) {
    return (
      <PanelMessage
        title="Conversations are not available yet"
        description="Support settings are loading or unavailable. Please try again in a moment."
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2.5 px-[22px] py-[18px]">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-[68px] w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (error && !tickets) {
    return <PanelMessage title="Could not load conversations" description={error.message} onRetry={() => refetch()} />;
  }

  if (!tickets?.length) {
    return (
      <PanelMessage
        title="No conversations yet"
        description="Messages you send and replies from the Uprevit team will show up here."
      />
    );
  }

  return (
    <ul className="flex flex-col gap-2 px-[22px] py-[18px]">
      {tickets.map((ticket) => (
        <li key={ticket.id}>
          <SupportTicketCard config={config} ticket={ticket} onSelect={onSelect} />
        </li>
      ))}
      {hasNextPage ? (
        <li className="flex flex-col items-center gap-1">
          {isFetchNextPageError ? (
            <p role="alert" className="text-label text-destructive">Could not load older conversations.</p>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isFetchingNextPage}
            onClick={() => fetchNextPage()}
          >
            {isFetchingNextPage ? "Loading…" : isFetchNextPageError ? "Try again" : "Load older conversations"}
          </Button>
        </li>
      ) : null}
    </ul>
  );
}
