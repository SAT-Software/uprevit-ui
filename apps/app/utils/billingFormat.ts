export function formatBillingMoney(
  amount: number,
  currencyCode: string | null | undefined,
): string {
  const currency = currencyCode ?? "USD";
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount / 100);
}

export function invoiceStatusTone(
  status: string,
): "success" | "warning" | "info" | "neutral" {
  if (status === "paid") return "success";
  if (status === "payment_due" || status === "not_paid") return "warning";
  if (status === "posted" || status === "pending") return "info";
  return "neutral";
}

export function formatInvoiceStatus(status: string) {
  return status.replace(/_/g, " ");
}
