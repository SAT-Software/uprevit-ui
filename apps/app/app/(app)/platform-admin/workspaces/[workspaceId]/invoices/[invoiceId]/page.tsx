"use client";

import { useParams } from "next/navigation";
import { PlatformAdminGuard } from "@/components/common/PlatformAdminGuard";
import BillingInvoiceDetail from "@/features/workspace/settings/BillingInvoiceDetail";

export default function PlatformAdminWorkspaceInvoiceDetailPage() {
  const params = useParams<{ workspaceId: string; invoiceId: string }>();

  return (
    <PlatformAdminGuard>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <BillingInvoiceDetail
          workspaceId={params.workspaceId}
          invoiceId={params.invoiceId ?? ""}
          apiScope="platform-admin"
        />
      </div>
    </PlatformAdminGuard>
  );
}
