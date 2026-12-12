"use client";

import { AppHeader } from "@/components/common/AppHeader";
import { AccessEligibilityGuard } from "@/components/common/AccessEligibilityGuard";
import { MainContentWrapper } from "@/components/common/MainContentWrapper";
import {
  SidebarInset,
  SidebarProvider,
} from "@uprevit/ui/components/ui/sidebar";
import { AppSidebar } from "@/components/common/AppSidebar";
import { ExportJobNotifier } from "@/components/common/ExportJobNotifier";
import { GlobalSearchProvider } from "@/components/common/GlobalSearchProvider";
import { PostHogSupportSync } from "@/components/common/PostHogSupportSync";
import { ProductWorkbookUnsavedGuardProvider } from "@/lib/product-workbook-unsaved-guard";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AccessEligibilityGuard>
      <PostHogSupportSync />
      <ProductWorkbookUnsavedGuardProvider>
      <SidebarProvider
        style={{ "--sidebar-width": "15.5rem" } as React.CSSProperties}
      >
      <GlobalSearchProvider>
        <AppSidebar />
        <SidebarInset>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:font-ui focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            Skip to content
          </a>
          <AppHeader />
          <ExportJobNotifier resource="products" />
          <ExportJobNotifier resource="reports" />
          <MainContentWrapper>{children}</MainContentWrapper>
        </SidebarInset>
      </GlobalSearchProvider>
      </SidebarProvider>
      </ProductWorkbookUnsavedGuardProvider>
    </AccessEligibilityGuard>
  );
}
