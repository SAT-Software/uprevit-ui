"use client";

import { useCallback, useMemo } from "react";
import { ArchiveRestoreIcon, Loading03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@uprevit/ui/components/ui/avatar";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import {
  formatShortDate,
  formatShortName,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { useGetAllUsersByWorkspace } from "@/hooks/user/useGetAllUsersByWorkspace";
import { toast } from "sonner";

export function useWorkspaceUserAvatarLookup() {
  const { data } = useGetAllUsersByWorkspace({
    limit: 100,
    includeInactive: true,
  });

  const avatarByKey = useMemo(() => {
    const map = new Map<string, string>();
    const users = data?.result?.users ?? [];
    for (const user of users) {
      if (!user.profileAvatar) continue;
      for (const key of [user.name, user.email, user._id]) {
        const normalized = key?.trim().toLowerCase();
        if (normalized && !map.has(normalized)) {
          map.set(normalized, user.profileAvatar);
        }
      }
    }
    return map;
  }, [data]);

  return useCallback(
    (name?: string | null) => {
      const normalized = name?.trim().toLowerCase();
      if (!normalized) return null;
      return avatarByKey.get(normalized) ?? null;
    },
    [avatarByKey],
  );
}

function getInitials(name?: string | null) {
  if (!name) return "";
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
}

function formatShortTime(isoDate?: string | Date | null) {
  if (!isoDate) return "";
  const date = isoDate instanceof Date ? isoDate : new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function showInsufficientRestorePrivilegesToast() {
  toast.warning("Insufficient privileges", {
    description:
      "Only workspace admins can restore archived items. Contact your admin.",
  });
}

export function ArchivePersonCell({
  name,
  avatar,
}: {
  name?: string | null;
  avatar?: string | null;
}) {
  if (!name?.trim()) {
    return <span className="text-body-s text-faint-foreground">—</span>;
  }

  return (
    <div className="flex min-w-0 items-center gap-2" title={name}>
      <Avatar className="size-6 shrink-0 border border-stroke-primary dark:border-edge-2">
        {avatar ? <AvatarImage src={avatar} alt={name} /> : null}
        <AvatarFallback className="bg-muted text-[10px] font-semibold text-muted-foreground dark:bg-surface-3">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>
      <span className="truncate text-body-s leading-4 font-medium text-foreground">
        {formatShortName(name)}
      </span>
    </div>
  );
}

export function ArchiveDateCell({ date }: { date?: string | Date | null }) {
  if (!date) {
    return <span className="text-body-s text-faint-foreground">—</span>;
  }

  const formattedDate = formatShortDate(date);
  const formattedTime = formatShortTime(date);

  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="truncate text-body-s leading-4 font-medium text-foreground tabular-nums">
        {formattedDate}
      </span>
      {formattedTime ? (
        <span className="truncate text-label leading-4 text-muted-foreground tabular-nums">
          {formattedTime}
        </span>
      ) : null}
    </div>
  );
}

export function ArchiveRestoreButton({
  entityLabel,
  isAdmin,
  isLoading,
  onClick,
}: {
  entityLabel: "department" | "project" | "product";
  isAdmin: boolean;
  isLoading: boolean;
  onClick: () => void;
}) {
  return (
    <div className="flex justify-end">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading}
            onClick={(event) => {
              event.stopPropagation();
              onClick();
            }}
            className="h-7 gap-[5px] rounded-sm border-border bg-card px-2.5 text-[12.5px] leading-4 font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors hover:border-ring hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-2 dark:hover:border-edge-4 dark:hover:bg-surface-3"
          >
            {isLoading ? (
              <Icon
                icon={Loading03Icon}
                size={13}
                strokeWidth={2}
                className="animate-spin text-fg-secondary"
              />
            ) : (
              <Icon
                icon={ArchiveRestoreIcon}
                size={13}
                strokeWidth={1.9}
                className="text-fg-secondary"
              />
            )}
            {isLoading ? "Restoring…" : "Restore"}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isAdmin
            ? `Restore ${entityLabel}`
            : `Restore ${entityLabel} (Admin only)`}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
