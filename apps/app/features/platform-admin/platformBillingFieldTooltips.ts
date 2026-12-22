export const BILLING_ACCOUNT_FIELD_TOOLTIPS = {
  status:
    "Lifecycle state of the billing account. Draft and pilot are pre-production; active is billable; cancelled ends billing. past_due is set automatically from Chargebee when invoices are overdue.",
  cadence:
    "How often the workspace is billed. Workspaces are billed monthly, rolling forward from the billing account creation date.",
  currency: "Currency used for account display and later provider handoff for this workspace.",
  netTerms:
    "Number of days after invoice issue before payment is due. Used for offline and manual payment workflows.",
  limitsEnabled:
    "When enabled, usage limits can block or allow over-limit usage per the workspace enforcement mode. Usage is always recorded, even when enforcement is off.",
  pastDue:
    "Mirrored from Chargebee when open invoices are due. Read-only in platform admin; updated by Chargebee webhooks.",
  ssoEnabled:
    "Actual SSO feature state for this workspace. SSO can only be enabled when the workspace usage limit allows it.",
  seatMonths:
    "Full (Admin and User) and Approver seat limits for this workspace. Manager-only, invited and inactive members do not occupy seats.",
  exports:
    "Completed product, workbook tab and report export limit for the current billing period. Audit log CSVs and workspace exports don't count.",
  uploadGb:
    "Storage limit in gigabytes: the total size of files the workspace stores, including old versions. Decimals such as 0.5 GB are supported.",
} as const;

export const WORKSPACE_FREEZE_FIELD_TOOLTIPS = {
  usageFreeze:
    "Blocks invites, exports, and uploads while still allowing users to log in and read workspace data.",
  accessFreeze:
    "Blocks workspace login and all usage actions. Use for full workspace suspension.",
  endedAt:
    "The date the customer's contract ended. They have 45 days to request an export, and their data must be deleted within 90 days.",
} as const;

export const BILLING_OPERATIONS_FIELD_TOOLTIPS = {
  adjustmentMetric:
    "Adjust recorded exports for this billing period. Storage comes from daily readings; raise the storage limit to give a workspace more room.",
  adjustmentDelta:
    "Amount to add or subtract from the selected metric. Use negative values to reduce recorded usage.",
} as const;
