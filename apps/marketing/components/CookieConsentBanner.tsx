"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { PostHog } from "posthog-js";
import { Button } from "@uprevit/ui/components/ui/button";
import { whenPostHogReady } from "@/lib/posthog";

const OPEN_EVENT = "cookie-consent:open";

export function openCookieConsent() {
  whenPostHogReady((posthog) => {
    posthog.clear_opt_in_out_capturing();
    window.dispatchEvent(new Event(OPEN_EVENT));
  });
}

export function CookieConsentBanner() {
  const [open, setOpen] = useState(false);
  const posthogRef = useRef<PostHog | null>(null);

  useEffect(() => {
    const show = () => setOpen(true);
    const unsubscribe = whenPostHogReady((posthog) => {
      posthogRef.current = posthog;
      if (posthog.get_explicit_consent_status() === "pending") show();
      window.addEventListener(OPEN_EVENT, show);
    });
    return () => {
      unsubscribe();
      window.removeEventListener(OPEN_EVENT, show);
    };
  }, []);

  if (!open) return null;

  const choose = (accept: boolean) => {
    if (accept) posthogRef.current?.opt_in_capturing();
    else posthogRef.current?.opt_out_capturing();
    setOpen(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-100 mx-auto flex max-w-xl flex-col gap-3 rounded-xl border border-border bg-background p-4 shadow-bottom-lg sm:flex-row sm:items-center"
    >
      <p className="text-pretty text-sm text-muted-foreground">
        We use cookies to understand how you use our site. If you decline,
        we only collect anonymous usage data without cookies.{" "}
        <Link
          href="/legal/privacy-policy"
          className="rounded-xs underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          Privacy policy
        </Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <Button variant="outline" size="sm" onClick={() => choose(false)}>
          Decline
        </Button>
        <Button size="sm" onClick={() => choose(true)}>
          Accept
        </Button>
      </div>
    </div>
  );
}
