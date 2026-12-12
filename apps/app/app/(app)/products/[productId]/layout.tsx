"use client";

import { useParams, useSearchParams } from "next/navigation";
import { ProductHeader } from "@/features/workspace/products/product/ProductHeader";
import { useGetProductDiffRedline } from "@/hooks/product/getProductDiffRedline";
import { Button } from "@uprevit/ui/components/ui/button";

export default function ProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const productId =
    typeof params.productId === "string"
      ? params.productId
      : Array.isArray(params.productId)
        ? params.productId[0]
        : undefined;
  const compareVersionId = useSearchParams().get("compareVersion");
  const { isError: isComparisonError, refetch: retryComparison } =
    useGetProductDiffRedline(productId, compareVersionId);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <ProductHeader />
      <div className="relative flex flex-1 flex-col min-h-0 bg-background">
        {compareVersionId && isComparisonError ? (
          <div role="alert" className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <h2 className="text-base font-semibold">Unable to compare versions</h2>
            <p className="max-w-md text-sm text-muted-foreground">
              One or more product versions could not be loaded. Try again or choose another version.
            </p>
            <Button variant="outline" onClick={() => void retryComparison()}>
              Try again
            </Button>
          </div>
        ) : children}
      </div>
    </div>
  );
}
