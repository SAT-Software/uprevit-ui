"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { MembersTable } from "./MembersTable";
import { SettingsCard, SettingsCardHeader } from "./SettingsPrimitives";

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
    <Icon icon={Tick02Icon} size={15} strokeWidth={1.8} className="mx-auto text-foreground" />
  ) : (
    <span aria-label="Not included" className="mx-auto block h-px w-2.5 bg-faint-foreground/40" />
  );
}

const AdminsTab = () => {
  return (
    <div className="flex flex-col gap-5">
      <MembersTable mode="admins" />

      <SettingsCard>
        <SettingsCardHeader
          title="Role capabilities"
          aside="Seats follow roles · Manager-only members are free"
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] table-fixed text-left">
            <thead className="border-b border-separator bg-muted/60">
              <tr className="h-12">
                <th className="w-[380px] pl-5 text-label font-medium text-muted-foreground">
                  Capability
                </th>
                {ROLES.map((role) => (
                  <th key={role.label} className="w-[132px] px-3 text-center">
                    <span className="block text-body-s leading-4 font-semibold text-foreground">
                      {role.label}
                    </span>
                    <span className="block text-caption leading-[14px] text-muted-foreground">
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
                  className="h-9 border-b border-separator last:border-b-0"
                >
                  <td className="pl-5 pr-3 text-body-s leading-[18px] text-foreground">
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
