import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { getErrorMessage, getResponseError } from "@/lib/api-error";
import type { WorkspaceCancellation } from "@/types/billing";

type CancellationInput = { action: "cancel"; endsAt: string } | { action: "keep" };

export function useGetWorkspaceCancellation({ enabled = true } = {}) {
  const auth = useAuth();

  return useQuery({
    queryKey: ["billing", "cancellation", auth.user?.profile.sub],
    queryFn: async ({ signal }) => {
      const response = await fetch("/api/billing/cancellation", {
        headers: { Authorization: `Bearer ${auth.user?.access_token}` },
        signal,
      });
      if (!response.ok) {
        throw await getResponseError(response, "Failed to load the subscription end date");
      }
      const json = await response.json();
      return json.data as { cancellation: WorkspaceCancellation | null; canManage: boolean };
    },
    enabled: auth.isAuthenticated && enabled,
    retry: 1,
  });
}

export function useWorkspaceCancellationAction(path = "/api/billing/cancellation") {
  const auth = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    scope: { id: "workspace-cancellation" },
    mutationFn: async (input: CancellationInput) => {
      const response = await fetch(path, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.user?.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      });
      if (!response.ok) {
        throw await getResponseError(response, "Failed to update the subscription");
      }
    },
    onSuccess: (_data, { action }) => {
      toast.success(action === "cancel" ? "Subscription cancelled" : "Subscription kept", {
        id: "workspace-cancellation",
      });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to update the subscription"));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["billing"] });
      queryClient.invalidateQueries({ queryKey: ["platform-admin"] });
    },
  });
}
