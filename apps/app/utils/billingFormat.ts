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
      invoice.status !== "voided" &&
      invoice.status !== "pending")
  );
}

const DAY_MS = 24 * 60 * 60 * 1000;

type InvoiceDueFields = Pick<ChargebeeInvoice, "status" | "date" | "dueDate" | "amountDue">;

function getInvoiceDeadline(invoice: InvoiceDueFields, netTermDays = 0) {
  const dueMs = invoice.dueDate ? new Date(invoice.dueDate).getTime() : NaN;
  const termMs = invoice.date
    ? new Date(invoice.date).getTime() + netTermDays * DAY_MS
    : NaN;
  const candidates = [dueMs, termMs].filter(Number.isFinite);
  return candidates.length ? Math.max(...candidates) : null;
}

export function isInvoiceOverdue(
  invoice: InvoiceDueFields,
  now = Date.now(),
  netTermDays = 0,
): boolean {
  if (!isInvoicePaymentDue(invoice)) return false;
  if (invoice.status === "not_paid") return true;
  const deadline = getInvoiceDeadline(invoice, netTermDays);
  return deadline !== null && deadline < now;
}

export function getInvoiceStatusDisplay(
  invoice: InvoiceDueFields,
  now = Date.now(),
  netTermDays = 0,
): {
  label: string;
  tone: InvoiceStatusTone;
} {
  if (invoice.status === "paid") {
    return { label: "Paid", tone: "success" };
  }
  if (isInvoiceOverdue(invoice, now, netTermDays)) {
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
  netTermDays = 0,
) {
  const dueInvoices = invoices
    .filter(isInvoicePaymentDue)
    .sort((a, b) => {
      const aTime = new Date(a.dueDate ?? a.date ?? 0).getTime();
      const bTime = new Date(b.dueDate ?? b.date ?? 0).getTime();
      return aTime - bTime;
    });

  const overdueInvoices = dueInvoices.filter((invoice) =>
    isInvoiceOverdue(invoice, now, netTermDays),
  );
  const overdueCount = overdueInvoices.length;
  const isPastDue = accountPastDue || overdueCount > 0;
  const hasDue = accountPastDue || dueInvoices.length > 0;
  const shownInvoices = overdueCount > 0 ? overdueInvoices : dueInvoices;
  const currencies = new Set(
    shownInvoices.map((invoice) => invoice.currencyCode ?? "USD"),
  );
  const totalAmountDue = shownInvoices.reduce(
    (sum, invoice) => sum + Math.max(invoice.amountDue, 0),
    0,
  );
  const formattedTotal =
    shownInvoices.length > 0 && totalAmountDue > 0 && currencies.size === 1
      ? formatBillingMoney(totalAmountDue, shownInvoices[0]?.currencyCode)
      : null;

  return {
    hasDue,
    isPastDue,
    overdueCount,
    dueInvoices,
    shownInvoices,
    primaryInvoice: shownInvoices[0] ?? null,
    formattedTotal,
  };
}
