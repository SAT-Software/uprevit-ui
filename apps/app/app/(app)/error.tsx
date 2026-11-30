"use client";

import { useEffect } from "react";
import Link from "next/link";
import posthog from "posthog-js";
import { ServerErrorIllustration } from "@uprevit/ui/components/common/ErrorIllustrations";
import {
  ERROR_PRIMARY_ACTION,
  ERROR_SECONDARY_ACTION,
  ErrorPageSection,
} from "@uprevit/ui/components/common/ErrorPageSection";

export default function AppError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    posthog.captureException(error);
  }, [error]);

  return (
    <ErrorPageSection
      inTileRow={false}
      className="flex-1 justify-center bg-[var(--tile-surface-solid)]"
      illustration={<ServerErrorIllustration />}
      title="Something went wrong"
      mutedTitle="We're on it."
      description="An unexpected error stopped this page from loading. Try again in a moment, or head back to your dashboard."
      actions={
        <>
          <button
            type="button"
            onClick={retry}
            className={ERROR_PRIMARY_ACTION}
          >
            Try again
          </button>
          <Link href="/dashboard" className={ERROR_SECONDARY_ACTION}>
            Go to dashboard
          </Link>
        </>
      }
    />
  );
}
