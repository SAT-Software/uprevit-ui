import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { getErrorMessage, getResponseError } from "@/lib/api-error";
import type {
  WorkspacePause,
  WorkspacePauseAction,
  WorkspaceResumePreview,
} from "@/types/billing";

type WorkspacePauseResult = {
  pause: WorkspacePause | null;
  preview?: WorkspaceResumePreview;
};

const SUCCESS_MESSAGES: Record<WorkspacePauseAction, string | null> = {
  request: "Pause scheduled",
  cancel: "Pause cancelled",
  preview: null,
  resume: "Workspace resumed",
};

const PAUSE_QUERY_KEY = ["billing", "pause"];

async function fetchWorkspacePause(token: string | undefined, signal?: AbortSignal) {
  const response = await fetch("/api/billing/pause", {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
  if (!response.ok) {
    throw await getResponseError(response, "Failed to load pause status");
  }
  const json = await response.json();
  return json.data as { pause: WorkspacePause | null; canManage: boolean };
}

export function useGetWorkspacePause() {
  const auth = useAuth();

  return useQuery({
    queryKey: PAUSE_QUERY_KEY,
    queryFn: ({ signal }) => fetchWorkspacePause(auth.user?.access_token, signal),
    enabled: auth.isAuthenticated,
    retry: false,
    refetchInterval: (query) => {
      const status = query.state.data?.pause?.status;
      if (status === "resuming") return 15_000;
      return status === "scheduled" ? 60_000 : false;
    },
  });
}

export function useConfirmWorkspaceNotPaused() {
  const auth = useAuth();
  const queryClient = useQueryClient();

  return async () => {
    try {
      const data = await queryClient.fetchQuery({
        queryKey: PAUSE_QUERY_KEY,
        queryFn: () => fetchWorkspacePause(auth.user?.access_token),
        staleTime: 0,
      });
      if (data.pause?.status !== "paused" && data.pause?.status !== "resuming") return true;
      toast.error("Workspace is paused");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load pause status"));
    }
    return false;
  };
}

export function useWorkspacePauseAction(path = "/api/billing/pause") {
  const auth = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ action, quote }: { action: WorkspacePauseAction; quote?: string }) => {
      const response = await fetch(path, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.user?.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action, quote }),
      });
      if (!response.ok) {
        throw await getResponseError(response, "Failed to update pause");
      }
      const json = await response.json();
      return json.data as WorkspacePauseResult;
    },
    onSuccess: (_data, { action }) => {
      const message = SUCCESS_MESSAGES[action];
      if (!message) return;
      toast.success(message);
      queryClient.invalidateQueries({ queryKey: ["billing"] });
      queryClient.invalidateQueries({ queryKey: ["platform-admin"] });
      if (action === "resume") queryClient.invalidateQueries({ queryKey: ["user"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to update pause"));
    },
  });
}
