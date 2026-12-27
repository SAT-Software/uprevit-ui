import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { getErrorMessage, getResponseError } from "@/lib/api-error";
import { invalidateProductStageQueries } from "@/lib/invalidateProductStageQueries";

export function useSetProductStage() {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    mutationFn: async ({ productId, stageId }: { productId: string; stageId: string | null }) => {
      const accessToken = auth.user?.access_token;
      if (!accessToken) throw new Error("User is not authenticated");

      const res = await fetch(`/api/products/${productId}`, {
        method: "PATCH",
        body: JSON.stringify({ action: "set-stage", data: { stageId } }),
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });
      if (!res.ok) throw await getResponseError(res, "Failed to update stage");
      return res.json().catch(() => null);
    },
    onSuccess: () => {
      toast.success("Stage updated");
      invalidateProductStageQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to update stage"));
      queryClient.invalidateQueries({ queryKey: ["workspace"] });
      invalidateProductStageQueries(queryClient);
    },
  });
}
