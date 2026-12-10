"use client";

import { DashboardSquare01Icon } from "@hugeicons/core-free-icons";
import { ErrorState } from "@/components/common/ErrorState";
import { PlatformStatGrid } from "@/features/platform-admin/PlatformAdminPrimitives";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { useGetPlatformSummary } from "@/hooks/platform-admin/useGetPlatformSummary";

export function PlatformSummaryCards() {
  const { data, isPending, isError, refetch } = useGetPlatformSummary();

  if (isError && !data) {
    return (
      <ErrorState
        variant="panel"
        icon={DashboardSquare01Icon}
        title="Failed to load platform summary"
        onRetry={() => refetch()}
        className={WORKSPACE_PANEL_CLASS}
      />
    );
  }

  const totalWorkspaces = data?.totalWorkspaces ?? 0;
  const billing = data?.billing;
  const withoutBilling = Math.max(totalWorkspaces - (billing?.accountsLinked ?? 0), 0);
  const pastDue = billing?.pastDueWorkspaces ?? 0;

  return (
    <PlatformStatGrid
      isLoading={isPending}
      stats={[
        {
          label: "Workspaces",
          value: totalWorkspaces,
          hint: "Customer organizations",
        },
        {
          label: "Active users",
          value: data?.activeUsers ?? 0,
          hint: `${data?.invitedUsers ?? 0} pending invites`,
        },
        {
          label: "Workspace admins",
          value: data?.workspaceAdmins ?? 0,
          hint: "Organization admins",
        },
        {
          label: "Billing accounts",
          value: billing?.accountsLinked ?? 0,
          hint: withoutBilling ? `${withoutBilling} pending setup` : "All workspaces set up",
        },
        {
          label: "Limits enabled",
          value: billing?.limitsEnabledWorkspaces ?? 0,
          hint: pastDue ? `${pastDue} past due` : "None past due",
          hintTone: pastDue ? "warning" : undefined,
        },
      ]}
    />
  );
}
