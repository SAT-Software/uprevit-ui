"use client";

import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";

export function SessionExpiredBanner({
  isRedirecting,
  onSignInAgain,
}: {
  isRedirecting: boolean;
  onSignInAgain: () => void;
}) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed inset-x-0 top-0 z-[100] border-b border-amber-200 bg-amber-50/95 px-4 py-2.5 text-amber-950 shadow-sm backdrop-blur-sm dark:border-amber-900/60 dark:bg-amber-950/95 dark:text-amber-100"
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          <Icon
            icon={AlertCircleIcon}
            size={16}
            strokeWidth={2}
            className="shrink-0 text-amber-700 dark:text-amber-300"
          />
          <span>
            Your session expired. Copy any unsaved changes, then sign in again
            to continue.
          </span>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isRedirecting}
          onClick={onSignInAgain}
          className="border-amber-300 bg-background/90 text-foreground hover:bg-background dark:border-amber-800"
        >
          {isRedirecting ? "Signing in..." : "Sign in again"}
        </Button>
      </div>
    </div>
  );
}
