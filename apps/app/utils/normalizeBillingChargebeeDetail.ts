import type { BillingChargebeeDetail, ChargebeeInvoice } from "@/types/billing";

const CLOSED_INVOICE_STATUSES = new Set(["paid", "voided", "pending"]);

function isOpenInvoice(invoice: ChargebeeInvoice) {
  return (
    invoice.amountDue > 0 &&
    !CLOSED_INVOICE_STATUSES.has(invoice.status)
  );
}

export function normalizeBillingChargebeeDetail(
  detail: BillingChargebeeDetail,
  page: number,
  limit: number,
): BillingChargebeeDetail {
  if (detail.invoicesPagination && Array.isArray(detail.dueInvoices)) {
    return detail;
  }

  const allInvoices = detail.invoices ?? [];
  const totalCount = allInvoices.length;
  const totalPages = Math.ceil(totalCount / limit);
  const currentPage = Math.min(Math.max(page, 1), Math.max(totalPages, 1));
  const start = (currentPage - 1) * limit;

  return {
    ...detail,
    invoices: allInvoices.slice(start, start + limit),
    dueInvoices: allInvoices.filter(isOpenInvoice),
    invoicesPagination: {
      currentPage,
      totalPages,
      totalCount,
      limit,
      hasNextPage: currentPage < totalPages,
      hasPrevPage: currentPage > 1,
    },
  };
}
