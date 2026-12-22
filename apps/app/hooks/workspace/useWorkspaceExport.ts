import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { isActiveExportJob } from "@/hooks/exports/useExportJobs";
import { getResponseError } from "@/lib/api-error";
import type { WorkspaceExport } from "@/types/export-job";

const WORKSPACE_EXPORT_POLL_INTERVAL = 4000;
export const WORKSPACE_EXPORT_LINK_REFRESH_INTERVAL = 10 * 60 * 1000;

export const workspaceExportQueryKey = ["workspace-export"];

async function requestWorkspaceExport(
  method: "GET" | "POST",
  accessToken: string | undefined,
  signal?: AbortSignal,
): Promise<WorkspaceExport | null> {
  const response = await fetch("/api/workspace/export", {
    method,
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  });
  if (!response.ok) {
    throw await getResponseError(
      response,
      method === "POST"
        ? "Failed to start workspace export"
        : "Failed to load workspace export",
    );
  }
  const data = await response.json();
  return data.result ?? null;
}

export function useGetWorkspaceExport({ enabled = true } = {}) {
  const auth = useAuth();
  return useQuery({
    queryKey: [...workspaceExportQueryKey, auth.user?.profile.sub],
    queryFn: ({ signal }) =>
      requestWorkspaceExport("GET", auth.user?.access_token, signal),
    enabled: enabled && !!auth.user?.access_token,
    refetchInterval: ({ state }) =>
      state.error ? false : state.data && isActiveExportJob(state.data.status)
        ? WORKSPACE_EXPORT_POLL_INTERVAL
        : state.data?.downloadUrl
          ? WORKSPACE_EXPORT_LINK_REFRESH_INTERVAL
          : false,
  });
}

export function useStartWorkspaceExport() {
  const auth = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => requestWorkspaceExport("POST", auth.user?.access_token),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: workspaceExportQueryKey }),
  });
}
