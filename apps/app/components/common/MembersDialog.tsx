"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@uprevit/ui/components/ui/avatar";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { useMemo, useState } from "react";
import {
  Cancel01Icon,
  Search02Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";

export type User = {
  _id: string;
  name: string;
  email?: string;
  profileAvatar?: string;
  userType?: string;
  role?: string;
};

export interface MembersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: User[];
  titlePrefix?: string;
}

function getRoleMeta(role?: string) {
  if (!role) return null;
  const normalized = role.toLowerCase();
  if (normalized === "admin") {
    return {
      label: "Admin",
      className:
        "border-primary-200 bg-primary-soft text-primary-text dark:border-primary-800/60",
    };
  }
  if (normalized === "approver") {
    return {
      label: "Approver",
      className: "border-warning/25 bg-warning-soft text-warning-strong",
    };
  }
  const label =
    normalized === "user"
      ? "User"
      : role.charAt(0).toUpperCase() + role.slice(1);
  return {
    label,
    className:
      "border-stroke-primary bg-muted text-fg-secondary dark:border-edge-2 dark:bg-surface-3",
  };
}

function MembersSearchBar({
  value,
  onChange,
  matchCount,
}: {
  value: string;
  onChange: (v: string) => void;
  matchCount?: number;
}) {
  return (
    <InputGroup
      size="md"
      className="h-9 rounded-md border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-edge-3 dark:bg-surface-2"
    >
      <InputGroupAddon>
        <Icon icon={Search02Icon} size={14} strokeWidth={2} className="text-icon" />
      </InputGroupAddon>
      <InputGroupInput
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by name or email..."
        className="text-body-s placeholder:text-faint-foreground"
      />
      {value ? (
        <InputGroupAddon align="inline-end" className="gap-1.5">
          {typeof matchCount === "number" ? (
            <span className="text-caption font-normal text-faint-foreground tabular-nums">
              {matchCount} {matchCount === 1 ? "match" : "matches"}
            </span>
          ) : null}
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onChange("")}
            className="flex size-5 cursor-pointer items-center justify-center rounded-sm text-icon transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <Icon icon={Cancel01Icon} size={12} strokeWidth={2} />
          </button>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}

function MemberRow({ member }: { member: User }) {
  const initials = useMemo(() => {
    return member?.name
      ?.split(" ")
      ?.map((p) => p[0])
      ?.join("")
      ?.toUpperCase()
      ?.slice(0, 2);
  }, [member.name]);

  const roleMeta = getRoleMeta(member.role ?? member.userType);

  return (
    <div className="flex items-center gap-3 px-5 py-3 transition-colors duration-150 ease-out hover:bg-surface-hover">
      <Avatar className="size-9 shrink-0 border border-stroke-primary dark:border-edge-2">
        {member.profileAvatar ? (
          <AvatarImage src={member.profileAvatar} alt={member.name} />
        ) : null}
        <AvatarFallback className="bg-muted text-label font-medium text-fg-secondary dark:bg-surface-3">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-body-s leading-[18px] font-medium text-foreground">
          {member.name}
        </p>
        {member.email ? (
          <p className="truncate text-label leading-4 text-muted-foreground">
            {member.email}
          </p>
        ) : null}
      </div>

      {roleMeta ? (
        <span
          className={cn(
            "inline-flex h-5 shrink-0 items-center rounded-sm border px-2 text-caption leading-4 font-medium",
            roleMeta.className,
          )}
        >
          {roleMeta.label}
        </span>
      ) : null}
    </div>
  );
}

export function MembersDialog({
  open,
  onOpenChange,
  users,
  titlePrefix,
}: MembersDialogProps) {
  const [query, setQuery] = useState("");
  const totalCount = users?.length ?? 0;
  const trimmedQuery = query.trim();

  const filtered = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    if (!q) return users;
    return users.filter((m: User) =>
      [m.name, m.email ?? ""].some((v) => v.toLowerCase().includes(q)),
    );
  }, [users, trimmedQuery]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setQuery("");
    onOpenChange(nextOpen);
  };

  const title = (
    <span className="flex items-center gap-2">
      <span>Members</span>
      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-tile border border-stroke-primary bg-muted px-1.5 text-caption leading-3 font-medium text-muted-foreground tabular-nums dark:border-edge-2 dark:bg-surface-3">
        {totalCount}
      </span>
    </span>
  );

  const subtitle = titlePrefix
    ? `People assigned to ${titlePrefix}.`
    : "People assigned to this workspace item.";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <AppDialogContent
        title={title}
        subtitle={subtitle}
        variant="inform"
        size="md"
        className="max-h-[85vh]"
        bodyClassName="max-h-[380px]"
        secondaryAction={{ label: "Close" }}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        headerExtra={
          totalCount > 0 ? (
            <MembersSearchBar
              value={query}
              onChange={setQuery}
              matchCount={trimmedQuery ? filtered.length : undefined}
            />
          ) : undefined
        }
      >
        {filtered?.length ? (
          <div className="divide-y divide-separator">
            {filtered.map((m: User) => (
              <MemberRow key={m._id} member={m} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 px-6 py-10 text-center">
            <div className="flex size-10 items-center justify-center rounded-lg border border-stroke-primary bg-muted text-icon shadow-2xs dark:border-edge-2 dark:bg-surface-2">
              <Icon
                icon={trimmedQuery ? Search02Icon : UserGroupIcon}
                size={18}
                strokeWidth={1.8}
              />
            </div>
            <div className="space-y-1">
              <p className="text-body-m leading-5 font-medium text-foreground">
                {trimmedQuery ? "No matching members" : "No members yet"}
              </p>
              <p className="max-w-xs text-body-s leading-5 text-muted-foreground">
                {trimmedQuery
                  ? `No members match "${trimmedQuery}".`
                  : titlePrefix
                    ? `No one is assigned to ${titlePrefix} yet.`
                    : "No members are assigned yet."}
              </p>
            </div>
            {trimmedQuery ? (
              <Button
                type="button"
                variant="outline"
                size="default"
                onClick={() => setQuery("")}
                className="mt-1 h-8 rounded-md border-border bg-card px-3 text-label font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover"
              >
                Clear search
              </Button>
            ) : null}
          </div>
        )}
      </AppDialogContent>
    </Dialog>
  );
}

export function MembersInlineTrigger({
  users,
  titlePrefix,
  location,
  max = 2,
}: {
  users: User[];
  titlePrefix?: string;
  location: string;
  max?: number;
}) {
  const [open, setOpen] = useState(false);
  const visible = users?.slice(0, max) ?? [];
  const extra = Math.max((users?.length ?? 0) - max, 0);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={`View ${location.toLowerCase()} members (${users?.length ?? 0})`}
            className="flex cursor-pointer items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setOpen(true);
            }}
          >
            {visible.length > 0 ? (
              <div className="flex items-center -space-x-2">
                {visible.map((m) => (
                  <Avatar
                    key={m._id}
                    className="size-6 ring-2 ring-card"
                  >
                    {m?.profileAvatar ? (
                      <AvatarImage src={m.profileAvatar} alt={m.name} />
                    ) : null}
                    <AvatarFallback className="bg-muted text-[10px] font-semibold text-muted-foreground">
                      {m?.name
                        ?.split(" ")
                        ?.map((p) => p[0]?.toUpperCase())
                        ?.join("")
                        ?.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </div>
            ) : (
              <Avatar className="size-6 ring-2 ring-card">
                <AvatarFallback className="border border-border bg-muted text-[10px] font-medium text-muted-foreground tabular-nums">
                  0
                </AvatarFallback>
              </Avatar>
            )}
            {extra > 0 ? (
              <span className="text-label leading-4 text-icon tabular-nums">
                +{extra}
              </span>
            ) : null}
          </button>
        </TooltipTrigger>
        <TooltipContent>
          Members of this {location.toLowerCase()} · Click to view all
        </TooltipContent>
      </Tooltip>

      <MembersDialog
        open={open}
        onOpenChange={setOpen}
        users={users}
        titlePrefix={titlePrefix}
      />
    </>
  );
}

export default MembersDialog;
