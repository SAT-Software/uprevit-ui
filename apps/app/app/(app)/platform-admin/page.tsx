"use client";

import { PlatformAdminGuard } from "@/components/common/PlatformAdminGuard";
import {
  PlatformAdminNavTabs,
  PlatformAdminPageHeader,
  PlatformLogsButton,
} from "@/features/platform-admin/PlatformAdminPrimitives";
import { PlatformOperatorSetupDialog } from "@/features/platform-admin/PlatformOperatorSetupDialog";
import { PlatformSummaryCards } from "@/features/platform-admin/PlatformSummaryCards";
import { PlatformWorkspacesTable } from "@/features/platform-admin/PlatformWorkspacesTable";
import { ProvisionInviteDialog } from "@/features/platform-admin/ProvisionInviteDialog";

export default function PlatformAdminDashboardPage() {
  return (
    <PlatformAdminGuard>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <PlatformAdminPageHeader
          title="Platform admin"
          description="Manage customer workspaces, billing accounts, usage enforcement, and platform activity."
          actions={
            <>
              <PlatformLogsButton />
              <PlatformOperatorSetupDialog />
              <ProvisionInviteDialog />
            </>
          }
        >
          <PlatformAdminNavTabs />
        </PlatformAdminPageHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <div className="flex flex-col gap-5">
            <PlatformSummaryCards />
            <PlatformWorkspacesTable variant="overview" />
          </div>
        </div>
      </div>
    </PlatformAdminGuard>
  );
}
