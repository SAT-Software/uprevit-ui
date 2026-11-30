"use client";

import { useEffect } from "react";
import Link from "next/link";
import { TileGrid, TileSpacerRow } from "@uprevit/ui/components/common/TileGrid";
import MarketingHeader from "@/features/marketing/marketing-header";
import FooterSection from "@/features/marketing/landing-page/FooterSection";
import { whenPostHogReady } from "@/lib/posthog";
import { ServerErrorIllustration } from "@uprevit/ui/components/common/ErrorIllustrations";
import {
  ERROR_PRIMARY_ACTION,
  ERROR_SECONDARY_ACTION,
  ErrorPageSection,
} from "@uprevit/ui/components/common/ErrorPageSection";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(
    () => whenPostHogReady((posthog) => posthog.captureException(error)),
    [error],
  );

  return (
    <TileGrid>
      <title>Something went wrong | Uprevit</title>
      <MarketingHeader inTileGrid />
      <TileSpacerRow />
      <main id="main-content" className="contents">
        <ErrorPageSection
          illustration={<ServerErrorIllustration />}
          title="Something went wrong"
          mutedTitle="We're on it."
          description="An unexpected error stopped this page from loading. Try again in a moment, or head back home."
          actions={
            <>
              <button type="button" onClick={retry} data-attr="error-try-again" className={ERROR_PRIMARY_ACTION}>
                Try again
              </button>
              <Link href="/" data-attr="error-home" className={ERROR_SECONDARY_ACTION}>
                Back to home
              </Link>
            </>
          }
        />
      </main>
      <TileSpacerRow />
      <FooterSection inTileGrid />
    </TileGrid>
  );
}
