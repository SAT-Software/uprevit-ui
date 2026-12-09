"use client";

import { useGetBillingSummary } from "@/hooks/billing/useGetBillingSummary";
import { useGetAllUsersByWorkspace } from "@/hooks/user/useGetAllUsersByWorkspace";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import type { LimitStatusMetric } from "@/types/billing";
import { MembersTable } from "./MembersTable";
import { SettingsCard, SettingsMeter } from "./SettingsPrimitives";

function SeatCell({ label, metric }: { label: string; metric: LimitStatusMetric }) {
  const percent = metric.limit > 0 ? Math.round((metric.used / metric.limit) * 100) : 0;
  const available = Math.max(metric.limit - metric.used, 0);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2 border-separator px-5 py-4 max-md:border-b md:border-r">
      <div className="flex items-center justify-between gap-2 text-label leading-4 text-muted-foreground">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums">
          {metric.overLimit ? `${metric.used - metric.limit} over` : `${available} available`}
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-sans text-[22px] leading-7 font-semibold tracking-[-0.025em] text-foreground tabular-nums">
          {metric.used}
        </span>
        <span className="text-body-s leading-4 text-muted-foreground tabular-nums">
          of {metric.limit} seats used · {percent}%
        </span>
      </div>
      <SettingsMeter
        percent={percent}
        tone={metric.overLimit ? "destructive" : "neutral"}
      />
    </div>
  );
}

function SeatSummary() {
  const { canManageBilling } = useWorkspaceAccess();
  const { data: summary } = useGetBillingSummary({ enabled: canManageBilling });
  const { data: invited } = useGetAllUsersByWorkspace({
    page: 1,
    limit: 1,
    filters: [{ field: "status", operator: "eq", value: "invited" }],
  });

  if (!summary) return null;

  const pendingCount = invited?.result?.pagination?.totalCount ?? 0;

  return (
    <SettingsCard className="flex-col md:flex-row">
      <SeatCell label="Full seats" metric={summary.limitStatus.seats} />
      <SeatCell label="Approver seats" metric={summary.limitStatus.approverSeats} />
      <div className="flex shrink-0 flex-col gap-2 px-5 py-4 md:w-[260px]">
        <span className="text-label leading-4 font-medium text-muted-foreground">
          Pending invitations
        </span>
        <div className="flex items-baseline gap-1.5">
          <span className="font-sans text-[22px] leading-7 font-semibold tracking-[-0.025em] text-foreground tabular-nums">
            {pendingCount}
          </span>
          <span className="text-body-s leading-4 text-muted-foreground">
            awaiting acceptance
          </span>
        </div>
        <span className="text-label leading-4 text-muted-foreground">
          {invited?.result?.users[0]?.name ?? "No open invitations"}
        </span>
      </div>
    </SettingsCard>
  );
}

const UsersTab = () => {
  return (
    <div className="flex flex-col gap-4">
      <SeatSummary />
      <MembersTable mode="members" />
    </div>
  );
};

export default UsersTab;
