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

const pauseQueryKey = (sub?: string) => ["billing", "pause", sub];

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

export function useGetWorkspacePause({ poll = false } = {}) {
  const auth = useAuth();

  return useQuery({
    queryKey: pauseQueryKey(auth.user?.profile.sub),
    queryFn: ({ signal }) => fetchWorkspacePause(auth.user?.access_token, signal),
    enabled: auth.isAuthenticated,
    retry: 1,
    refetchInterval: (query) => {
      if (!poll) return false;
      return query.state.data?.pause?.status === "resuming" ? 15_000 : 60_000;
    },
  });
}

export function useConfirmWorkspaceNotPaused() {
  const auth = useAuth();
  const queryClient = useQueryClient();

  return async () => {
    try {
      const data = await queryClient.fetchQuery({
        queryKey: pauseQueryKey(auth.user?.profile.sub),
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
    onSuccess: (data, { action }) => {
      if (action === "resume" && data.pause) {
        toast.info("Resume is still being confirmed. Check the workspace status again shortly.");
        return;
      }
      const message = SUCCESS_MESSAGES[action];
      if (!message) return;
      toast.success(message);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to update pause"));
    },
    onSettled: (_data, _error, { action }) => {
      if (action === "preview") return;
      queryClient.invalidateQueries({ queryKey: ["billing"] });
      queryClient.invalidateQueries({ queryKey: ["platform-admin"] });
    },
  });
}
