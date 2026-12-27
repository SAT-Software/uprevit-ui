import type { QueryClient } from "@tanstack/react-query";

const PRODUCT_STAGE_QUERY_KEYS = [
  ["all-products"],
  ["products-infinite"],
  ["all-bookmarked-products"],
  ["product-tab-data"],
  ["product-versions-infinite"],
  ["analytics"],
  ["analytics-products"],
] as const;

export function invalidateProductStageQueries(queryClient: QueryClient) {
  for (const queryKey of PRODUCT_STAGE_QUERY_KEYS) {
    queryClient.invalidateQueries({ queryKey });
  }
}
