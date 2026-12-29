"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "react-oidc-context";

import { AppLoadingScreen } from "@/components/common/AppLoadingScreen";
import { WorkspaceAccessFrozenScreen } from "@/components/common/WorkspaceAccessFrozenScreen";
import { WorkspaceAccessRemovedScreen } from "@/components/common/WorkspaceAccessRemovedScreen";
import { useGetUser } from "@/hooks/user/useGetUser";
import { AppEntryLanding } from "@/components/common/AppEntryLanding";
import { getProfileValue } from "@/utils/authProfile";
import { getReturnPath } from "@/utils/authReturnPath";
import { isWorkspaceAccessFrozenError } from "@/utils/workspaceAccessErrors";

export default function AppEntryPage() {
  const router = useRouter();
  const auth = useAuth();
  const {
    data: userProfileData,
    isFetching: isUserFetching,
    isError: isUserError,
    error: userError,
  } = useGetUser();

  const profile = auth.user?.profile as Record<string, unknown> | undefined;
  const userIdFromToken = getProfileValue(profile, "userId");
  const tokenWorkspaceId = getProfileValue(profile, "workspaceId");
  const tokenStatus = getProfileValue(profile, "status");
  const isAccessFrozen = isWorkspaceAccessFrozenError(userError);

  useEffect(() => {
    if (auth.isLoading || !auth.isAuthenticated || isAccessFrozen) return;
    if (userIdFromToken && isUserFetching && !isUserError) return;

    const status = userProfileData?.user?.status || tokenStatus;
    const workspaceId = userProfileData?.user?.workspaceId || tokenWorkspaceId;

    if (status === "inactive") {
      return;
    }

    const targetPath =
      status === "invited"
        ? "/onboarding/onboard-user"
        : workspaceId
          ? "/dashboard"
          : "/onboarding/create-workspace";

    router.replace(targetPath);
  }, [
    auth.isAuthenticated,
    auth.isLoading,
    isAccessFrozen,
    isUserError,
    isUserFetching,
    router,
    tokenStatus,
    tokenWorkspaceId,
    userIdFromToken,
    userProfileData?.user?.status,
    userProfileData?.user?.workspaceId,
  ]);

  if (isAccessFrozen) {
    return <WorkspaceAccessFrozenScreen />;
  }

  const status = userProfileData?.user?.status || tokenStatus;

  if (auth.isAuthenticated && status === "inactive") {
    return <WorkspaceAccessRemovedScreen />;
  }

  const isCheckingAuthenticatedUser =
    auth.isLoading ||
    (auth.isAuthenticated &&
      userIdFromToken &&
      isUserFetching &&
      !isUserError &&
      !userProfileData);

  if (isCheckingAuthenticatedUser) {
    return <AppLoadingScreen ariaLabel="Preparing your workspace" />;
  }

  const handleSignIn = () => {
    const returnTo = getReturnPath({
      returnTo: new URLSearchParams(window.location.search).get("returnTo"),
    });
    return auth.signinRedirect({ state: returnTo ? { returnTo } : undefined });
  };

  return <AppEntryLanding onSignIn={handleSignIn} />;
}
