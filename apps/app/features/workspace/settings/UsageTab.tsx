"use client";

import { useId, useState } from "react";
import { AlertCircleIcon, TimeSetting03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Input } from "@uprevit/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { ErrorState } from "@/components/common/ErrorState";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { useGetBillingSummary } from "@/hooks/billing/useGetBillingSummary";
import { useGetWorkspacePause } from "@/hooks/billing/useWorkspacePause";
import { useUpdateBillingPreferences } from "@/hooks/billing/useUpdateBillingPreferences";
import type {
  EnforcementMode,
  LimitStatusMetric,
  WorkspaceBillingSummary,
} from "@/types/billing";
import { getBillingStatusLabel, getBillingStatusTone } from "@/utils/billingStatusDisplay";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";
import { formatUploadVolumeDisplay } from "@/utils/formatUploadVolume";
import {
  SETTINGS_FOOTER_BUTTON_CLASS,
  SETTINGS_INPUT_CLASS,
  SettingsCard,
  SettingsCardFooter,
  SettingsCardHeader,
  SettingsDotChip,
  SettingsFieldRow,
  SettingsMeter,
} from "./SettingsPrimitives";

const NEAR_LIMIT_PERCENT = 80;
const DAY_MS = 24 * 60 * 60 * 1000;

const METRICS = [
  { key: "seats", label: "Full seats", unit: "seats" },
  { key: "approverSeats", label: "Approver seats", unit: "seats" },
  { key: "exports", label: "Monthly exports", unit: "exports" },
  { key: "uploadGb", label: "Storage", unit: "GB" },
] as const;

const ENFORCEMENT_LABELS: Record<EnforcementMode, string> = {
  overage: "Allow overage — notify admins",
  block: "Block when over limit",
};

function percentOf(metric: LimitStatusMetric) {
  return metric.limit > 0 ? Math.round((metric.used / metric.limit) * 100) : 0;
}

export function getUsageAttention(summary: WorkspaceBillingSummary) {
  return METRICS.map((item) => ({
    ...item,
    metric: summary.limitStatus[item.key],
    percent: percentOf(summary.limitStatus[item.key]),
  })).filter(
    ({ metric, percent }) =>
      metric.overLimit || (metric.limit > 0 && percent >= NEAR_LIMIT_PERCENT),
  );
}

