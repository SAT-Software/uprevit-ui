import { useQuery } from "@tanstack/react-query";
import { isManagerProfile } from "@/utils/isAdmin";
import { useAuth } from "react-oidc-context";
import { getResponseError } from "@/lib/api-error";
import type { BillingChargebeeDetail } from "@/types/billing";
import { normalizeBillingChargebeeDetail } from "@/utils/normalizeBillingChargebeeDetail";

export function useGetBillingChargebee(options?: {
  enabled?: boolean;
  page?: number;
  limit?: number;
}) {
  const auth = useAuth();
  const profile = auth.user?.profile;
  const enabled = options?.enabled ?? true;
  const page = options?.page ?? 1;
  const limit = options?.limit ?? 10;

  return useQuery({
    queryKey: [
      "billing",
      "chargebee",
      profile?.workspaceId,
      profile?.sub,
      page,
      limit,
    ],
    queryFn: async ({ signal }) => {
      const token = auth.user?.access_token;
      if (!token) throw new Error("Not authenticated");

      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      const response = await fetch(`/api/billing/chargebee?${params.toString()}`, {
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
      return normalizeBillingChargebeeDetail(
        json.data as BillingChargebeeDetail,
        page,
        limit,
      );
    },
    enabled: auth.isAuthenticated && isManagerProfile(profile) && enabled,
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[2] === profile?.workspaceId &&
      previousQuery?.queryKey[3] === profile?.sub
        ? previousData
        : undefined,
  });
}
