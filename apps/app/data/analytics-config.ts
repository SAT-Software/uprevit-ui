import type { CompletionTab, PipelineStatus } from "@/types/analytics";

export const PIPELINE_STATUSES: PipelineStatus[] = [
  "draft",
  "submitted",
  "in_review",
  "released",
];

export const STAGE_META: Record<
  PipelineStatus,
  { label: string; swatch: string }
> = {
  draft: { label: "Draft", swatch: "bg-stage-draft" },
  submitted: { label: "Submitted", swatch: "bg-stage-submitted" },
  in_review: { label: "In review", swatch: "bg-stage-review" },
  released: { label: "Released", swatch: "bg-stage-released" },
};

export const TAB_LABELS: Record<CompletionTab, string> = {
  product_information: "Product info",
  compliance_information: "Compliance",
  label_components: "Label components",
  symbols_graphics: "Symbols & graphics",
  product_data: "Specifications",
  operational_parameters: "Operational params",
  label_tags: "Label tags",
};

export const TAB_COLORS: Record<CompletionTab, string> = {
  product_information: "var(--chart-1)",
  compliance_information: "var(--chart-2)",
  label_components: "var(--chart-3)",
  symbols_graphics: "var(--chart-4)",
  product_data: "var(--chart-5)",
  operational_parameters: "var(--chart-6)",
  label_tags: "var(--chart-7)",
};

export const ANALYTICS_METRIC_TITLES: Record<string, string> = {
  status: "Products by status",
  stage: "Products by stage",
  in_progress: "Products in progress",
  overdue: "Overdue products",
  due: "Products due",
  created: "Products created",
  released: "Products released",
  approver: "Products waiting on an approver",
  tab: "Drafts with an incomplete tab",
};