function formatAmount(value: number) {
  return Number.isInteger(value)
    ? value.toLocaleString()
    : value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function UsageAlert({ summary }: { summary: WorkspaceBillingSummary }) {
  const attention = getUsageAttention(summary).sort(
    (a, b) => b.percent - a.percent,
  );
  const top = attention[0];
  if (!top) return null;

  const remaining = Math.max(top.metric.limit - top.metric.used, 0);
  const periodEnd = formatToLocalDate(summary.period.end);

  return (
    <SettingsCard className="flex-row flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3.5">
      <SettingsDotChip tone={top.metric.overLimit ? "destructive" : "warning"}>
        {top.metric.overLimit ? "Over limit" : "Near limit"}
      </SettingsDotChip>
      <span className="text-body-s leading-4 font-semibold text-foreground">
        {top.label} {top.key === "uploadGb" ? "is" : "are"}{" "}
        {top.metric.overLimit ? "over the limit" : `at ${top.percent}%`}
      </span>
      <span className="text-label leading-4 text-muted-foreground tabular-nums">
        {formatAmount(top.metric.used)} of {formatAmount(top.metric.limit)} used
        {top.metric.overLimit
          ? ""
          : top.key === "uploadGb"
            ? ` · ${formatAmount(remaining)} GB remaining`
            : ` · ${formatAmount(remaining)} remaining before ${periodEnd}`}
      </span>
    </SettingsCard>
  );
}

function FreezeNotice({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="flex items-center gap-2.5 rounded-xl border border-warning/30 bg-warning-soft px-5 py-3.5 text-body-s text-warning-strong dark:bg-warning/10"
    >
      <Icon icon={AlertCircleIcon} size={15} strokeWidth={1.8} className="shrink-0" />
      {message}
    </div>
  );
}

function UsageMetricCell({
  label,
  metric,
  value,
  unit,
  footer,
}: {
  label: string;
  metric: LimitStatusMetric;
  value: string;
  unit: string;
  footer: string;
}) {
  const percent = percentOf(metric);
  const tone = metric.overLimit
    ? "destructive"
    : percent >= NEAR_LIMIT_PERCENT
      ? "warning"
      : "neutral";
  const toneText =
    tone === "destructive"
      ? "text-destructive"
      : tone === "warning"
        ? "text-warning-strong"
        : undefined;

  return (
    <div className="flex min-w-0 flex-col gap-2.5 border-r border-separator px-5 py-4 last:border-r-0">
      <div className="flex items-center justify-between gap-2 text-label leading-4">
        <span className="text-muted-foreground">{label}</span>
        <span className={cn("font-medium text-foreground tabular-nums", toneText)}>
          {percent}%
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-ui text-[22px] leading-7 font-semibold tracking-[-0.025em] text-foreground tabular-nums">
          {value}
        </span>
        <span className="text-body-s leading-4 text-muted-foreground tabular-nums">
          / {formatAmount(metric.limit)} {unit}
        </span>
      </div>
      <SettingsMeter percent={percent} tone={tone} />
      <span className={cn("text-label leading-4 text-muted-foreground tabular-nums", toneText)}>
        {footer}
      </span>
    </div>
  );
}

export function BillingCycleProgress({
  start,
  end,
  className,
}: {
  start: string;
  end: string;
  className?: string;
}) {
  const [now] = useState(() => Date.now());
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const startMs = new Date(start).getTime();
  const endMs = new Date(end).getTime();

  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
    return null;
  }

  const totalDays = Math.max(Math.round((endMs - startMs) / DAY_MS), 1);
  const elapsedDays = Math.min(
    Math.max(Math.ceil((now - startMs) / DAY_MS), 1),
    totalDays,
  );

  const percent = (elapsedDays / totalDays) * 100;
  const radius = 15;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - percent / 100);
  const label = `Billing cycle: ${formatToLocalDate(start)} – ${formatToLocalDate(end)}. Day ${elapsedDays} of ${totalDays}.`;

  return (
    <Tooltip open={tooltipOpen} onOpenChange={setTooltipOpen}>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={() => setTooltipOpen((open) => !open)}
          className={cn(
            "group relative flex size-9 shrink-0 cursor-default items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring",
            className,
          )}
        >
          <svg
            viewBox="0 0 36 36"
            className="size-9 -rotate-90"
            aria-hidden
          >
            <circle
              cx="18"
              cy="18"
              r={radius}
              fill="none"
              strokeWidth="3"
              className="stroke-muted dark:stroke-surface-3"
            />
            <circle
              cx="18"
              cy="18"
              r={radius}
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="stroke-foreground transition-[stroke-dashoffset] duration-500 ease-out"
            />
          </svg>
          <Icon
            icon={TimeSetting03Icon}
            size={14}
            strokeWidth={1.8}
            className="absolute text-icon transition-colors duration-150 ease-out group-hover:text-foreground group-focus-visible:text-foreground"
          />
        </button>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        align="end"
        className="flex-col items-start gap-0.5"
      >
        <span>
          {formatToLocalDate(start)} – {formatToLocalDate(end)}
        </span>
        <span className="text-background/70">
          Day {elapsedDays} of {totalDays}
        </span>
      </TooltipContent>
    </Tooltip>
  );
}

