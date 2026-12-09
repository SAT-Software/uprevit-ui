"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import BillingInvoiceDetail from "@/features/workspace/settings/BillingInvoiceDetail";
import { isManagerProfile } from "@/utils/isAdmin";

export default function BillingInvoicePage() {
  const params = useParams<{ invoiceId: string }>();
  const invoiceId = params?.invoiceId ?? "";
  const auth = useAuth();
  const router = useRouter();
  const isManager = isManagerProfile(auth.user?.profile);
  const workspaceId = auth.user?.profile?.workspaceId as string | undefined;
  const ready = !auth.isLoading && auth.isAuthenticated && isManager;

  useEffect(() => {
    if (auth.isLoading || !auth.isAuthenticated || isManager) return;
    toast.error("Only Managers can view invoices.");
    router.replace("/settings?tab=profile");
  }, [auth.isAuthenticated, auth.isLoading, isManager, router]);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      {!ready ? (
        <Skeleton className="h-[104px] w-full rounded-none" />
      ) : workspaceId ? (
        <BillingInvoiceDetail workspaceId={workspaceId} invoiceId={invoiceId} />
      ) : (
        <p className="p-5 text-body-s text-muted-foreground">
          Workspace not found. Sign out and sign in again.
        </p>
      )}
    </div>
  );
}
