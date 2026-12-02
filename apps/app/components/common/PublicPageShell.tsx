"use client";

import type { ReactNode } from "react";
import { BrandLogo } from "@uprevit/ui/components/common/BrandLogo";
import { ThemeToggle } from "@uprevit/ui/components/common/ThemeToggle";
import {
  TileGrid,
  TileRow,
  TileSpacerRow,
} from "@uprevit/ui/components/common/TileGrid";
import { useMarketingSiteUrl } from "@/hooks/general/useMarketingSiteUrl";

export const PUBLIC_HEADER_PRIMARY_ACTION =
  "inline-flex h-[30px] cursor-pointer items-center rounded-sm border border-primary-700 bg-primary px-3 font-ui text-[12.5px] font-medium leading-4 text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] outline-none transition-[background-color,box-shadow,transform] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] active:bg-primary-700 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-primary-hover";

const footerLinks = [
  { label: "Privacy policy", path: "/legal/privacy-policy" },
  { label: "Terms of service", path: "/legal/terms-of-service" },
  { label: "DPA", path: "/legal/dpa" },
];

const footerLinkClassName =
  "rounded-sm font-ui text-muted-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground";

export function PublicPageShell({
  headerAction,
  children,
}: {
  headerAction?: ReactNode;
  children: ReactNode;
}) {
  const marketingUrl = useMarketingSiteUrl();

  return (
    <TileGrid className="min-h-dvh">
      <TileRow
        as="header"
        centerClassName="flex h-14 items-center justify-between gap-4 px-5 sm:px-8 lg:px-10"
      >
        <BrandLogo size="xs" />
        <div className="flex items-center gap-2">
          <a
            href={marketingUrl}
            className="inline-flex h-[30px] items-center rounded-sm border border-border bg-card px-3 font-ui text-[12.5px] font-medium leading-4 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-[background-color,border-color,transform] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] dark:border-edge-2 dark:bg-surface-2 [@media(hover:hover)_and_(pointer:fine)]:hover:border-stroke-strong [@media(hover:hover)_and_(pointer:fine)]:hover:bg-subtle dark:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-3"
          >
            Visit website
          </a>
          {headerAction}
        </div>
      </TileRow>

      <TileSpacerRow />

      <main className="flex flex-1 flex-col [&>*]:flex-1">{children}</main>

      <TileSpacerRow />

      <TileRow
        as="footer"
        centerClassName="flex flex-col gap-3 px-5 py-4 text-[13px] sm:h-14 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-0 lg:px-10"
      >
        <p suppressHydrationWarning className="font-ui text-muted-foreground">
          © {new Date().getFullYear()} Uprevit. All rights reserved.
        </p>
        <nav aria-label="Legal" className="flex items-center gap-5">
          {footerLinks.map((link) => (
            <a
              key={link.path}
              href={`${marketingUrl}${link.path}`}
              className={footerLinkClassName}
            >
              {link.label}
            </a>
          ))}
          <ThemeToggle />
        </nav>
      </TileRow>
    </TileGrid>
  );
}
