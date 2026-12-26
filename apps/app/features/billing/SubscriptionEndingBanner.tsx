"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarRemove01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { useGetWorkspaceCancellation } from "@/hooks/billing/useWorkspaceCancellation";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { formatToLocalDateTime } from "@/utils/formatDateAndTimeLocal";

export function SubscriptionEndingBanner() {
  const { canManageBilling, isManager } = useWorkspaceAccess();
  const onStaffPage = usePathname().startsWith("/platform-admin");
  const { data } = useGetWorkspaceCancellation({ enabled: canManageBilling && !onStaffPage });
  if (!data?.cancellation || onStaffPage) return null;

  return (
    <div
      role="status"
      className="mx-4 mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-warning/30 bg-warning-soft px-4 py-2.5 text-body-s text-foreground"
    >
      <Icon icon={CalendarRemove01Icon} size={14} strokeWidth={1.8} className="shrink-0 text-warning-foreground" />
      <span className="flex-1">
        {data.cancellation.requestedBy ? "The subscription" : "Workspace access"} ends on {formatToLocalDateTime(data.cancellation.endsAt)}. After that, nobody can open this workspace.
      </span>
      <Link
        href={`/settings?tab=${isManager ? "billing" : "usage"}`}
        className="font-medium underline underline-offset-2"
      >
        {data.canManage && data.cancellation.requestedBy === "workspace_admin"
          ? "Keep subscription"
          : "View details"}
      </Link>
    </div>
  );
}
