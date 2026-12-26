"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  AlertCircleIcon,
  ArrowRight01Icon,
  CreditCardIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { cn } from "@uprevit/ui/lib/utils";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { DialogEditPlatformBillingAccount } from "@/features/platform-admin/DialogEditPlatformBillingAccount";
import { DialogEditPlatformWorkspaceFreezes } from "@/features/platform-admin/DialogEditPlatformWorkspaceFreezes";
import { WorkspaceCancellationCard } from "@/features/billing/WorkspaceCancellationCard";
import { WorkspacePauseCard } from "@/features/billing/WorkspacePauseCard";
import { DialogPlatformBillingOperations } from "@/features/platform-admin/DialogPlatformBillingOperations";
import { PlatformBillingChip } from "@/features/platform-admin/PlatformAdminPrimitives";
import { PlatformChargebeeSection } from "@/features/platform-admin/PlatformChargebeeSection";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  SettingsCard,
  SettingsCardFooter,
  SettingsCardHeader,
  SettingsDotChip,
} from "@/features/workspace/settings/SettingsPrimitives";
import { BillingCycleCard } from "@/features/workspace/settings/UsageTab";
import { useCreatePlatformBillingAccount } from "@/hooks/platform-admin/useCreatePlatformBillingAccount";
import { useGetPlatformBillingAccount } from "@/hooks/platform-admin/useGetPlatformBillingAccount";
import { usePlatformAdminSession } from "@/hooks/platform-admin/usePlatformAdminSession";
import { usePlatformBillingActions } from "@/hooks/platform-admin/usePlatformBillingActions";
import { useUpdatePlatformBillingAccount } from "@/hooks/platform-admin/useUpdatePlatformBillingAccount";
import { getErrorMessage } from "@/lib/api-error";
import type { PlatformBillingDetail, WorkspaceFreezesInput } from "@/types/billing";
import type { UpdatePlatformBillingAccountInput } from "@/types/platform-admin";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";

const DELETION_WINDOW_MS = 90 * 24 * 60 * 60 * 1000;

function FieldCell({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-[5px] border-b border-separator px-5 py-4 md:[&:nth-child(odd)]:border-r last:border-b-0 md:[&:nth-last-child(-n+2)]:border-b-0">
      <span className="text-label leading-4 text-muted-foreground">{label}</span>
      <div className="flex text-body-s leading-[18px] font-medium text-foreground tabular-nums">
        {children}
      </div>
      {hint ? (
        <span className="text-label leading-[14px] text-muted-foreground">{hint}</span>
      ) : null}
    </div>
  );
}

function OnOffChip({ enabled, on = "On", off = "Off" }: { enabled: boolean; on?: string; off?: string }) {
  return (
    <SettingsDotChip tone={enabled ? "success" : "neutral"}>
      {enabled ? on : off}
    </SettingsDotChip>
  );
}

function BillingUnavailable({ description }: { description: string }) {
  return (
    <SettingsCard>
      <EmptyState
        embedded
        icon={CreditCardIcon}
        title="No billing account yet"
        description={description}
      />
    </SettingsCard>
  );
}

function BillingLoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <ErrorState
      icon={AlertCircleIcon}
      title="Failed to load billing account"
      description={
        error
          ? getErrorMessage(error, "Please try again in a moment.")
          : "Billing is configured for this workspace, but no account details were returned."
      }
      onRetry={onRetry}
    />
  );
}

function PlatformBillingNotSetState({
  workspaceId,
  onAccountCreated,
}: {
  workspaceId: string;
  onAccountCreated: () => void;
}) {
  const createAccount = useCreatePlatformBillingAccount(workspaceId);

  return (
    <SettingsCard>
      <SettingsCardHeader
        title="Billing account"
        description="Create a billing account to configure limits, freezes, and Chargebee linking."
        aside={
          <Button
            className={PRIMARY_CTA_CLASS}
            disabled={createAccount.isPending}
            onClick={() => createAccount.mutate(undefined, { onSuccess: onAccountCreated })}
          >
            {createAccount.isPending ? (
              <Spinner />
            ) : (
              <Icon icon={PlusSignIcon} size={14} strokeWidth={2} />
            )}
            {createAccount.isPending ? "Creating account…" : "Create billing account"}
          </Button>
        }
      />
      <p className="px-5 py-4 text-body-s leading-5 text-muted-foreground">
        Creating an account lets you set usage limits, enable limit enforcement, and control freezes.
      </p>
    </SettingsCard>
  );
}

