"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import {
  ArrowRight02Icon,
  BellIcon,
  CheckmarkCircle02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import { GuardedLink } from "@/components/common/GuardedLink";
import { NotificationTypeIcon } from "@/components/common/NotificationTypeIcon";
import {
  NOTIFICATIONS_PREVIEW_LIMIT,
  useMarkNotificationsRead,
  useNotifications,
} from "@/hooks/notifications/useNotifications";
import type { AppNotification } from "@/types/notification";

export function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const { data, isPending, isError, refetch } = useNotifications();
  const { mutate: markRead, isPending: isMarking } = useMarkNotificationsRead();

  const notifications = data?.result.notifications ?? [];
  const unreadCount = data?.result.unreadCount ?? 0;

  const markOpened = (notification: AppNotification) => {
    if (!notification.readAt) markRead({ ids: [notification._id] });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          className="relative size-8 rounded-lg border-stroke-primary bg-card text-fg-secondary shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-[color,background-color,transform] duration-150 ease-out hover:bg-surface-hover hover:text-foreground active:scale-[0.96] dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3"
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
        >
          <Icon icon={BellIcon} size={16} strokeWidth={1.9} />
          {unreadCount > 0 ? (
            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-card dark:ring-surface-2" />
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="flex max-h-(--radix-popover-content-available-height) w-[min(22.5rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-xl p-0"
        align="end"
        sideOffset={8}
        collisionPadding={8}
      >
        <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-separator px-4">
          <div className="flex items-center gap-2">
            <p className="text-body-m leading-4 font-semibold text-foreground">
              Notifications
            </p>
            {unreadCount > 0 ? (
              <span className="flex h-[18px] items-center rounded-tile border border-stroke-primary bg-muted px-1.5 text-caption leading-3 font-medium tabular-nums text-muted-foreground dark:border-edge-2 dark:bg-surface-3">
                {unreadCount} new
              </span>
            ) : null}
          </div>
          <button
            type="button"
            disabled={unreadCount === 0 || isMarking}
            onClick={() => markRead({ all: true })}
            className="cursor-pointer rounded-sm text-label font-medium text-muted-foreground outline-none transition-colors duration-150 ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
          >
            Mark all read
          </button>
        </div>

        <div className="min-h-0 max-h-[380px] overflow-y-auto divide-y divide-separator">
          {isPending ? (
            Array.from({ length: NOTIFICATIONS_PREVIEW_LIMIT }, (_, index) => (
              <div key={index} className="flex items-start gap-3 px-4 py-3">
                <Skeleton className="size-7 shrink-0 rounded-md" />
                <div className="flex flex-1 flex-col gap-1.5 pt-0.5">
                  <Skeleton className="h-3.5 w-4/5" />
                  <Skeleton className="h-2.5 w-2/5" />
                </div>
              </div>
            ))
          ) : isError && !data ? (
            <ErrorState
              variant="panel"
              embedded
              icon={BellIcon}
              title="Couldn't load notifications"
              onRetry={() => refetch()}
              className="min-h-[188px] bg-transparent"
            />
          ) : notifications.length === 0 ? (
            <div className="flex min-h-[188px] flex-col items-center justify-center px-6 py-8 text-center">
              <span className="flex size-9 items-center justify-center rounded-lg border border-stroke-primary bg-muted text-icon dark:border-edge-2 dark:bg-surface-2">
                <Icon icon={CheckmarkCircle02Icon} size={18} strokeWidth={1.8} />
              </span>
              <p className="mt-3 text-body-s leading-4 font-medium text-foreground">
                You&apos;re all caught up
              </p>
              <p className="mt-1 text-label leading-4 text-muted-foreground">
                New reviews and mentions show up here.
              </p>
            </div>
          ) : (
            notifications.map((notification) => {
              const isUnread = !notification.readAt;
              const timeAgo = formatDistanceToNowStrict(
                new Date(notification.createdAt),
                { addSuffix: true },
              );
              return (
                <GuardedLink
                  key={notification._id}
                  href="/notifications"
                  title={[notification.title, notification.body]
                    .filter(Boolean)
                    .join("\n")}
                  onClick={() => setOpen(false)}
                  onNavigateAccepted={() => markOpened(notification)}
                  className="flex items-start gap-3 px-4 py-3 transition-colors duration-150 ease-out hover:bg-surface-hover"
                >
                  <NotificationTypeIcon type={notification.type} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span
                      className={cn(
                        "line-clamp-2 text-body-s leading-[18px]",
                        isUnread
                          ? "font-medium text-foreground"
                          : "font-normal text-muted-foreground",
                      )}
                    >
                      {notification.title}
                    </span>
                    <span className="truncate text-label leading-4 text-muted-foreground">
                      {notification.body
                        ? `${timeAgo} · ${notification.body}`
                        : timeAgo}
                    </span>
                  </span>
                  {isUnread ? (
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  ) : null}
                </GuardedLink>
              );
            })
          )}
        </div>

        <div className="shrink-0 border-t border-separator">
          <GuardedLink
            href="/notifications"
            onClick={() => setOpen(false)}
            className="group flex h-10 w-full items-center justify-center gap-1 text-body-s font-medium text-foreground outline-none transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            View all notifications
            <Icon
              icon={ArrowRight02Icon}
              size={13}
              strokeWidth={2}
              className="transition-transform duration-150 ease-out group-hover:translate-x-0.5"
            />
          </GuardedLink>
        </div>
      </PopoverContent>
    </Popover>
  );
}
