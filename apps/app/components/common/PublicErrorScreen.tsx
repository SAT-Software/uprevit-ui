"use client";

import Link from "next/link";
import {
  NotFoundIllustration,
  ServerErrorIllustration,
} from "@uprevit/ui/components/common/ErrorIllustrations";
import {
  ERROR_PRIMARY_ACTION,
  ERROR_SECONDARY_ACTION,
  ErrorPageSection,
} from "@uprevit/ui/components/common/ErrorPageSection";
import { PublicPageShell } from "@/components/common/PublicPageShell";

export function PublicErrorScreen({
  variant,
  onRetry,
}: {
  variant: "not-found" | "error";
  onRetry?: () => void;
}) {
  const isNotFound = variant === "not-found";
  const dashboardLink = (
    <Link
      href="/dashboard"
      className={isNotFound ? ERROR_PRIMARY_ACTION : ERROR_SECONDARY_ACTION}
    >
      Go to dashboard
    </Link>
  );

  return (
    <PublicPageShell>
      <ErrorPageSection
        className="justify-center py-8 sm:py-10 lg:py-10"
        illustration={
          isNotFound ? <NotFoundIllustration /> : <ServerErrorIllustration />
        }
        title={isNotFound ? "Page not found" : "Something went wrong"}
        mutedTitle={isNotFound ? "It may have moved." : "We're on it."}
        description={
          isNotFound
            ? "The link may be broken or the page may have been removed. Head back to your dashboard to keep working."
            : "An unexpected error stopped Uprevit from loading. Try again in a moment, or head back to your dashboard."
        }
        actions={
          isNotFound ? (
            dashboardLink
          ) : (
            <>
              <button
                type="button"
                onClick={onRetry}
                className={ERROR_PRIMARY_ACTION}
              >
                Try again
              </button>
              {dashboardLink}
            </>
          )
        }
      />
    </PublicPageShell>
  );
}
