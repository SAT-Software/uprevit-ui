"use client";

import { Calendar03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { useGetBillingSummary } from "@/hooks/billing/useGetBillingSummary";
import { useGetAllUsersByWorkspace } from "@/hooks/user/useGetAllUsersByWorkspace";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import type { LimitStatusMetric } from "@/types/billing";
import { getBillingStatusLabel, getBillingStatusTone } from "@/utils/billingStatusDisplay";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";
import { MembersTable } from "./MembersTable";
import {
  SettingsCard,
  SettingsCardHeader,
  SettingsChip,
  SettingsDotChip,
  SettingsMeter,
} from "./SettingsPrimitives";
import { BillingCycleProgress } from "./UsageTab";

const ROLES = [
  { label: "Admin", seat: "Full seat" },
  { label: "User", seat: "Full seat" },
  { label: "Approver", seat: "Approver seat" },
  { label: "Manager", seat: "Free" },
];

const CAPABILITIES: { label: string; roles: boolean[] }[] = [
  { label: "Create and edit products", roles: [true, true, false, false] },
  { label: "Start review workflows", roles: [true, true, false, false] },
  { label: "View products and history", roles: [true, true, true, true] },
  { label: "Approve in assigned workflows", roles: [true, true, true, false] },
  { label: "Manage the workspace and members", roles: [true, false, false, false] },
  { label: "View usage", roles: [true, false, false, true] },
  { label: "Billing and invoices", roles: [false, false, false, true] },
];

function CapabilityCell({ value }: { value: boolean }) {
  return value ? (
    <Icon icon={Tick02Icon} size={15} strokeWidth={2} className="mx-auto text-foreground" />
  ) : (
    <span aria-label="Not included" className="mx-auto block h-px w-2.5 bg-faint-foreground/50" />
  );
}

function SeatCell({ label, metric }: { label: string; metric: LimitStatusMetric }) {
  const percent = metric.limit > 0 ? Math.round((metric.used / metric.limit) * 100) : 0;
  const available = Math.max(metric.limit - metric.used, 0);
  const tone = metric.overLimit ? "destructive" : percent >= 80 ? "warning" : "neutral";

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
      <SettingsMeter percent={percent} tone={tone} />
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
  const statusLabel = getBillingStatusLabel(
    summary.account.status,
    summary.account.pastDue,
  );

  return (
    <SettingsCard>
      <SettingsCardHeader
        title={
          <>
            Seat usage
            <SettingsDotChip
              tone={getBillingStatusTone(summary.account.status, summary.account.pastDue)}
            >
              {statusLabel}
            </SettingsDotChip>
            <SettingsChip className="font-normal text-fg-secondary tabular-nums">
              <Icon icon={Calendar03Icon} size={12} strokeWidth={1.8} className="text-icon" />
              {formatToLocalDate(summary.period.start)} → {formatToLocalDate(summary.period.end)}
            </SettingsChip>
          </>
        }
        aside={
          <BillingCycleProgress
            start={summary.period.start}
            end={summary.period.end}
          />
        }
      />
      <div className="flex flex-col md:flex-row">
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
      </div>
    </SettingsCard>
  );
}

const AdminsTab = () => {
  return (
    <div className="flex flex-col gap-5">
      <SeatSummary />
      <MembersTable mode="admins" />

      <SettingsCard>
        <SettingsCardHeader
          title="Role capabilities"
          aside="Seats follow roles · Manager-only members are free"
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] table-fixed text-left">
            <thead className="border-b border-separator bg-muted/60">
              <tr>
                <th className="px-5 py-2.5 text-label font-medium text-muted-foreground">
                  Capability
                </th>
                {ROLES.map((role) => (
                  <th key={role.label} className="w-[132px] px-3 py-2.5 text-center">
                    <span className="block text-body-s leading-4 font-semibold text-foreground">
                      {role.label}
                    </span>
                    <span className="block text-caption leading-4 text-muted-foreground">
                      {role.seat}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CAPABILITIES.map((capability) => (
                <tr
                  key={capability.label}
                  className="h-10 border-b border-separator last:border-b-0"
                >
                  <td className="px-5 text-body-s text-foreground">
                    {capability.label}
                  </td>
                  {capability.roles.map((value, index) => (
                    <td key={ROLES[index].label} className="px-3 text-center">
                      <CapabilityCell value={value} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SettingsCard>
    </div>
  );
};

export default AdminsTab;
