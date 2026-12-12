import type { ProductDataContent, ProductStatus } from "@/types/product";

const CONTENT_LOCKED_STATUSES: ProductStatus[] = ["released", "obsolete"];

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  in_review: "In Review",
  released: "Released",
  obsolete: "Obsolete",
};

export const PRODUCT_COMPLETION_TAB_COUNT = 7;

export const getProductProgressColor = (
  percentage: number,
  status?: ProductStatus | string | null,
) => {
  if (status && status !== "draft") return "stroke-primary";
  if (percentage >= 100) return "stroke-success";
  if (percentage >= 70) return "stroke-info";
  if (percentage >= 40) return "stroke-warning";
  return "stroke-muted-foreground";
};

export const isProductContentLocked = (status?: ProductStatus) =>
  !!status && CONTENT_LOCKED_STATUSES.includes(status);

export const getProductInReviewMessage = (
  product?: Pick<ProductDataContent, "active_workflow"> | null,
) =>
  `This product is in review${product?.active_workflow ? ` (${product.active_workflow.numberLabel})` : ""}. Approvers will be notified of any change you save.`;
