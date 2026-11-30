"use client";

import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { TileRow } from "@uprevit/ui/components/common/TileGrid";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  PUBLIC_HEADER_PRIMARY_ACTION,
  PublicPageShell,
} from "@/components/common/PublicPageShell";
import { useMarketingSiteUrl } from "@/hooks/general/useMarketingSiteUrl";

export function AppEntryLanding({ onSignIn }: { onSignIn: () => void }) {
  const marketingUrl = useMarketingSiteUrl();

  return (
    <PublicPageShell
      headerAction={
        <button
          type="button"
          onClick={onSignIn}
          className={PUBLIC_HEADER_PRIMARY_ACTION}
        >
          Sign in
        </button>
      }
    >
      <TileRow
        as="section"
        aria-labelledby="entry-heading"
        centerClassName="relative flex flex-col items-center justify-center overflow-hidden px-5 py-16 sm:px-8"
      >
        <div
          aria-hidden="true"
          className="tile-dots pointer-events-none absolute inset-0"
        >
          <div
            className="absolute left-1/2 top-[-358px] h-[960px] w-[1800px] -translate-x-1/2"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 50% 50% at 50% 50%, var(--tile-surface-solid) 0%, var(--tile-surface-solid) 80%, color-mix(in srgb, var(--tile-surface-solid) 95%, transparent) 84%, color-mix(in srgb, var(--tile-surface-solid) 80%, transparent) 87%, color-mix(in srgb, var(--tile-surface-solid) 60%, transparent) 90%, color-mix(in srgb, var(--tile-surface-solid) 36%, transparent) 93%, color-mix(in srgb, var(--tile-surface-solid) 16%, transparent) 96%, transparent 100%)",
            }}
          />
        </div>

        <div className="relative flex w-full max-w-[720px] flex-col items-center gap-5 text-center">
          <h1
            id="entry-heading"
            className="text-balance font-sans text-[40px] font-medium leading-[1.06] tracking-[-0.04em] text-foreground sm:text-[60px] sm:leading-16"
          >
            Your labels, organized.
            <br />
            <span className="text-foreground/40">Your releases, ready.</span>
          </h1>
          <p className="max-w-[520px] text-pretty font-ui text-base leading-[1.65] text-muted-foreground sm:text-lg">
            Label documentation, review and release for medical device teams.
            Sign in to open your workspace.
          </p>
          <div className="flex flex-col items-center gap-3.5 pt-3">
            <Button
              onClick={onSignIn}
              className="group/cta h-11 gap-2 rounded-lg border border-primary-700 bg-primary bg-[linear-gradient(180deg,rgba(255,255,255,0.1)_0%,rgba(0,0,0,0.04)_100%)] px-[18px] has-[>svg]:px-[18px] font-ui text-[14px] font-medium leading-[18px] text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(106,18,220,0.25)] transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] active:bg-primary-700 sm:h-10 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-primary-hover [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_8px_20px_-6px_rgba(127,34,254,0.6)] [&_svg]:text-primary-foreground"
            >
              <span>Continue to sign in</span>
              <Icon
                icon={ArrowRight02Icon}
                size={14}
                strokeWidth={1.8}
                className="size-3.5 transition-transform duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover/cta:translate-x-0.5"
              />
            </Button>
            <p className="font-ui text-sm text-muted-foreground">
              New to Uprevit?{" "}
              <a
                href={`${marketingUrl}/contact?topic=demo`}
                className="rounded-sm font-medium text-foreground underline decoration-1 underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Book a demo
              </a>
            </p>
          </div>
        </div>
      </TileRow>
    </PublicPageShell>
  );
}
