import { useQuery } from "@tanstack/react-query";
import { isManagerProfile } from "@/utils/isAdmin";
import { useAuth } from "react-oidc-context";
import { getResponseError } from "@/lib/api-error";
import type { BillingChargebeeDetail } from "@/types/billing";

export function useGetBillingChargebee(options?: { enabled?: boolean }) {
  const auth = useAuth();
  const profile = auth.user?.profile;
  const enabled = options?.enabled ?? true;

  return useQuery({
    queryKey: ["billing", "chargebee", profile?.workspaceId, profile?.sub],
    queryFn: async ({ signal }) => {
      const token = auth.user?.access_token;
      if (!token) throw new Error("Not authenticated");

      const response = await fetch("/api/billing/chargebee", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        signal,
      });

      if (!response.ok) {
        throw await getResponseError(response, "Failed to load billing information");
      }

      const json = await response.json();
      return json.data as BillingChargebeeDetail;
    },
    enabled: auth.isAuthenticated && isManagerProfile(profile) && enabled,
  });
}
