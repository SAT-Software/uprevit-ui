import type { ChargebeeInvoice } from "@/types/billing";

export type InvoiceStatusTone =
  | "success"
  | "warning"
  | "destructive"
  | "info"
  | "neutral";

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

export function formatInvoiceStatus(status: string) {
  return status.replace(/_/g, " ");
}

export function isInvoicePaymentDue(
  invoice: Pick<ChargebeeInvoice, "status" | "amountDue">,
): boolean {
  return (
    invoice.status === "payment_due" ||
    invoice.status === "not_paid" ||
    (invoice.amountDue > 0 &&
      invoice.status !== "paid" &&
      invoice.status !== "voided")
  );
}

export function isInvoiceOverdue(
  invoice: Pick<ChargebeeInvoice, "status" | "dueDate" | "amountDue">,
  now = Date.now(),
): boolean {
  if (!isInvoicePaymentDue(invoice)) return false;
  if (invoice.status === "not_paid") return true;
  if (!invoice.dueDate) return false;
  const dueMs = new Date(invoice.dueDate).getTime();
  return Number.isFinite(dueMs) && dueMs < now;
}

export function getInvoiceStatusDisplay(
  invoice: Pick<ChargebeeInvoice, "status" | "dueDate" | "amountDue">,
  now = Date.now(),
): {
  label: string;
  tone: InvoiceStatusTone;
} {
  if (invoice.status === "paid") {
    return { label: "Paid", tone: "success" };
  }
  if (isInvoiceOverdue(invoice, now)) {
    return { label: "Past due", tone: "destructive" };
  }
  if (isInvoicePaymentDue(invoice)) {
    return { label: "Payment due", tone: "warning" };
  }
  if (invoice.status === "posted" || invoice.status === "pending") {
    return { label: formatInvoiceStatus(invoice.status), tone: "info" };
  }
  return { label: formatInvoiceStatus(invoice.status), tone: "neutral" };
}

export function getDueInvoicesSummary(
  invoices: ChargebeeInvoice[],
  accountPastDue: boolean,
  now = Date.now(),
) {
  const dueInvoices = invoices
    .filter(isInvoicePaymentDue)
    .sort((a, b) => {
      const aTime = new Date(a.dueDate ?? a.date ?? 0).getTime();
      const bTime = new Date(b.dueDate ?? b.date ?? 0).getTime();
      return aTime - bTime;
    });

  const overdueCount = dueInvoices.filter((invoice) =>
    isInvoiceOverdue(invoice, now),
  ).length;
  const isPastDue = accountPastDue || overdueCount > 0;
  const hasDue = accountPastDue || dueInvoices.length > 0;
  const currencies = new Set(
    dueInvoices.map((invoice) => invoice.currencyCode ?? "USD"),
  );
  const totalAmountDue = dueInvoices.reduce(
    (sum, invoice) => sum + Math.max(invoice.amountDue, 0),
    0,
  );
  const formattedTotal =
    dueInvoices.length > 0 && totalAmountDue > 0 && currencies.size === 1
      ? formatBillingMoney(totalAmountDue, dueInvoices[0]?.currencyCode)
      : null;

  return {
    hasDue,
    isPastDue,
    overdueCount,
    dueInvoices,
    primaryInvoice: dueInvoices[0] ?? null,
    formattedTotal,
  };
}
