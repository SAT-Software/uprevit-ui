"use client";

import "./globals.css";
import { useEffect } from "react";
import posthog from "posthog-js";
import { ThemeProvider } from "@uprevit/ui/lib/theme-provider";
import { PublicErrorScreen } from "@/components/common/PublicErrorScreen";
import { fontVariables } from "@/lib/fonts";

export default function GlobalError({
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
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body className="antialiased">
        <title>Something went wrong | Uprevit</title>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <PublicErrorScreen variant="error" onRetry={retry} />
        </ThemeProvider>
      </body>
    </html>
  );
}
