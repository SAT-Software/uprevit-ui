"use client";

import {
  ArrowDown01Icon,
  ArrowRight02Icon,
  ArrowUp01Icon,
  Cancel01Icon,
  Clock01Icon,
  Copy01Icon,
  Link01Icon,
  Search02Icon,
  Share08Icon,
  Tick02Icon,
  UnfoldMoreIcon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@uprevit/ui/components/ui/avatar";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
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
import { pluralize } from "@/utils/pluralize";
import type { Column } from "@tanstack/react-table";
import { useState } from "react";

export const WORKSPACE_PANEL_CLASS =
  "overflow-hidden rounded-xl bg-card shadow-[0_0_0_1px_var(--stroke-primary),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--edge-2),0_1px_2px_rgb(0_0_0/0.4)]";

export const PRIMARY_CTA_CLASS =
  "h-9 rounded-md border border-primary-700 px-3.5 text-body-m shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(106_18_220/0.25)] transition-[color,background-color,transform] duration-150 ease-out hover:bg-primary-hover active:scale-[0.97] has-[>svg]:px-3 dark:[&_svg]:text-primary-foreground";

export const SECONDARY_ACTION_CLASS =
  "h-9 rounded-md border-border bg-card px-3 text-body-s font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors duration-150 ease-out hover:bg-surface-hover";

export const HERO_CHIP_CLASS =
  "inline-flex h-7 items-center gap-1.5 rounded-sm border border-border bg-card px-2.5 text-body-s leading-4 text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring";

export const HOVER_CARD_FOOTER_LINK_CLASS =
  "group/link inline-flex w-full cursor-pointer items-center justify-between gap-1 text-label leading-4 font-medium text-fg-secondary transition-colors duration-150 ease-out hover:text-foreground";

function getInitials(name?: string | null) {
  if (!name) return "";
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
}

export function WorkspaceMembersChip({
  users,
  entityType,
  onOpenMembers,
}: {
  users: Array<{
    _id: string;
    name: string;
    email?: string;
    profileAvatar?: string;
  }>;
  entityType: "department" | "project";
  onOpenMembers: () => void;
}) {
  const previewUsers = users.slice(0, 3);
  const remainingCount = Math.max(users.length - previewUsers.length, 0);

  return (
    <HoverCard openDelay={200} closeDelay={100}>
      <HoverCardTrigger asChild>
        <button
          type="button"
          onClick={onOpenMembers}
          className={cn(
            HERO_CHIP_CLASS,
            "cursor-pointer hover:bg-surface-hover",
            users.length > 0 && "pl-1.5",
          )}
        >
          {users.length > 0 ? (
            <span className="flex items-center -space-x-1.5">
              {users.slice(0, 2).map((u) => (
                <Avatar
                  key={u._id}
                  className="size-5 border border-stroke-primary ring-[1.5px] ring-card dark:border-edge-2"
                >
                  {u.profileAvatar ? (
                    <AvatarImage src={u.profileAvatar} alt={u.name} />
                  ) : null}
                  <AvatarFallback className="bg-muted text-[9px] font-semibold text-fg-secondary dark:bg-surface-3">
                    {getInitials(u.name)}
                  </AvatarFallback>
                </Avatar>
              ))}
            </span>
          ) : (
            <Icon
              icon={UserGroupIcon}
              size={13}
              strokeWidth={2}
              className="text-icon"
            />
          )}
          <span className="font-medium text-foreground tabular-nums">
            {pluralize(users.length, "member")}
          </span>
        </button>
      </HoverCardTrigger>
      <HoverCardContent
        align="start"
        sideOffset={8}
        className="w-[260px] overflow-hidden p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b border-separator px-3.5 py-2.5">
          <span className="text-body-s leading-4 font-medium text-foreground">
            Members
          </span>
          <span className="text-caption leading-4 text-muted-foreground tabular-nums">
            {users.length} assigned
          </span>
        </div>
        <div className="px-3.5 py-2.5">
          {previewUsers.length > 0 ? (
            <div className="flex flex-col gap-2">
              {previewUsers.map((member) => (
                <div
                  key={member._id}
                  className="flex min-w-0 items-center gap-2"
                >
                  <Avatar className="size-6 shrink-0 border border-stroke-primary dark:border-edge-2">
                    {member.profileAvatar ? (
                      <AvatarImage
                        src={member.profileAvatar}
                        alt={member.name}
                      />
                    ) : null}
                    <AvatarFallback className="bg-muted text-[10px] font-medium text-fg-secondary dark:bg-surface-3">
                      {getInitials(member.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-label leading-4 font-medium text-foreground">
                      {member.name}
                    </p>
                    {member.email ? (
                      <p className="truncate text-caption leading-3.5 text-muted-foreground">
                        {member.email}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
              {remainingCount > 0 ? (
                <p className="text-caption leading-4 text-muted-foreground tabular-nums">
                  +{remainingCount} more
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-label leading-4 text-muted-foreground">
              No members are assigned to this {entityType} yet.
            </p>
          )}
        </div>
        <div className="border-t border-separator px-3.5 py-2">
          <button
            type="button"
            onClick={onOpenMembers}
            className={HOVER_CARD_FOOTER_LINK_CLASS}
          >
            <span>
              {users.length > 0 ? "View all members" : "Open members"}
            </span>
            <Icon
              icon={ArrowRight02Icon}
              size={12}
              strokeWidth={2}
              className="transition-transform duration-150 ease-out group-hover/link:translate-x-0.5"
            />
          </button>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

export function WorkspaceManagerChip({
  manager,
  entityName,
  entityType,
}: {
  manager: string;
  entityName: string;
  entityType: "department" | "project";
}) {
  const roleTitle =
    entityType === "department" ? "Department manager" : "Project manager";
  const scopeLabel = entityType === "department" ? "Department" : "Project";

  return (
    <HoverCard openDelay={200} closeDelay={100}>
      <HoverCardTrigger asChild>
        <button
          type="button"
          className={cn(
            HERO_CHIP_CLASS,
            "cursor-default hover:bg-surface-hover",
          )}
        >
          <Icon
            icon={UserIcon}
            size={13}
            strokeWidth={2}
            className="text-icon"
          />
          <span className="text-muted-foreground">Manager</span>
          <span className="font-medium text-foreground">{manager}</span>
        </button>
      </HoverCardTrigger>
      <HoverCardContent
        align="start"
        sideOffset={8}
        className="w-[260px] overflow-hidden p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b border-separator px-3.5 py-2.5">
          <span className="text-body-s leading-4 font-medium text-foreground">
            {roleTitle}
          </span>
        </div>
        <div className="flex items-center gap-2.5 px-3.5 py-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-stroke-primary bg-muted text-caption font-semibold text-fg-secondary dark:border-edge-2 dark:bg-surface-3">
            {getInitials(manager)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-body-s leading-4 font-medium text-foreground">
              {manager}
            </p>
            <p className="mt-0.5 truncate text-label leading-4 text-muted-foreground">
              {roleTitle}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-separator px-3.5 py-2 text-label leading-4">
          <span className="shrink-0 text-muted-foreground">{scopeLabel}</span>
          <span className="truncate font-medium text-foreground">
            {entityName}
          </span>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

export function WorkspaceAuditChip({
  entityType,
  createdLog,
  updatedLog,
  isAdmin,
  onOpenLogs,
}: {
  entityType: "department" | "project";
  createdLog?: { actionAt: string | Date; actionBy?: string };
  updatedLog?: { actionAt: string | Date; actionBy?: string };
  isAdmin: boolean;
  onOpenLogs: () => void;
}) {
  const latestAuditLog = updatedLog ?? createdLog;
  if (!latestAuditLog) return null;

  return (
    <HoverCard openDelay={200} closeDelay={100}>
      <HoverCardTrigger asChild>
        <button
          type="button"
          onClick={() => {
            if (isAdmin) onOpenLogs();
          }}
          className={cn(
            HERO_CHIP_CLASS,
            isAdmin
              ? "cursor-pointer hover:bg-surface-hover"
              : "cursor-default hover:bg-surface-hover",
          )}
        >
          <Icon
            icon={Clock01Icon}
            size={13}
            strokeWidth={2}
            className="text-icon"
          />
          <span className="text-muted-foreground">
            {updatedLog ? "Updated" : "Created"}
          </span>
          <span className="font-medium text-foreground tabular-nums">
            {formatMonthDay(latestAuditLog.actionAt)}
          </span>
        </button>
      </HoverCardTrigger>
      <HoverCardContent
        align="start"
        sideOffset={8}
        className="w-[280px] overflow-hidden p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b border-separator px-3.5 py-2.5">
          <span className="text-body-s leading-4 font-medium text-foreground">
            Activity
          </span>
          <span className="text-caption leading-4 text-muted-foreground">
            {entityType === "department" ? "Department" : "Project"}
          </span>
        </div>
        <div className="flex flex-col gap-2.5 px-3.5 py-2.5">
          {createdLog ? (
            <div className="space-y-0.5">
              <p className="text-caption leading-4 text-muted-foreground">
                Created
              </p>
              <div className="flex items-center justify-between gap-3 text-label leading-4">
                <span className="shrink-0 font-medium text-foreground tabular-nums">
                  {formatAuditDateTime(createdLog.actionAt)}
                </span>
                {createdLog.actionBy ? (
                  <span className="truncate text-muted-foreground">
                    {createdLog.actionBy}
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}
          {updatedLog ? (
            <div className="space-y-0.5">
              <p className="text-caption leading-4 text-muted-foreground">
                Last updated
              </p>
              <div className="flex items-center justify-between gap-3 text-label leading-4">
                <span className="shrink-0 font-medium text-foreground tabular-nums">
                  {formatAuditDateTime(updatedLog.actionAt)}
                </span>
                {updatedLog.actionBy ? (
                  <span className="truncate text-muted-foreground">
                    {updatedLog.actionBy}
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
        {isAdmin ? (
          <div className="border-t border-separator px-3.5 py-2">
            <button
              type="button"
              onClick={onOpenLogs}
              className={HOVER_CARD_FOOTER_LINK_CLASS}
            >
              <span>Open activity logs</span>
              <Icon
                icon={ArrowRight02Icon}
                size={12}
                strokeWidth={2}
                className="transition-transform duration-150 ease-out group-hover/link:translate-x-0.5"
              />
            </button>
          </div>
        ) : null}
      </HoverCardContent>
    </HoverCard>
  );
}

export function WorkspaceTableSearchInput({
  value,
  onChange,
  placeholder,
  matchCount,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  matchCount?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-7 w-[220px] shrink-0 items-center gap-1.5 rounded-sm border border-border bg-card px-2 shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20",
        className,
      )}
    >
      <Icon
        icon={Search02Icon}
        size={13}
        strokeWidth={2}
        className="shrink-0 text-icon"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-label leading-4 text-foreground placeholder:text-faint-foreground focus:outline-none"
      />
      {value && typeof matchCount === "number" ? (
        <span className="shrink-0 text-caption text-faint-foreground tabular-nums">
          {matchCount} {matchCount === 1 ? "match" : "matches"}
        </span>
      ) : null}
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-xs text-icon transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          <Icon icon={Cancel01Icon} size={11} strokeWidth={2.25} />
        </button>
      ) : null}
    </div>
  );
}

export function WorkspaceSortableHeader<TData>({
  column,
  title,
  tooltip,
  align = "left",
}: {
  column: Column<TData, unknown>;
  title: string;
  tooltip?: string;
  align?: "left" | "right";
}) {
  const sorted = column.getIsSorted();
  const headerClass = cn(
    "flex h-9 w-full items-center gap-1 text-label leading-4 font-medium text-muted-foreground",
    align === "right" && "justify-end",
  );

  const button = !column.getCanSort() ? (
    <div className={cn(headerClass, "cursor-default")}>
      <span className="truncate">{title}</span>
    </div>
  ) : (
    <button
      type="button"
      onClick={() => column.toggleSorting(sorted === "asc")}
      className={cn(
        headerClass,
        "group cursor-pointer outline-none transition-colors duration-150 ease-out hover:text-foreground focus-visible:text-foreground",
      )}
    >
      <span className="truncate">{title}</span>
      <Icon
        icon={
          sorted === "desc"
            ? ArrowDown01Icon
            : sorted === "asc"
              ? ArrowUp01Icon
              : UnfoldMoreIcon
        }
        size={11}
        strokeWidth={2.25}
        className={cn(
          "shrink-0 transition-colors duration-150 ease-out group-hover:text-foreground",
          sorted ? "text-foreground" : "text-faint-foreground",
        )}
      />
    </button>
  );

  if (!tooltip) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}

export function WorkspaceSharePopover({
  entityName,
  entityType,
  shareUrl,
  icon = "link",
}: {
  entityName: string;
  entityType: "department" | "project";
  shareUrl: string;
  icon?: "link" | "share";
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="default"
          className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}
        >
          <Icon
            icon={icon === "share" ? Share08Icon : Link01Icon}
            size={14}
            strokeWidth={2}
            className="text-icon"
          />
          Share
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[360px] rounded-xl border border-border bg-popover p-4 shadow-lg"
      >
        <div className="space-y-3">
          <div className="space-y-0.5">
            <p className="text-body-s font-medium text-foreground">
              Share {entityName}
            </p>
            <p className="text-label text-muted-foreground">
              Anyone in your workspace can open this {entityType} with the link.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label={`${entityType} share link`}
              className="h-8 min-w-0 flex-1 rounded-md border border-border bg-background px-2.5 text-label text-muted-foreground focus:outline-none"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleCopy}
              className="h-8 shrink-0 gap-1.5 rounded-md border border-primary-700 px-3 text-label font-medium shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(106_18_220/0.25)] hover:bg-primary-hover"
            >
              <Icon
                icon={copied ? Tick02Icon : Copy01Icon}
                size={13}
                strokeWidth={2}
              />
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function formatShortName(name?: string | null) {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) return parts[0] ?? "";
  return `${parts[0]} ${parts[parts.length - 1]?.[0]?.toUpperCase() ?? ""}.`;
}

export function formatShortDate(isoDate?: string | Date | null) {
  if (!isoDate) return "";
  const date = isoDate instanceof Date ? isoDate : new Date(isoDate);
  if (Number.isNaN(date.getTime())) return String(isoDate);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatMonthDay(isoDate?: string | Date | null) {
  if (!isoDate) return "";
  const date = isoDate instanceof Date ? isoDate : new Date(isoDate);
  if (Number.isNaN(date.getTime())) return String(isoDate);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatAuditDateTime(isoDate?: string | Date | null) {
  if (!isoDate) return "";
  const date = isoDate instanceof Date ? isoDate : new Date(isoDate);
  if (Number.isNaN(date.getTime())) return String(isoDate);
  const datePart = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
  const timePart = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
  return `${datePart} · ${timePart}`;
}

export function getAuditEntries(
  auditLogs?: Array<{
    action: string;
    actionAt: string | Date;
    actionBy?: string;
  }>,
) {
  const logs = auditLogs ?? [];
  const createdLog = logs.find((log) => log.action === "create");
  const updatedLog = logs
    .filter((log) => log.action === "update")
    .sort(
      (a, b) =>
        new Date(b.actionAt).getTime() - new Date(a.actionAt).getTime(),
    )[0];

  return { createdLog, updatedLog };
}
