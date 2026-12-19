"use client";

import {
  PlatformBillingChip,
  PlatformStatGrid,
} from "@/features/platform-admin/PlatformAdminPrimitives";
import type { PlatformWorkspaceDetail } from "@/types/platform-admin";

export function WorkspaceStatsRow({ detail }: { detail: PlatformWorkspaceDetail }) {
  const { counts, billing } = detail;
  const activePercent = counts.members
    ? Math.round((counts.activeMembers / counts.members) * 100)
    : 0;

  return (
    <PlatformStatGrid
      stats={[
        {
          label: "Total users",
          value: counts.members,
          hint: `${counts.admins} ${counts.admins === 1 ? "admin" : "admins"}`,
        },
        {
          label: "Active users",
          value: counts.activeMembers,
          hint: `${activePercent}% of all users`,
        },
        {
          label: "Pending invites",
          value: counts.invitedMembers,
          hint: counts.invitedMembers ? "Awaiting acceptance" : "No open invites",
        },
        {
          label: "Billing status",
          value: (
            <div className="flex h-[30px] items-center gap-2">
              <PlatformBillingChip status={billing.status} pastDue={billing.pastDue} />
              {billing.status !== "not_set" ? (
                <span className="font-ui text-label leading-4 font-normal text-muted-foreground capitalize">
                  {billing.billingCadence} · {billing.currency}
                </span>
              ) : null}
            </div>
          ),
          hint:
            billing.status === "not_set"
              ? "No billing account yet"
              : billing.limitsEnabled
                ? "Limit enforcement on"
                : "Limit enforcement off",
        },
      ]}
    />
  );
}