export function BillingCycleCard({ summary }: { summary: WorkspaceBillingSummary }) {
  const { limitStatus, usage } = summary;
  const uploadVolume = formatUploadVolumeDisplay(usage.uploadBytes, usage.uploadGb);
  const remainingLabel = (metric: LimitStatusMetric, noun: string) =>
    metric.overLimit
      ? `${formatAmount(metric.used - metric.limit)} over limit`
      : `${formatAmount(Math.max(metric.limit - metric.used, 0))} ${noun}`;
  const statusLabel = getBillingStatusLabel(
    summary.account.status,
    summary.account.pastDue,
  );

  return (
    <SettingsCard>
      <header className="flex items-center justify-between gap-3 border-b border-separator px-5 py-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <h2 className="text-body-m leading-5 font-semibold text-foreground">
            Current billing cycle
          </h2>
          <SettingsDotChip
            tone={getBillingStatusTone(summary.account.status, summary.account.pastDue)}
          >
            {statusLabel}
          </SettingsDotChip>
        </div>
        <BillingCycleProgress
          start={summary.period.start}
          end={summary.period.end}
        />
      </header>
      <div className="overflow-x-auto">
        <div className="grid min-w-[680px] grid-cols-4">
        <UsageMetricCell
          label="Full seats"
          metric={limitStatus.seats}
          value={formatAmount(limitStatus.seats.used)}
          unit="seats"
          footer={remainingLabel(limitStatus.seats, "available")}
        />
        <UsageMetricCell
          label="Approver seats"
          metric={limitStatus.approverSeats}
          value={formatAmount(limitStatus.approverSeats.used)}
          unit="seats"
          footer={remainingLabel(limitStatus.approverSeats, "available")}
        />
        <UsageMetricCell
          label="Monthly exports"
          metric={limitStatus.exports}
          value={formatAmount(limitStatus.exports.used)}
          unit="exports"
          footer={remainingLabel(limitStatus.exports, "remaining")}
        />
        <UsageMetricCell
          label="Storage"
          metric={limitStatus.uploadGb}
          value={uploadVolume.primary}
          unit="GB"
          footer={`${uploadVolume.secondary} stored`}
        />
        </div>
      </div>
    </SettingsCard>
  );
}

