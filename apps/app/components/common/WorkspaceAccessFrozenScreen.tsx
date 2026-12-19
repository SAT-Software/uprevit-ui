"use client";

import { CloudSnowIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { useAuth } from "react-oidc-context";
import { clearSupportSession } from "@/lib/posthog/support";

export function WorkspaceAccessFrozenScreen() {
  const auth = useAuth();

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background px-6">
      <div className="w-full max-w-md rounded-xl border border-warning/30 bg-warning-soft p-6 text-center shadow-sm">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-warning/15 text-warning-foreground">
          <Icon icon={CloudSnowIcon} size={24} strokeWidth={2} />
        </div>
        <h1 className="text-lg font-semibold text-foreground">
          Workspace access is suspended
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Access to this workspace has been suspended. You cannot use the app
          until access is restored. Contact your administrator or Uprevit
          support if you need help.
        </p>
        <Button
          variant="outline"
          className="mt-5 bg-background"
          onClick={() => {
            clearSupportSession();
            auth.signoutRedirect({
              post_logout_redirect_uri: window.location.origin,
            });
          }}
        >
          Sign out
        </Button>
      </div>
    </div>
  );
}
