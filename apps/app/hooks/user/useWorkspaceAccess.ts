import { useAuth } from "react-oidc-context";
import {
  canEditWorkspaceDataProfile,
  canManageBillingProfile,
  isAdminProfile,
  isManagerProfile,
} from "@/utils/isAdmin";
import { useGetWorkspacePause } from "@/hooks/billing/useWorkspacePause";

/** What the signed-in member may do in the workspace, from their Cognito groups and the workspace pause. */
export function useWorkspaceAccess() {
  const profile = useAuth().user?.profile;
  const pauseQuery = useGetWorkspacePause();
  const pauseStatus = pauseQuery.data?.pause?.status;
  const isPaused = pauseStatus === "paused" || pauseStatus === "resuming";
  const canDownload = pauseQuery.isSuccess && !isPaused;

  return {
    isAdmin: isAdminProfile(profile),
    isManager: isManagerProfile(profile),
    isPaused,
    canEdit: canEditWorkspaceDataProfile(profile) && canDownload,
    canManageWorkspace: isAdminProfile(profile) && canDownload,
    canDownload,
    canManageBilling: canManageBillingProfile(profile),
  };
}