function usePlatformBillingSectionState(workspaceId: string, billingStatus = "not_set") {
  const [accountCreatedLocally, setAccountCreatedLocally] = useState(false);
  const hasAccount = billingStatus !== "not_set" || accountCreatedLocally;
  const query = useGetPlatformBillingAccount(workspaceId, { enabled: hasAccount });
  const isLoading = query.isLoading || (query.isFetching && !query.data);

  return { hasAccount, setAccountCreatedLocally, query, isLoading };
}

function BillingAccountCard({
  data,
  isPending,
  onSave,
}: {
  data: PlatformBillingDetail;
  isPending: boolean;
  onSave: (input: UpdatePlatformBillingAccountInput) => Promise<void>;
}) {
  const { account, summary } = data;
  const isDraft = account.status === "draft";

  return (
    <SettingsCard className="flex-1">
      <SettingsCardHeader
        title={
          <>
            Billing account
            {isDraft ? <SettingsDotChip tone="warning">Draft</SettingsDotChip> : null}
          </>
        }
        description="Subscription status, cadence, guardrails, and add-on configuration."
        aside={
          <DialogEditPlatformBillingAccount
            account={account}
            summary={summary}
            isPending={isPending}
            onSave={onSave}
          />
        }
      />

      {isDraft ? (
        <div className="flex items-center gap-2 border-b border-separator bg-warning-soft px-5 py-2.5 text-label leading-4 text-warning-strong dark:bg-warning/10">
          <Icon icon={AlertCircleIcon} size={14} strokeWidth={1.8} className="shrink-0" />
          This account is in draft. Switch to pilot or active and turn limit enforcement on when
          you&apos;re ready to apply usage guardrails.
        </div>
      ) : null}

      <div className="grid flex-1 grid-cols-1 md:grid-cols-2">
        <FieldCell label="Status">
          <PlatformBillingChip status={account.status} pastDue={account.pastDue} />
        </FieldCell>
        <FieldCell label="Billing cadence">
          <span className="capitalize">{account.billingCadence}</span>&nbsp;·&nbsp;{account.currency}
        </FieldCell>
        <FieldCell
          label="Billing period"
          hint={summary.period.source === "chargebee" ? "Chargebee subscription term" : "Internal billing period"}
        >
          {formatToLocalDate(summary.period.start)} – {formatToLocalDate(summary.period.end)}
        </FieldCell>
        <FieldCell
          label="Enforcement mode"
          hint={
            summary.enforcementMode === "block"
              ? "New usage is blocked at the limit"
              : "Admins are notified when over limit"
          }
        >
          {summary.enforcementMode === "block" ? "Block when over limit" : "Allow overage"}
        </FieldCell>
        <FieldCell label="Limit enforcement">
          <OnOffChip enabled={account.limitsEnabled} />
        </FieldCell>
        <FieldCell label="SSO add-on">
          <OnOffChip enabled={account.sso.enabled} on="Enabled" off="Disabled" />
        </FieldCell>
      </div>

      <SettingsCardFooter className="justify-start border-t border-separator text-label leading-4 text-muted-foreground">
        All account edits are written to the platform audit log.
      </SettingsCardFooter>
    </SettingsCard>
  );
}

function FreezeRow({
  label,
  description,
  value,
}: {
  label: string;
  description: string;
  value: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-[5px] border-b border-separator px-5 py-[15px] last:border-b-0">
      <div className="flex items-center justify-between gap-3">
        <span className="text-body-s leading-4 font-medium text-foreground">{label}</span>
        {value}
      </div>
      <p className="text-label leading-[17px] text-muted-foreground">{description}</p>
    </div>
  );
}

