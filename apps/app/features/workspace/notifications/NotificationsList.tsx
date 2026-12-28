"use client";

import {
  ErrorState,
  TABLE_BODY_STATE_MIN_HEIGHT,
} from "@/components/common/ErrorState";
import { EmptyState } from "@/components/common/EmptyState";
import { formatDistanceToNowStrict } from "date-fns";
import { ArrowRight01Icon, BellIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { cn } from "@uprevit/ui/lib/utils";
import { GuardedLink } from "@/components/common/GuardedLink";
import { NotificationTypeIcon } from "@/components/common/NotificationTypeIcon";
import {
  useMarkNotificationsRead,
  useNotificationsInfinite,
} from "@/hooks/notifications/useNotifications";
import { formatToLocalDateTime } from "@/utils/formatDateAndTimeLocal";
import type { AppNotification } from "@/types/notification";

function NotificationsListItem({
  notification,
  onOpen,
}: {
  notification: AppNotification;
  onOpen: (notification: AppNotification) => void;
}) {
  const isUnread = !notification.readAt;
  const className =
    "group flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-start outline-none transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
  const content = (
    <>
      <NotificationTypeIcon type={notification.type} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            "text-body-s leading-[18px] break-words",
            isUnread ? "font-medium text-foreground" : "text-fg-secondary",
          )}
        >
          {notification.title}
        </span>
        {notification.body ? (
          <span className="text-label leading-4 break-words text-muted-foreground">
            {notification.body}
          </span>
        ) : null}
        <time
          dateTime={notification.createdAt}
          title={formatToLocalDateTime(notification.createdAt)}
          className="text-label leading-4 text-muted-foreground"
        >
          {formatDistanceToNowStrict(new Date(notification.createdAt), {
            addSuffix: true,
          })}
        </time>
      </span>
      <span className="flex h-7 shrink-0 items-center gap-2">
        {isUnread ? (
          <span className="size-1.5 rounded-full bg-primary">
            <span className="sr-only">Unread</span>
          </span>
        ) : null}
        {notification.link ? (
          <Icon
            icon={ArrowRight01Icon}
            size={14}
            strokeWidth={1.8}
            className="text-icon transition-colors duration-150 ease-out group-hover:text-foreground"
          />
        ) : null}
      </span>
    </>
  );

  return notification.link ? (
    <GuardedLink
      href={notification.link}
      className={className}
      onNavigateAccepted={() => onOpen(notification)}
    >
      {content}
    </GuardedLink>
  ) : (
    <button
      type="button"
      className={className}
      onClick={() => onOpen(notification)}
    >
      {content}
    </button>
  );
}

export function NotificationsList({ unread }: { unread: boolean }) {
  const {
    data,
    isPending,
    isError,
    isFetchNextPageError,
    isRefetchError,
    hasNextPage,
    fetchNextPage,
    refetch,
    isFetching,
    isFetchingNextPage,
  } = useNotificationsInfinite({ unread });
  const { mutate: markRead } = useMarkNotificationsRead();

  const notifications = data?.pages.flatMap((page) => page.result.notifications) ?? [];

  const handleOpen = (notification: AppNotification) => {
    if (!notification.readAt) markRead({ ids: [notification._id] });
  };

  const retryButton = (onRetry: () => void) => (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isFetching}
      onClick={onRetry}
    >
      {isFetching ? <Spinner /> : null}
      Retry
    </Button>
  );

  if (isPending) {
    return (
      <div className="divide-y divide-separator">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex items-start gap-3 px-4 py-3">
            <Skeleton className="size-7 shrink-0 rounded-md" />
            <div className="flex flex-1 flex-col gap-1.5 pt-0.5">
              <Skeleton className="h-3.5 w-3/5" />
              <Skeleton className="h-3 w-2/5" />
              <Skeleton className="h-2.5 w-16" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if ((isError && !data) || (notifications.length === 0 && isRefetchError)) {
    return (
      <ErrorState
        variant="panel"
        embedded
        icon={BellIcon}
        title="Failed to load notifications"
        onRetry={() => refetch()}
        className={TABLE_BODY_STATE_MIN_HEIGHT}
      />
    );
  }

  if (notifications.length === 0) {
    return (
      <EmptyState
        embedded
        icon={BellIcon}
        title={unread ? "No unread notifications" : "No notifications yet"}
        description={
          unread
            ? "You're all caught up"
            : "Product team changes and reviews will show up here"
        }
        className={TABLE_BODY_STATE_MIN_HEIGHT}
      />
    );
  }

  return (
    <>
      <div className="divide-y divide-separator">
        {notifications.map((notification) => (
          <NotificationsListItem
            key={notification._id}
            notification={notification}
            onOpen={handleOpen}
          />
        ))}
      </div>
      {isFetchNextPageError || isRefetchError ? (
        <div className="flex items-center justify-center gap-2 border-t border-separator px-4 py-3 text-label text-muted-foreground">
          <span>
            {isFetchNextPageError
              ? "Couldn't load more notifications."
              : "Couldn't refresh notifications."}
          </span>
          {retryButton(() =>
            isFetchNextPageError ? fetchNextPage() : refetch(),
          )}
        </div>
      ) : hasNextPage ? (
        <div className="flex justify-center border-t border-separator px-4 py-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isFetchingNextPage}
            onClick={() => fetchNextPage()}
          >
            {isFetchingNextPage ? <Spinner /> : null}
            Load more
          </Button>
        </div>
      ) : null}
    </>
  );
}
