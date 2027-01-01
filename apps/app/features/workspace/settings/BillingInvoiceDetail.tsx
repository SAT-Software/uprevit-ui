"use client";

import { useState } from "react";
import {
  AlertCircleIcon,
  Download04Icon,
  Invoice01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@uprevit/ui/components/ui/table";
import { cn } from "@uprevit/ui/lib/utils";
import { toast } from "sonner";
import { ErrorState } from "@/components/common/ErrorState";
import { PanelState } from "@/components/common/PanelState";
import { DialogMarkInvoicePaid } from "@/features/platform-admin/DialogMarkInvoicePaid";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { useDownloadBillingInvoice } from "@/hooks/billing/useDownloadBillingInvoice";
import { useGetBillingChargebee } from "@/hooks/billing/useGetBillingChargebee";
import { useGetBillingInvoice } from "@/hooks/billing/useGetBillingInvoice";
import { useDownloadPlatformBillingInvoice } from "@/hooks/platform-admin/useDownloadPlatformBillingInvoice";
import { useGetPlatformBillingChargebee } from "@/hooks/platform-admin/useGetPlatformBillingChargebee";
import { useGetPlatformBillingInvoice } from "@/hooks/platform-admin/useGetPlatformBillingInvoice";
import type { ChargebeeBillingAddress } from "@/types/billing";
import {
  formatBillingMoney,
  getInvoiceDeadline,
  getInvoiceStatusDisplay,
} from "@/utils/billingFormat";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";
import {
  SettingsCard,
  SettingsCardHeader,
  SettingsDetailRow,
  SettingsDotChip,
} from "./SettingsPrimitives";

const HEAD_CLASS =
  "h-9 px-3 py-0 text-label xl:text-label font-medium text-muted-foreground first:pl-5 last:pr-5";
const CELL_CLASS = "px-3 py-3 first:pl-5 last:pr-5";

function formatBillingAddress(address: ChargebeeBillingAddress) {
  const name = [address.firstName, address.lastName].filter(Boolean).join(" ");
  const cityLine = [address.city, address.state, address.zip]
    .filter(Boolean)
    .join(", ");
  const streetLine = [address.line1, address.line2].filter(Boolean).join(", ");

  return {
    company: address.company || name,
    lines: [
      address.company ? name : null,
      [streetLine, cityLine, address.country].filter(Boolean).join(", "),
    ].filter((line): line is string => Boolean(line?.trim())),
  };
}

type BillingInvoiceDetailProps = {
  workspaceId: string;
  invoiceId: string;
  apiScope?: "workspace" | "platform-admin";
};

function BillingInvoiceDetail({
  workspaceId,
  invoiceId,
  apiScope = "workspace",
}: BillingInvoiceDetailProps) {
  const [now] = useState(() => Date.now());
  const isPlatformAdmin = apiScope === "platform-admin";
  const workspaceInvoice = useGetBillingInvoice(
    workspaceId,
    invoiceId,
    !isPlatformAdmin,
  );
  const platformInvoice = useGetPlatformBillingInvoice(
    workspaceId,
    invoiceId,
    isPlatformAdmin,
  );
  const workspaceBilling = useGetBillingChargebee({ enabled: !isPlatformAdmin });
  const platformBilling = useGetPlatformBillingChargebee(workspaceId, {
    enabled: isPlatformAdmin,
  });
  const netTermDays = (isPlatformAdmin ? platformBilling : workspaceBilling).data?.account
    .netTermDays;
  const workspaceDownload = useDownloadBillingInvoice(workspaceId, invoiceId);
  const platformDownload = useDownloadPlatformBillingInvoice(
    workspaceId,
    invoiceId,
  );

  const { data: invoice, isLoading, isError, error, refetch } = isPlatformAdmin
    ? platformInvoice
    : workspaceInvoice;
  const downloadInvoice = isPlatformAdmin ? platformDownload : workspaceDownload;

  const handleDownload = () => {
    downloadInvoice.mutate(undefined, {
      onSuccess: (data) => {
        const downloadUrl = data.pdfDownloadUrl ?? data.downloads[0]?.downloadUrl;
        if (!downloadUrl) {
          toast.error("Invoice PDF is not available");
          return;
        }
        window.open(downloadUrl, "_blank", "noopener,noreferrer");
      },
      onError: (downloadError) => {
        toast.error(
          downloadError instanceof Error
            ? downloadError.message
            : "Failed to download invoice",
        );
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col">
        <Skeleton className="h-[104px] w-full rounded-none" />
        <div className="flex flex-col gap-5 p-5">
          <Skeleton className="h-56 rounded-xl" />
          <div className="flex flex-col gap-5 lg:flex-row">
            <Skeleton className="h-60 flex-1 rounded-xl" />
            <Skeleton className="h-60 rounded-xl lg:w-[412px]" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !invoice) {
    const message = error instanceof Error ? error.message : "Unable to load invoice.";
    const isNotFound = message.toLowerCase().includes("not found");

    return (
      <div className="p-5">
        <ErrorState
          icon={AlertCircleIcon}
          title={isNotFound ? "Invoice not found" : "Failed to load invoice"}
          description={
            isNotFound
              ? "This invoice may have been removed or the link is incorrect."
              : message
          }
          onRetry={isNotFound ? undefined : () => refetch()}
        />
      </div>
    );
  }

  const currencyCode = invoice.currencyCode;
  const money = (amount: number) => formatBillingMoney(amount, currencyCode);
  const deadline = netTermDays == null ? null : getInvoiceDeadline(invoice, netTermDays);
  const statusDisplay = getInvoiceStatusDisplay(invoice, now, netTermDays);
  const address = invoice.billingAddress
    ? formatBillingAddress(invoice.billingAddress)
    : null;
  const amountDuePositive = invoice.amountDue > 0;
  const meta = [
    invoice.date ? `Issued ${formatToLocalDate(invoice.date)}` : null,
    deadline ? `Due ${formatToLocalDate(new Date(deadline).toISOString())}` : null,
  ].filter(Boolean);

  return (
    <div className="flex flex-col">
      <header className="relative shrink-0 overflow-hidden border-b border-separator px-5 pt-5 pb-4">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
          <div className="flex min-w-0 flex-col gap-[5px]">
            <h1 className="font-ui text-h3 leading-[34px] font-medium tracking-[-0.03em] text-foreground">
              <span className="flex flex-wrap items-center gap-2.5">
                Invoice {invoice.id}
                <SettingsDotChip tone={statusDisplay.tone}>
                  {statusDisplay.label}
                </SettingsDotChip>
              </span>
            </h1>
            {meta.length ? (
              <p className="text-[14.5px] leading-5 text-muted-foreground">
                {meta.join(" · ")}
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {isPlatformAdmin && amountDuePositive ? (
              <DialogMarkInvoicePaid
                workspaceId={workspaceId}
                invoiceId={invoice.id}
                amountDue={money(invoice.amountDue)}
              />
            ) : null}
            <Button
              type="button"
              onClick={handleDownload}
              disabled={downloadInvoice.isPending}
              className={cn(
                PRIMARY_CTA_CLASS,
                "gap-[7px] rounded-sm px-[14px]",
              )}
            >
              {downloadInvoice.isPending ? (
                <Spinner className="size-3.5" />
              ) : (
                <Icon icon={Download04Icon} size={15} strokeWidth={2} />
              )}
              Download PDF
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-5 p-5">
        <SettingsCard>
          <SettingsCardHeader
            className="py-[14px]"
            title={
              <>
                Line items
                <span className="inline-flex h-5 items-center rounded-tile bg-muted px-1.5 text-caption leading-[14px] font-medium text-muted-foreground tabular-nums dark:bg-surface-3">
                  {invoice.lineItems.length}
                </span>
              </>
            }
          />
          {invoice.lineItems.length === 0 ? (
            <PanelState
              icon={Invoice01Icon}
              title="No line items"
              description="This invoice has no line items."
            />
          ) : (
            <div className="w-full overflow-x-auto">
              <Table className="w-full min-w-[720px] table-fixed">
                <TableHeader className="border-b border-separator bg-muted/60">
                  <TableRow className="border-b-0 hover:bg-transparent">
                    <TableHead className={HEAD_CLASS}>Description</TableHead>
                    <TableHead className={cn(HEAD_CLASS, "w-[230px]")}>
                      Billing period
                    </TableHead>
                    <TableHead className={cn(HEAD_CLASS, "w-[72px] text-right")}>
                      Qty
                    </TableHead>
                    <TableHead className={cn(HEAD_CLASS, "w-[130px] text-right")}>
                      Unit price
                    </TableHead>
                    <TableHead className={cn(HEAD_CLASS, "w-[140px] text-right")}>
                      Amount
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoice.lineItems.map((item) => (
                    <TableRow
                      key={item.id}
                      className="border-b border-separator last:border-b-0 hover:bg-transparent"
                    >
                      <TableCell
                        className={cn(
                          CELL_CLASS,
                          "text-body-s font-medium whitespace-normal text-foreground",
                        )}
                      >
                        {item.description ?? "—"}
                      </TableCell>
                      <TableCell className={cn(CELL_CLASS, "text-body-s text-fg-secondary tabular-nums")}>
                        {item.dateFrom && item.dateTo
                          ? `${formatToLocalDate(item.dateFrom)} – ${formatToLocalDate(item.dateTo)}`
                          : "—"}
                      </TableCell>
                      <TableCell className={cn(CELL_CLASS, "text-right text-body-s text-foreground tabular-nums")}>
                        {item.quantity}
                      </TableCell>
                      <TableCell className={cn(CELL_CLASS, "text-right text-body-s text-muted-foreground tabular-nums")}>
                        {money(item.unitAmount)}
                      </TableCell>
                      <TableCell className={cn(CELL_CLASS, "text-right text-body-s font-semibold text-foreground tabular-nums")}>
                        {money(item.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </SettingsCard>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-stretch">
          <SettingsCard className="flex-1">
            <SettingsCardHeader title="Billing details" />
            <div className="flex flex-1 flex-col gap-1 px-5 py-4">
              <span className="text-caption leading-4 text-muted-foreground">
                Billed to
              </span>
              {address ? (
                <address className="flex flex-col gap-1 not-italic">
                  <span className="text-body-m leading-5 font-semibold text-foreground">
                    {address.company}
                  </span>
                  {address.lines.map((line) => (
                    <span key={line} className="text-body-s leading-5 text-fg-secondary">
                      {line}
                    </span>
                  ))}
                </address>
              ) : (
                <span className="text-body-s text-muted-foreground">
                  No billing address on file.
                </span>
              )}
            </div>
            <div className="grid border-t border-separator bg-subtle sm:grid-cols-2">
              {[
                { label: "Customer ID", value: invoice.customerId },
                { label: "Subscription ID", value: invoice.subscriptionId ?? "—" },
              ].map((reference) => (
                <div
                  key={reference.label}
                  className="flex min-w-0 flex-col gap-1 border-separator px-5 py-3 max-sm:border-b sm:border-r sm:last:border-r-0"
                >
                  <span className="text-caption leading-4 text-muted-foreground">
                    {reference.label}
                  </span>
                  <span className="truncate text-body-s leading-4 text-foreground tabular-nums">
                    {reference.value}
                  </span>
                </div>
              ))}
            </div>
          </SettingsCard>

          <SettingsCard className="lg:w-[412px] lg:shrink-0">
            <SettingsCardHeader title="Totals" />
            <dl className="flex flex-col gap-3 px-5 py-4">
              <SettingsDetailRow label="Subtotal" value={money(invoice.subTotal)} />
              {typeof invoice.tax === "number" ? (
                <SettingsDetailRow label="Tax" value={money(invoice.tax)} />
              ) : null}
              {invoice.creditsApplied ? (
                <SettingsDetailRow
                  label="Credits applied"
                  value={`-${money(invoice.creditsApplied)}`}
                />
              ) : null}
            </dl>
            <dl className="flex flex-col gap-3 border-t border-separator px-5 py-4">
              <SettingsDetailRow label="Total" value={money(invoice.total)} />
              <SettingsDetailRow label="Amount paid" value={money(invoice.amountPaid)} />
            </dl>
            <div className="mt-auto flex items-center justify-between gap-4 border-t border-separator bg-subtle px-5 py-4">
              <span className="text-body-s font-semibold text-foreground">
                Amount due
              </span>
              <span
                className={cn(
                  "font-ui text-[22px] leading-7 font-semibold tracking-[-0.025em] tabular-nums",
                  amountDuePositive ? "text-destructive" : "text-foreground",
                )}
              >
                {money(invoice.amountDue)}
              </span>
            </div>
          </SettingsCard>
        </div>
      </div>
    </div>
  );
}

export default BillingInvoiceDetail;