function WorkspaceFreezesCard({
  data,
  isPending,
  onSave,
}: {
  data: PlatformBillingDetail;
  isPending: boolean;
  onSave: (input: WorkspaceFreezesInput) => Promise<void>;
}) {
  const { freezes } = data;
  const deletionDeadline = freezes.endedAt
    ? new Date(new Date(freezes.endedAt).getTime() + DELETION_WINDOW_MS).toISOString()
    : null;
  const usageFrozen = freezes.usageFreeze.enabled;
  const accessFrozen = freezes.accessFreeze.enabled;
  const restriction =
    usageFrozen && accessFrozen
      ? "Usage and access are frozen for this workspace."
      : usageFrozen
        ? "Usage is frozen for this workspace."
        : accessFrozen
          ? "Access is frozen for this workspace."
          : null;
  const frozenChip = (enabled: boolean) => (
    <SettingsDotChip tone={enabled ? "destructive" : "neutral"}>
      {enabled ? "Frozen" : "Off"}
    </SettingsDotChip>
  );

  return (
    <SettingsCard className="lg:w-[420px] lg:shrink-0">
      <SettingsCardHeader
        title="Workspace freezes"
        description="Operator controls for suspension and offboarding."
        aside={
          <DialogEditPlatformWorkspaceFreezes
            workspaceId={data.account.workspaceId}
            subscriptionId={data.account.chargebee?.subscriptionId}
            freezes={freezes}
            isPending={isPending}
            onSave={onSave}
          />
        }
      />
      <div className="flex flex-1 flex-col">
        <FreezeRow
          label="Usage freeze"
          description="Blocks new invites, exports, and uploads while keeping read access open."
          value={frozenChip(usageFrozen)}
        />
        <FreezeRow
          label="Access freeze"
          description="Blocks all sign-ins and API usage. Use only for full suspension."
          value={frozenChip(accessFrozen)}
        />
        <FreezeRow
          label="Contract ended on"
          description={
            deletionDeadline
              ? `Delete workspace data by ${formatToLocalDate(deletionDeadline)}.`
              : "Set an end date when offboarding to start the 90-day deletion window."
          }
          value={
            <span className="text-body-s leading-4 font-medium text-foreground tabular-nums">
              {freezes.endedAt ? formatToLocalDate(freezes.endedAt) : "Active"}
            </span>
          }
        />
      </div>
      <SettingsCardFooter
        className={cn(
          "flex-wrap justify-between gap-2 border-t border-separator text-label leading-4 text-fg-secondary",
        )}
      >
        <span className={restriction ? "font-medium text-destructive" : undefined}>
          {restriction ?? (freezes.endedAt ? "Workspace access stops on the contract end date." : "No active restrictions on this workspace.")}
        </span>
        <Link href="?tab=offboarding" className="rounded-sm font-medium text-foreground underline-offset-2 hover:underline focus-visible:ring-2">
          Review offboarding
        </Link>
      </SettingsCardFooter>
    </SettingsCard>
  );
}

