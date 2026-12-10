"use client";

import { PlatformAdminGuard } from "@/components/common/PlatformAdminGuard";
import {
  PlatformAdminNavTabs,
  PlatformAdminPageHeader,
  PlatformLogsButton,
} from "@/features/platform-admin/PlatformAdminPrimitives";
import { PlatformWorkspacesTable } from "@/features/platform-admin/PlatformWorkspacesTable";
import { ProvisionInviteDialog } from "@/features/platform-admin/ProvisionInviteDialog";

export default function PlatformAdminWorkspacesPage() {
  return (
    <PlatformAdminGuard>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <PlatformAdminPageHeader
          title="Workspaces"
          description="Browse customer organizations, inspect billing status, and manage workspace access."
          actions={
            <>
              <PlatformLogsButton />
              <ProvisionInviteDialog />
            </>
          }
        >
          <PlatformAdminNavTabs />
        </PlatformAdminPageHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <PlatformWorkspacesTable />
        </div>
      </div>
    </PlatformAdminGuard>
  );
}
