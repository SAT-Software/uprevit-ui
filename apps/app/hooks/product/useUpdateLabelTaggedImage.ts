import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { getErrorMessage, getResponseError } from "@/lib/api-error";
import { invalidateBillingSummary } from "@/lib/invalidateBillingSummary";

interface UpdateLabelTaggedImageParams {
  productId: string;
  labelTagId: string;
  artworkKey?: string;
  taggedImage?: string;
  taggedImageKey?: string;
  taggedImageSizeBytes?: number;
  annotationState: object;
}

export function useUpdateLabelTaggedImage() {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    mutationFn: async (params: UpdateLabelTaggedImageParams) => {
      const accessToken = auth.user?.access_token;
      if (!accessToken) {
        throw new Error("User is not authenticated");
      }

      const requestBody = {
        id: params.productId,
        tab: "label-tags",
        action: "update_label_tag_tagged_image",
        data: {
          id: params.labelTagId,
          artwork_key: params.artworkKey,
          tagged_image: params.taggedImage,
          tagged_image_key: params.taggedImageKey,
          sizeBytes: params.taggedImageSizeBytes,
          annotation_state: params.annotationState,
        },
      };

      const res = await fetch("/api/products/productData", {
        method: "PATCH",
        body: JSON.stringify(requestBody),
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        throw await getResponseError(res, "Failed to update tagged image");
      }
      return res.json().catch(() => null);
    },
    onSuccess: () => {
      toast.success("Tagged image saved successfully");
      queryClient.invalidateQueries({ queryKey: ["product-tab-data"] });
      queryClient.invalidateQueries({ queryKey: ["product-diff-redline"] });
      invalidateBillingSummary(queryClient);
    },
    onError: (error) => {
      const message = getErrorMessage(error, "Failed to save tagged image");
      console.error(message);
      toast.error(message);
    },
  });
}
