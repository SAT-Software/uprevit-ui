"use client";

import { useParams } from "next/navigation";
import { cn } from "@uprevit/ui/lib/utils";

interface MainContentWrapperProps {
  children: React.ReactNode;
}

export function MainContentWrapper({ children }: MainContentWrapperProps) {
  const params = useParams();

  const productId =
    typeof params.productId === "string"
      ? params.productId
      : Array.isArray(params.productId)
        ? params.productId[0]
        : undefined;

  const isProductPage = Boolean(productId);

  return (
    <div
      id="main-content"
      className={cn(
        "flex flex-1 flex-col bg-background min-h-0 overflow-auto",
        // Dynamic top padding based on header height
        isProductPage
          ? "md:pt-[52px] gap-0"
          : "pt-[52px] group-has-[data-collapsible=icon]/sidebar-wrapper:pt-[52px] gap-2",
      )}
    >
      {children}
    </div>
  );
}
