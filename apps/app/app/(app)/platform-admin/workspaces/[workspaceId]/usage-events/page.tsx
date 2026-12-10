"use client";

import { useParams } from "next/navigation";
import { RefreshIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { PlatformAdminGuard } from "@/components/common/PlatformAdminGuard";
import {
  PlatformAdminPageHeader,
  PlatformLogsButton,
} from "@/features/platform-admin/PlatformAdminPrimitives";
import { PlatformUsageEventsTable } from "@/features/platform-admin/PlatformUsageEventsTable";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { useGetPlatformWorkspaceDetail } from "@/hooks/platform-admin/useGetPlatformWorkspaceDetail";
import { useRetryUsageEventSync } from "@/hooks/platform-admin/useRetryUsageEventSync";

export default function PlatformAdminWorkspaceUsageEventsPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { data } = useGetPlatformWorkspaceDetail(workspaceId);
  const { retryAll } = useRetryUsageEventSync(workspaceId);
  const description = "Ledger entries from exports, uploads, seat activations, and adjustments.";

  return (
    <PlatformAdminGuard>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <PlatformAdminPageHeader
          title="Usage events"
          description={data ? `${data.workspace.companyName} · ${description}` : description}
          actions={
            <>
              <PlatformLogsButton workspaceId={workspaceId} />
              <Button
                type="button"
                className={PRIMARY_CTA_CLASS}
                onClick={() => retryAll.mutate()}
                disabled={retryAll.isPending}
              >
                <Icon icon={RefreshIcon} size={14} strokeWidth={1.8} />
                {retryAll.isPending ? "Retrying…" : "Retry failed syncs"}
              </Button>
            </>
          }
        />
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <PlatformUsageEventsTable workspaceId={workspaceId} />
        </div>
      </div>
    </PlatformAdminGuard>
  );
}
