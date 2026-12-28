"use client";

import {
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { NotificationsList } from "@/features/workspace/notifications/NotificationsList";
import {
  useMarkNotificationsRead,
  useNotifications,
} from "@/hooks/notifications/useNotifications";
import { TickDouble02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@uprevit/ui/components/ui/toggle-group";
import { cn } from "@uprevit/ui/lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const NOTIFICATION_VIEWS = ["all", "unread"] as const;

function NotificationsPage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { data } = useNotifications();
  const { mutate: markRead, isPending: isMarking } = useMarkNotificationsRead();
  const unreadCount = data?.result.unreadCount ?? 0;

  const view = searchParams.get("tab") === "unread" ? "unread" : "all";

  const handleViewChange = (nextView: string) => {
    if (!nextView) return;
    router.replace(nextView === "all" ? pathname : `${pathname}?tab=${nextView}`);
  };

  return (
    <div className="flex min-w-0 flex-col">
      <header className="relative flex shrink-0 flex-col gap-4 overflow-hidden border-b border-separator px-5 pt-5 pb-4 md:flex-row md:items-end md:justify-between md:gap-8">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div className="relative flex min-w-0 flex-col gap-1.5">
          <h1 className="font-sans text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
            Notifications
          </h1>
          <p className="text-[15px] leading-[22px] text-muted-foreground">
            Updates on your products and approval workflows.
          </p>
        </div>
        <div className="relative flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="default"
            className={cn(SECONDARY_ACTION_CLASS, "gap-1.5 text-body-m")}
            disabled={unreadCount === 0 || isMarking}
            onClick={() => markRead({ all: true })}
          >
            <Icon
              icon={TickDouble02Icon}
              size={15}
              strokeWidth={1.8}
              className="text-fg-secondary"
            />
            Mark all as read
          </Button>
        </div>
      </header>

      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
          <div className="flex min-h-12 shrink-0 items-center border-b border-separator px-3 py-2">
            <ToggleGroup
              type="single"
              value={view}
              onValueChange={handleViewChange}
              aria-label="Notification view"
              className="h-7 shrink-0 gap-0.5 rounded-sm border border-stroke-primary bg-muted p-0.5 dark:border-edge-2 dark:bg-surface-2"
            >
              {NOTIFICATION_VIEWS.map((value) => (
                <ToggleGroupItem
                  key={value}
                  value={value}
                  className={cn(
                    "h-[22px] min-w-0 gap-1.5 rounded-tile border border-transparent px-2 text-label text-muted-foreground hover:bg-transparent hover:text-foreground",
                    view === value &&
                      "border-stroke-primary bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-card dark:border-edge-3 dark:bg-surface-3 dark:hover:bg-surface-3",
                  )}
                >
                  {value === "all" ? "All" : "Unread"}
                  {value === "unread" && unreadCount > 0 ? (
                    <span className="tabular-nums text-muted-foreground">
                      {unreadCount}
                    </span>
                  ) : null}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <NotificationsList key={view} unread={view === "unread"} />
        </section>
      </div>
    </div>
  );
}

export default NotificationsPage;
