import { useQuery } from "@tanstack/react-query";
import { isManagerProfile } from "@/utils/isAdmin";
import { useAuth } from "react-oidc-context";
import { getResponseError } from "@/lib/api-error";
import type { ChargebeeInvoiceDetail } from "@/types/billing";

export function useGetBillingInvoice(
  workspaceId: string,
  invoiceId: string,
  enabled = true,
) {
  const auth = useAuth();
  const profile = auth.user?.profile;

  return useQuery({
    queryKey: ["billing", "invoice", workspaceId, invoiceId, profile?.sub],
    queryFn: async ({ signal }) => {
      const token = auth.user?.access_token;
      if (!token) throw new Error("Not authenticated");

      const response = await fetch(
        `/api/billing/invoices/${encodeURIComponent(invoiceId)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          signal,
        },
      );

      if (!response.ok) {
        throw await getResponseError(response, "Failed to load invoice");
      }

      const json = await response.json();
      return json.data.invoice as ChargebeeInvoiceDetail;
    },
    enabled: enabled && auth.isAuthenticated && isManagerProfile(profile) && Boolean(workspaceId) && Boolean(invoiceId),
  });
}
