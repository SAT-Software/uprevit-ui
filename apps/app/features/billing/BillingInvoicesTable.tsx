"use client";

import { useState } from "react";
import { Invoice01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@uprevit/ui/components/ui/table";
import { cn } from "@uprevit/ui/lib/utils";
import { SettingsDotChip } from "@/features/workspace/settings/SettingsPrimitives";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";
import {
  formatBillingMoney,
  getInvoiceStatusDisplay,
} from "@/utils/billingFormat";
import type { ChargebeeInvoice } from "@/types/billing";

const HEAD_CLASS =
  "h-9 px-3 py-0 text-label xl:text-label font-medium text-muted-foreground first:pl-4 last:pr-4";
const CELL_CLASS = "px-3 py-2 first:pl-4 last:pr-4";

export function BillingInvoicesTable({
  invoices,
  netTermDays,
  onInvoiceClick,
}: {
  invoices: ChargebeeInvoice[];
  netTermDays?: number;
  onInvoiceClick: (invoiceId: string) => void;
}) {
  const [now] = useState(() => Date.now());

  return (
    <div className="w-full overflow-x-auto">
      <Table className="w-full min-w-[640px] table-fixed">
        <TableHeader className="border-y border-separator bg-muted/60">
          <TableRow className="border-b-0 hover:bg-transparent">
            <TableHead className={HEAD_CLASS}>Invoice</TableHead>
            <TableHead className={cn(HEAD_CLASS, "w-[160px]")}>Date</TableHead>
            <TableHead className={cn(HEAD_CLASS, "w-[160px]")}>Status</TableHead>
            <TableHead className={cn(HEAD_CLASS, "w-[150px] text-right")}>Total</TableHead>
            <TableHead className={cn(HEAD_CLASS, "w-[150px] text-right")}>
              Amount due
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => {
            const statusDisplay = getInvoiceStatusDisplay(invoice, now, netTermDays);
            return (
              <TableRow
                key={invoice.id}
                className="h-[54px] cursor-pointer border-b border-separator transition-colors duration-150 ease-out last:border-b-0 hover:bg-subtle dark:hover:bg-surface-2"
                onClick={() => onInvoiceClick(invoice.id)}
              >
                <TableCell className={CELL_CLASS}>
                  <button
                    type="button"
                    className="flex min-w-0 cursor-pointer items-center gap-2.5 rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={(event) => {
                      event.stopPropagation();
                      onInvoiceClick(invoice.id);
                    }}
                  >
                    <span className="flex size-[26px] shrink-0 items-center justify-center rounded-md border border-stroke-primary bg-subtle text-icon dark:border-edge-2 dark:bg-surface-2">
                      <Icon icon={Invoice01Icon} size={13} strokeWidth={1.8} />
                    </span>
                    <span className="truncate text-body-s font-medium text-foreground tabular-nums">
                      {invoice.id}
                    </span>
                  </button>
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "text-body-s text-fg-secondary tabular-nums")}>
                  {invoice.date ? formatToLocalDate(invoice.date) : "—"}
                </TableCell>
                <TableCell className={CELL_CLASS}>
                  <SettingsDotChip tone={statusDisplay.tone}>
                    {statusDisplay.label}
                  </SettingsDotChip>
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "text-right text-body-s font-semibold text-foreground tabular-nums")}>
                  {formatBillingMoney(invoice.total, invoice.currencyCode)}
                </TableCell>
                <TableCell
                  className={cn(
                    CELL_CLASS,
                    "text-right text-body-s tabular-nums",
                    invoice.amountDue > 0 && statusDisplay.tone === "destructive"
                      ? "font-semibold text-destructive"
                      : invoice.amountDue > 0 && statusDisplay.tone === "warning"
                        ? "font-semibold text-warning-strong"
                        : invoice.amountDue > 0
                          ? "font-semibold text-foreground"
                          : "text-muted-foreground",
                  )}
                >
                  {formatBillingMoney(invoice.amountDue, invoice.currencyCode)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
