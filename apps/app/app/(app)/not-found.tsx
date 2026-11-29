"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { NotFoundIllustration } from "@uprevit/ui/components/common/ErrorIllustrations";
import {
  ERROR_PRIMARY_ACTION,
  ERROR_SECONDARY_ACTION,
  ErrorPageSection,
} from "@uprevit/ui/components/common/ErrorPageSection";

export default function NotFound() {
  const router = useRouter();

  return (
    <ErrorPageSection
      inTileRow={false}
      className="flex-1 justify-center bg-[var(--tile-surface-solid)]"
      illustration={<NotFoundIllustration />}
      title="Page not found"
      mutedTitle="It may have moved."
      description="The item may have been removed or the link may be broken. Head back to your dashboard or return to the previous page."
      actions={
        <>
          <Link href="/dashboard" className={ERROR_PRIMARY_ACTION}>
            Go to dashboard
          </Link>
          <button
            type="button"
            onClick={() => router.back()}
            className={ERROR_SECONDARY_ACTION}
          >
            Go back
          </button>
        </>
      }
    />
  );
}