function LimitEnforcementCard({
  summary,
  readOnly,
  onSaved,
}: {
  summary: WorkspaceBillingSummary;
  readOnly: boolean;
  onSaved: () => Promise<unknown>;
}) {
  const id = useId();
  const updatePreferences = useUpdateBillingPreferences();
  const [enforcementMode, setEnforcementMode] = useState(summary.enforcementMode);
  const [exportsLimit, setExportsLimit] = useState(String(summary.usageLimits.exports));
  const [uploadGbLimit, setUploadGbLimit] = useState(String(summary.usageLimits.uploadGb));

  const parsedExports = Number(exportsLimit.trim());
  const parsedUploadGb = Number(uploadGbLimit.trim());
  const limitsValid =
    exportsLimit.trim() !== "" &&
    uploadGbLimit.trim() !== "" &&
    Number.isInteger(parsedExports) &&
    parsedExports >= 0 &&
    Number.isFinite(parsedUploadGb) &&
    parsedUploadGb >= 0;
  const dirty =
    enforcementMode !== summary.enforcementMode ||
    parsedExports !== summary.usageLimits.exports ||
    parsedUploadGb !== summary.usageLimits.uploadGb;
  const isSaving = updatePreferences.isPending;

  const savePreferences = () => {
    if (!limitsValid) return;
    updatePreferences.mutate(
      { enforcementMode, exports: parsedExports, uploadGb: parsedUploadGb },
      { onSuccess: () => onSaved() },
    );
  };

  return (
    <SettingsCard className="flex-1">
      <SettingsCardHeader
        title="Limit enforcement"
        description="Set limits for monthly exports and total workspace storage."
      />
      <SettingsFieldRow
        label="Enforcement mode"
        description="Notify admins on overage or block when over limit."
        htmlFor={`${id}-mode`}
      >
        <Select
          value={enforcementMode}
          onValueChange={(value) => setEnforcementMode(value as EnforcementMode)}
          disabled={readOnly || isSaving}
        >
          <SelectTrigger
            id={`${id}-mode`}
            className="h-9 w-full rounded-sm border-border text-body-s md:w-[380px]"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(ENFORCEMENT_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsFieldRow>
      <SettingsFieldRow
        label="Usage limits"
        description="Export counts reset monthly. Stored files continue to count across billing cycles."
        htmlFor={`${id}-exports`}
        className="border-b-0 md:items-start"
      >
        <div className="flex w-full flex-wrap items-start gap-2.5">
          {[
            {
              id: `${id}-exports`,
              label: "Export limit",
              suffix: "exports / mo",
              value: exportsLimit,
              step: 1,
              onChange: setExportsLimit,
            },
            {
              id: `${id}-upload`,
              label: "Storage limit",
              suffix: "GB",
              value: uploadGbLimit,
              step: 0.1,
              onChange: setUploadGbLimit,
            },
          ].map((field) => (
            <div key={field.id} className="flex w-full flex-col gap-1 sm:w-[180px]">
              <label
                htmlFor={field.id}
                className="text-caption leading-[14px] text-muted-foreground"
              >
                {field.label}
              </label>
              <div className="relative">
                <Input
                  id={field.id}
                  type="number"
                  min={0}
                  step={field.step}
                  aria-label={field.label}
                  value={field.value}
                  disabled={readOnly || isSaving}
                  onChange={(event) => field.onChange(event.target.value)}
                  className={cn(SETTINGS_INPUT_CLASS, "pr-[84px] tabular-nums")}
                />
                <span className="pointer-events-none absolute top-1/2 right-[10px] -translate-y-1/2 text-caption leading-[14px] text-muted-foreground">
                  {field.suffix}
                </span>
              </div>
            </div>
          ))}
        </div>
        {!limitsValid ? (
          <p className="text-label text-destructive">
            Enter a whole number of exports and a non-negative storage limit.
          </p>
        ) : null}
      </SettingsFieldRow>
      <SettingsCardFooter className="justify-between border-t border-separator">
        <span className="text-label leading-4 text-muted-foreground">
          Seat limits come from your subscription.
        </span>
        <Button
          type="button"
          onClick={savePreferences}
          disabled={readOnly || !dirty || !limitsValid || isSaving}
          className={cn(PRIMARY_CTA_CLASS, SETTINGS_FOOTER_BUTTON_CLASS)}
        >
          {isSaving ? <Spinner className="size-3.5" /> : null}
          {isSaving ? "Saving…" : "Save preferences"}
        </Button>
      </SettingsCardFooter>
    </SettingsCard>
  );
}

function SsoCard({ enabled }: { enabled: boolean }) {
  return (
    <SettingsCard>
      <SettingsCardHeader
        title="SSO add-on"
        description="Single sign-on for workspace authentication."
        aside={
          <SettingsDotChip tone={enabled ? "success" : "neutral"}>
            {enabled ? "Enabled" : "Not included"}
          </SettingsDotChip>
        }
      />
      <p className="px-5 py-4 text-body-s leading-5 text-muted-foreground">
        {enabled
          ? "Members sign in through your identity provider, so workspace access follows your company accounts."
          : "SSO is available by arrangement. Contact Uprevit support to confirm setup before adding it."}
      </p>
      <SettingsCardFooter className="justify-start border-t border-separator">
        <span className="text-label leading-4 text-muted-foreground">
          Managed through your subscription plan.
        </span>
      </SettingsCardFooter>
    </SettingsCard>
  );
}

function UsageTab() {
  const { data, isPending, isError, error, refetch } = useGetBillingSummary();
  const pauseQuery = useGetWorkspacePause();
  const pauseData = pauseQuery.data;
  const [formKey, setFormKey] = useState(0);

  if (isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-14 rounded-xl" />
        <Skeleton className="h-52 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-44 rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    const message = error instanceof Error ? error.message.toLowerCase() : "";
    if (message.includes("workspace access is frozen")) {
      return <FreezeNotice message="Workspace access is frozen by a platform operator." />;
    }
    if (message.includes("workspace usage is frozen")) {
      return (
        <FreezeNotice message="Workspace usage is frozen. Invites, exports, and uploads are blocked." />
      );
    }
    return (
      <ErrorState
        icon={AlertCircleIcon}
        title="Failed to load usage information"
        description="Something went wrong while fetching your usage for this period."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {data.freezes?.accessFreeze.enabled ? (
        <FreezeNotice message="Workspace access is frozen by a platform operator." />
      ) : data.freezes?.usageFreeze.enabled ? (
        <FreezeNotice message="Workspace usage is frozen. Invites, exports, and uploads are blocked." />
      ) : null}
      <UsageAlert summary={data} />
      <BillingCycleCard summary={data} />
      <LimitEnforcementCard
        key={formKey}
        summary={data}
        readOnly={!pauseQuery.isSuccess || pauseData?.pause?.status === "paused" || pauseData?.pause?.status === "resuming"}
        onSaved={async () => {
          await refetch();
          setFormKey((key) => key + 1);
        }}
      />
      <SsoCard enabled={data.addOns.ssoEnabled} />
    </div>
  );
}

export default UsageTab;
