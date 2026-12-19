import type { BillingAccountStatus } from "@/types/billing";

export function formatBillingStatusLabel(
  status: BillingAccountStatus | "not_set",
): string {
  if (status === "not_set") return "Not set";
  return status.replace(/_/g, " ");
}

export function getBillingStatusLabel(
  status: BillingAccountStatus | "not_set",
  pastDue?: boolean | null,
): string {
  if (pastDue || status === "past_due") return "Past due";
  return formatBillingStatusLabel(status);
}

export function getBillingStatusTone(
  status: BillingAccountStatus | "not_set",
  pastDue?: boolean | null,
): "success" | "warning" | "info" | "destructive" | "neutral" {
  if (pastDue || status === "past_due") return "destructive";
  if (status === "active") return "success";
  if (status === "pilot") return "info";
  if (status === "draft") return "warning";
  return "neutral";
}

export function billingAccountStatusVariant(
  status: BillingAccountStatus | "not_set",
  pastDue?: boolean | null,
): "default" | "secondary" | "destructive" | "outline" | "success" | "info" | "warning" | "muted" {
  if (pastDue || status === "past_due") return "destructive";
  if (status === "active") return "success";
  if (status === "pilot") return "info";
  if (status === "draft") return "warning";
  if (status === "cancelled") return "muted";
  if (status === "not_set") return "outline";
  return "secondary";
}

export function formatSubscriptionStatusLabel(
  status: string | null | undefined,
  accountStatus?: BillingAccountStatus,
): string {
  if (!status) return "—";
  if (status === "future" && accountStatus === "active") return "Active";
  if (status === "non_renewing" && accountStatus === "active") return "Active";
  return status.replace(/_/g, " ");
}
