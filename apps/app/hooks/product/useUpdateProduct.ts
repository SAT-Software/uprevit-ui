import { Product } from "@/types/product";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { getErrorMessage, getResponseError } from "@/lib/api-error";

type UpdateProductProps = Partial<Product> & {
  action?: string;
  data?: unknown;
  toastEntityName?: string;
};

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    mutationFn: async (updatedProduct: UpdateProductProps) => {
      const accessToken = auth.user?.access_token;
      if (!accessToken) {
        throw new Error("User is not authenticated");
      }

      const { toastEntityName: _toastEntityName, ...payload } = updatedProduct;
      void _toastEntityName;

      const res = await fetch(`/api/products/${payload._id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });
      if (!res.ok) {
        throw await getResponseError(res, "Failed to update product");
      }
      return res.json().catch(() => null);
    },
    onSuccess: (_data, variables) => {
      if (variables.action === "restore") {
        toast.success("Product restored", {
          description: variables.toastEntityName
            ? `${variables.toastEntityName} has been moved back to Products.`
            : "The product has been moved back to Products.",
        });
      } else {
        toast.success("Product updated successfully");
      }
      queryClient.invalidateQueries({ queryKey: ["all-products"] });
      queryClient.invalidateQueries({ queryKey: ["archived-products"] });
      queryClient.invalidateQueries({ queryKey: ["product-tab-data"] });
      queryClient.invalidateQueries({ queryKey: ["product-versions-infinite"] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, "Failed to update product");
      console.error(message);
      toast.error(message);
    },
  });
}
