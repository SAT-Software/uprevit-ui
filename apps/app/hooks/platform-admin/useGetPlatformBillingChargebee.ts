import { useQuery } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { fetchPlatformAdmin } from "@/hooks/platform-admin/fetchPlatformAdmin";
import type { BillingChargebeeDetail } from "@/types/billing";
import { normalizeBillingChargebeeDetail } from "@/utils/normalizeBillingChargebeeDetail";

export function useGetPlatformBillingChargebee(
  workspaceId: string,
  options?: { enabled?: boolean; page?: number; limit?: number },
) {
  const auth = useAuth();
  const page = options?.page ?? 1;
  const limit = options?.limit ?? 10;

  return useQuery({
    queryKey: ["platform-admin", "chargebee", workspaceId, page, limit],
    queryFn: async ({ signal }) => {
      const detail = await fetchPlatformAdmin<BillingChargebeeDetail>(
        `/api/platform-admin/workspaces/${workspaceId}/chargebee?page=${page}&limit=${limit}`,
        { auth, signal },
      );
      return normalizeBillingChargebeeDetail(detail, page, limit);
    },
    enabled: (options?.enabled ?? true) && auth.isAuthenticated && Boolean(workspaceId),
  });
}
