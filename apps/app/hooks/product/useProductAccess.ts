import { useParams } from "next/navigation";
import { useGetProductTabData } from "@/hooks/product/useGetProductTabData";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import type { GetAllTabsResponse } from "@/types/product";

/** What the current user may do with the product open in the product pages. */
export function useProductAccess() {
  const params = useParams();
  const productId = typeof params.productId === "string" ? params.productId : "";
  const { isPaused, canEdit } = useWorkspaceAccess();
  const { data } = useGetProductTabData(productId, "all-tabs") as {
    data?: GetAllTabsResponse;
  };
  const product = data?.result?.data?.product_information?.product_data?.data;
  const capabilities = product?.capabilities;

  return {
    product,
    capabilities,
    canEdit: canEdit && (capabilities?.canEdit ?? false),
    canManageTeam: canEdit && (capabilities?.canManageTeam ?? false),
    lockedMessage: isPaused
      ? "Workspace is paused"
      : capabilities?.lockedReason ?? "This version can't be edited",
  };
}
