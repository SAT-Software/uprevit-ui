"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  ArrowRight01Icon,
  Link01Icon,
  PlusSignIcon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Input } from "@uprevit/ui/components/ui/input";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  SETTINGS_BUTTON_CLASS,
  SETTINGS_FOOTER_BUTTON_CLASS,
  SETTINGS_INPUT_CLASS,
  SettingsCard,
  SettingsCardFooter,
  SettingsCardHeader,
  SettingsCopyableId,
  SettingsDotChip,
} from "@/features/workspace/settings/SettingsPrimitives";
import { useCreateChargebeeCustomer } from "@/hooks/platform-admin/useCreateChargebeeCustomer";
import { useLinkChargebeeSubscription } from "@/hooks/platform-admin/useLinkChargebeeSubscription";
import { useRetryUsageEventSync } from "@/hooks/platform-admin/useRetryUsageEventSync";
import type { BillingAccount } from "@/types/billing";

function ConnectionRow({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-separator py-3.5 last:border-b-0">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-label leading-4 text-muted-foreground">{label}</span>
        <span className="text-label leading-[14px] text-muted-foreground">{description}</span>
      </div>
      <div className="flex min-w-0 shrink-0 items-center gap-2 text-body-s leading-4 font-medium text-foreground tabular-nums">
        {children}
      </div>
    </div>
  );
}

export function PlatformChargebeeSection({
  workspaceId,
  account,
  failedUsageEventSyncCount,
}: {
  workspaceId: string;
  account: BillingAccount;
  failedUsageEventSyncCount: number;
}) {
  const [subscriptionId, setSubscriptionId] = useState("");
  const createCustomer = useCreateChargebeeCustomer(workspaceId);
  const linkSubscription = useLinkChargebeeSubscription(workspaceId);
  const { retryAll } = useRetryUsageEventSync(workspaceId);

  const customerId = account.chargebee?.customerId ?? null;
  const linkedSubscriptionId = account.chargebee?.subscriptionId ?? null;
  const isLinked = Boolean(linkedSubscriptionId);
  const hasFailedSyncs = failedUsageEventSyncCount > 0;
  const linkInputId = `chargebee-subscription-${workspaceId}`;
  const linkFormId = `${linkInputId}-form`;

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-stretch">
      <SettingsCard className="flex-1">
        <SettingsCardHeader
          title={
            <>
              Chargebee connection
              <SettingsDotChip tone={isLinked ? "success" : "neutral"}>
                {isLinked ? "Linked" : "Not linked"}
              </SettingsDotChip>
            </>
          }
          aside={
            <Button
              variant="outline"
              className={SETTINGS_BUTTON_CLASS}
              onClick={() => retryAll.mutate()}
              disabled={retryAll.isPending || !isLinked}
            >
              {retryAll.isPending ? <Spinner /> : <Icon icon={RefreshIcon} size={13} strokeWidth={1.8} />}
              {retryAll.isPending ? "Retrying…" : "Retry failed syncs"}
            </Button>
          }
        />
        <div className="flex flex-1 flex-col px-5 py-1.5">
          <ConnectionRow label="Customer ID" description="Chargebee customer record for this organization">
            <SettingsCopyableId value={customerId} />
          </ConnectionRow>
          <ConnectionRow label="Subscription ID" description="Drives billing term dates, entitlements, and invoices">
            <SettingsCopyableId value={linkedSubscriptionId} />
          </ConnectionRow>
          <ConnectionRow label="Failed / pending usage syncs" description="Metered usage events awaiting Chargebee ingestion">
            <span className="font-sans text-h4 leading-6 font-semibold">{failedUsageEventSyncCount}</span>
            <SettingsDotChip tone={hasFailedSyncs ? "warning" : "success"}>
              {hasFailedSyncs ? "Needs retry" : "Healthy"}
            </SettingsDotChip>
          </ConnectionRow>
        </div>
        <SettingsCardFooter className="justify-between text-label leading-4 text-muted-foreground">
          {account.chargebee?.planName ? `Plan: ${account.chargebee.planName}` : "Usage events sync to Chargebee automatically."}
          <Link
            href={`/platform-admin/workspaces/${workspaceId}/usage-events`}
            className="group/link inline-flex shrink-0 items-center gap-1 font-medium text-foreground transition-colors duration-150 ease-out hover:text-fg-secondary"
          >
            Inspect usage events
            <Icon
              icon={ArrowRight01Icon}
              size={12}
              strokeWidth={2}
              className="transition-transform duration-150 ease-out group-hover/link:translate-x-0.5"
            />
          </Link>
        </SettingsCardFooter>
      </SettingsCard>

      <SettingsCard className="lg:w-[420px] lg:shrink-0">
        {customerId ? (
          <>
            <SettingsCardHeader
              title="Link subscription"
              description="Connect or replace the Chargebee subscription for this workspace."
            />
            <form
              id={linkFormId}
              onSubmit={(event) => {
                event.preventDefault();
                const id = subscriptionId.trim();
                if (!id || linkSubscription.isPending) return;
                linkSubscription.mutate(
                  { subscriptionId: id },
                  { onSuccess: () => setSubscriptionId("") },
                );
              }}
              className="flex flex-1 flex-col gap-2 px-5 py-4"
            >
              <label htmlFor={linkInputId} className="text-body-s leading-4 font-medium text-foreground">
                Chargebee subscription ID
              </label>
              <Input
                id={linkInputId}
                value={subscriptionId}
                onChange={(event) => setSubscriptionId(event.target.value)}
                placeholder="sub_…"
                disabled={linkSubscription.isPending}
                className={SETTINGS_INPUT_CLASS}
              />
              <p className="text-label leading-4 text-muted-foreground">
                Paste an active Chargebee subscription ID to link term dates, plan cadence, and invoices.
              </p>
            </form>
            <SettingsCardFooter className="justify-between border-t border-separator text-label leading-4 text-muted-foreground">
              Re-syncs billing terms immediately.
              <Button
                type="submit"
                form={linkFormId}
                className={PRIMARY_CTA_CLASS}
                disabled={!subscriptionId.trim() || linkSubscription.isPending}
              >
                {linkSubscription.isPending ? (
                  <Spinner />
                ) : (
                  <Icon icon={Link01Icon} size={14} strokeWidth={1.8} />
                )}
                {linkSubscription.isPending ? "Linking…" : "Link subscription"}
              </Button>
            </SettingsCardFooter>
          </>
        ) : (
          <>
            <SettingsCardHeader
              title="Create customer"
              description="A Chargebee customer is required before linking a subscription."
            />
            <p className="flex-1 px-5 py-4 text-body-s leading-5 text-muted-foreground">
              Creates the Chargebee customer record for this organization.
            </p>
            <SettingsCardFooter className="border-t border-separator">
              <Button
                type="button"
                variant="invert"
                className={SETTINGS_FOOTER_BUTTON_CLASS}
                onClick={() => createCustomer.mutate({})}
                disabled={createCustomer.isPending}
              >
                {createCustomer.isPending ? (
                  <Spinner />
                ) : (
                  <Icon icon={PlusSignIcon} size={13} strokeWidth={2} />
                )}
                {createCustomer.isPending ? "Creating…" : "Create customer"}
              </Button>
            </SettingsCardFooter>
          </>
        )}
      </SettingsCard>
    </div>
  );
}