export function PlatformBillingOverviewSection({
  workspaceId,
  billingStatus,
}: {
  workspaceId: string;
  billingStatus?: string;
}) {
  const { hasAccount, setAccountCreatedLocally, query, isLoading } =
    usePlatformBillingSectionState(workspaceId, billingStatus);
  const updateAccount = useUpdatePlatformBillingAccount(workspaceId);
  const { updateFreezes } = usePlatformBillingActions(workspaceId);
  const role = usePlatformAdminSession().data?.role;
  const { data, error, refetch } = query;

  if (!hasAccount) {
    return (
      <PlatformBillingNotSetState
        workspaceId={workspaceId}
        onAccountCreated={() => setAccountCreatedLocally(true)}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 lg:flex-row">
        <Skeleton className="h-[372px] flex-1 rounded-xl" />
        <Skeleton className="h-[372px] rounded-xl lg:w-[420px]" />
      </div>
    );
  }

  if (!data) return <BillingLoadError error={error} onRetry={() => refetch()} />;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-stretch">
        <BillingAccountCard
          data={data}
          isPending={updateAccount.isPending}
          onSave={async (input) => {
            await updateAccount.mutateAsync(input);
          }}
        />
        <WorkspaceFreezesCard
          data={data}
          isPending={updateFreezes.isPending}
          onSave={async (input) => {
            await updateFreezes.mutateAsync(input);
          }}
        />
      </div>
      {data.account.chargebee?.subscriptionId || data.freezes.pause ? (
        <WorkspacePauseCard
          key={data.freezes.pause?.status ?? "active"}
          pause={data.freezes.pause ?? null}
          canManage={!!data.account.chargebee?.subscriptionId}
          actionPath={`/api/platform-admin/workspaces/${workspaceId}/pause`}
          endsAt={data.freezes.endedAt}
        />
      ) : null}
      {data.account.chargebee?.subscriptionId ? (
        <WorkspaceCancellationCard
          cancellation={data.freezes.cancellation ?? null}
          subscription={data.account.chargebee}
          canManage={role === "owner" || role === "operator"}
          staffActionPath={`/api/platform-admin/workspaces/${workspaceId}/cancellation`}
        />
      ) : null}
    </div>
  );
}

export function PlatformBillingUsageSection({
  workspaceId,
  billingStatus,
}: {
  workspaceId: string;
  billingStatus?: string;
}) {
  const { hasAccount, query, isLoading } = usePlatformBillingSectionState(workspaceId, billingStatus);
  const { createAdjustment } = usePlatformBillingActions(workspaceId);
  const { data, error, refetch } = query;

  if (!hasAccount) {
    return (
      <BillingUnavailable description="Create a billing account from the Overview tab to track seats, exports, and storage." />
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-[180px] w-full rounded-xl" />
        <Skeleton className="h-[140px] w-full rounded-xl" />
      </div>
    );
  }

  if (!data) return <BillingLoadError error={error} onRetry={() => refetch()} />;

  return (
    <div className="flex flex-col gap-5">
      <BillingCycleCard summary={data.summary} />
      <SettingsCard>
        <SettingsCardHeader
          title="Usage corrections"
          description="Correct recorded exports for the current billing period. Each adjustment is audited."
          aside={
            <DialogPlatformBillingOperations
              isAdjustmentPending={createAdjustment.isPending}
              onAdjustment={async (input) => {
                await createAdjustment.mutateAsync(input);
              }}
            />
          }
        />
        <SettingsCardFooter className="justify-between text-label leading-4 text-muted-foreground">
          Adjustments are recorded as usage events and synced to Chargebee.
          <Link
            href={`/platform-admin/workspaces/${workspaceId}/usage-events`}
            className="group/link inline-flex shrink-0 items-center gap-1 font-medium text-foreground transition-colors duration-150 ease-out hover:text-fg-secondary"
          >
            View usage events
            <Icon
              icon={ArrowRight01Icon}
              size={12}
              strokeWidth={2}
              className="motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out motion-safe:group-hover/link:translate-x-0.5"
            />
          </Link>
        </SettingsCardFooter>
      </SettingsCard>
    </div>
  );
}

export function PlatformBillingChargebeeTab({
  workspaceId,
  billingStatus,
}: {
  workspaceId: string;
  billingStatus?: string;
}) {
  const { hasAccount, query, isLoading } = usePlatformBillingSectionState(workspaceId, billingStatus);
  const { data, error, refetch } = query;

  if (!hasAccount) {
    return (
      <BillingUnavailable description="Create a billing account from the Overview tab before linking a Chargebee customer or subscription." />
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 lg:flex-row">
        <Skeleton className="h-[300px] flex-1 rounded-xl" />
        <Skeleton className="h-[300px] rounded-xl lg:w-[420px]" />
      </div>
    );
  }

  if (!data) return <BillingLoadError error={error} onRetry={() => refetch()} />;

  return (
    <PlatformChargebeeSection
      workspaceId={workspaceId}
      account={data.account}
      failedUsageEventSyncCount={data.failedUsageEventSyncCount}
    />
  );
}
