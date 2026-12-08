import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AuthContextProps, useAuth } from "react-oidc-context";
import { analyticsSearchParams } from "@/hooks/analytics/useGetAnalytics";
import type {
  AnalyticsFilters,
  AnalyticsProduct,
} from "@/types/analytics";
import type { WorkspaceListPagination } from "@/types/user";
import type { ListFilter, ListOrder } from "@/lib/workspace-list-query";
import { getResponseError } from "@/lib/api-error";

export type AnalyticsProductsQuery = AnalyticsFilters & {
  metric: string;
  value?: string;
  sort?: string;
  order?: ListOrder;
  filters?: ListFilter[];
  page?: number;
  limit?: number;
};

type AnalyticsProductsPage = {
  data: AnalyticsProduct[];
  pagination: WorkspaceListPagination;
};

export async function getAnalyticsProducts({
  auth,
  query: { filters, page, limit, ...rest },
  signal,
}: {
  auth: AuthContextProps;
  query: AnalyticsProductsQuery;
  signal?: AbortSignal;
}): Promise<AnalyticsProductsPage> {
  const params = analyticsSearchParams(rest);
  if (filters?.length) params.set("filters", JSON.stringify(filters));
  if (page) params.set("page", String(page));
  if (limit) params.set("limit", String(limit));
  const response = await fetch(`/api/analytics/products?${params}`, {
    headers: {
      Authorization: `Bearer ${auth?.user?.access_token}`,
      "Content-Type": "application/json",
    },
    signal,
  });
  if (!response.ok) {
    throw await getResponseError(response, "Failed to fetch analytics products");
  }
  const { data, pagination } = await response.json();
  return { data, pagination };
}

export function useGetAnalyticsProducts(query: AnalyticsProductsQuery) {
  const auth = useAuth();

  return useQuery({
    queryKey: ["analytics-products", auth.user?.profile?.workspaceId, query],
    queryFn: ({ signal }) => getAnalyticsProducts({ auth, query, signal }),
    placeholderData: keepPreviousData,
    enabled: auth.isAuthenticated,
  });
}
