"use client";

import { useParams } from "next/navigation";
import { ActivityLogsPanel } from "@/features/workspace/logs/ActivityLogsPanel";
import { ProductPageHeader } from "@/features/workspace/products/product/ProductTabPrimitives";

export default function ProductLogsPage() {
  const params = useParams<{ productId: string }>();
  const productId = params?.productId;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <ProductPageHeader
        title="Product Logs"
        description="Track who changed product data, what changed, where, and when."
      />
      <div className="px-5 pt-4 pb-6">
        {productId ? (
          <ActivityLogsPanel scopeType="product" scopeId={productId} />
        ) : (
          <p className="text-body-s text-muted-foreground">Product not found.</p>
        )}
      </div>
    </div>
  );
}
