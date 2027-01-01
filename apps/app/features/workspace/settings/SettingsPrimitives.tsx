"use client";

import { type ReactNode, useEffect, useState } from "react";
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { toast } from "sonner";
import { NEUTRAL_BADGE_SURFACE } from "@/components/common/ProductStatusBadge";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import type { User } from "@/types/user";

export const SETTINGS_INPUT_CLASS =
  "h-9 rounded-sm border-border bg-card px-3 text-body-s shadow-none md:text-body-s read-only:bg-subtle read-only:text-muted-foreground read-only:focus-visible:ring-0 dark:bg-surface-2";

export const SETTINGS_BUTTON_CLASS =
  "h-8 gap-1.5 rounded-sm border-border bg-card px-3 text-label font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover [&_svg]:text-fg-secondary";

export const SETTINGS_FOOTER_BUTTON_CLASS =
  "h-8 rounded-sm px-3 text-label font-medium";

export const SETTINGS_SECTION_LABEL_CLASS =
  "text-caption leading-4 font-medium tracking-[0.06em] text-muted-foreground uppercase";

export function SettingsCard({
  className,
  role,
  children,
}: {
  className?: string;
  role?: string;
  children: ReactNode;
}) {
  return (
    <section
      role={role}
      className={cn(WORKSPACE_PANEL_CLASS, "flex min-w-0 flex-col", className)}
    >
      {children}
    </section>
  );
}

export function SettingsCardHeader({
  title,
  description,
  aside,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-separator px-5 py-4",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="flex min-w-0 items-center gap-2.5 text-body-m leading-5 font-semibold text-foreground">
          {title}
        </h2>
        {description ? (
          <p className="text-label leading-4 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {aside ? (
        <div className="flex shrink-0 items-center gap-2 text-label leading-4 text-muted-foreground">
          {aside}
        </div>
      ) : null}
    </div>
  );
}

export function SettingsFieldRow({
  label,
  description,
  htmlFor,
  children,
  className,
}: {
  label: ReactNode;
  description?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-b border-separator px-5 py-[15px] md:flex-row md:items-center md:gap-6",
        className,
      )}
    >
      <div className="flex shrink-0 flex-col gap-0.5 md:w-[210px]">
        <label
          htmlFor={htmlFor}
          className="flex items-center gap-2 text-body-s leading-4 font-medium text-foreground"
        >
          {label}
        </label>
        {description ? (
          <p className="text-label leading-4 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">{children}</div>
    </div>
  );
}

export function SettingsCardFooter({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mt-auto flex items-center justify-end gap-2 bg-subtle px-5 py-3 dark:bg-surface-2",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SettingsDetailRow({
  label,
  value,
}: {
  label: ReactNode;
  value: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 text-label leading-4">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-right font-medium text-foreground tabular-nums">
        {value}
      </dd>
    </div>
  );
}

export function SettingsCopyableId({ value }: { value: string | null }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!value) return <>—</>;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <span className="truncate">{value}</span>
      <button
        type="button"
        aria-label={copied ? "Copied" : `Copy ${value}`}
        onClick={copy}
        className={cn(
          "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-xs transition-colors hover:bg-surface-hover",
          copied ? "text-success" : "text-icon hover:text-foreground",
        )}
      >
        <Icon
          icon={copied ? Tick02Icon : Copy01Icon}
          size={12}
          strokeWidth={1.8}
        />
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </span>
  );
}

const DOT_TONES = {
  success: "bg-success",
  warning: "bg-warning",
  info: "bg-info",
  destructive: "bg-destructive",
  neutral: "bg-faint-foreground",
};

export type SettingsDotTone = keyof typeof DOT_TONES;

export function SettingsDotChip({
  tone,
  children,
  className,
}: {
  tone: SettingsDotTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-sm px-[9px] text-[11.5px] leading-[14px] font-medium whitespace-nowrap capitalize",
        NEUTRAL_BADGE_SURFACE,
        className,
      )}
    >
      <span
        aria-hidden
        className={cn("size-1.5 shrink-0 rounded-full", DOT_TONES[tone])}
      />
      {children}
    </span>
  );
}

export function SettingsChip({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-[5px] rounded-[5px] bg-muted px-[7px] text-[11.5px] leading-[14px] font-medium whitespace-nowrap text-foreground dark:bg-surface-3",
        className,
      )}
    >
      {children}
    </span>
  );
}

const USER_TYPE_LABELS = {
  admin: "Admin",
  user: "User",
  approver: "Approver",
};

export function getAccessRoleLabels({
  userType,
  isManager,
}: Pick<User, "userType" | "isManager">) {
  return [
    userType ? USER_TYPE_LABELS[userType] : null,
    isManager ? "Manager" : null,
  ].filter((label): label is string => Boolean(label));
}

export function SettingsRoleChips({
  userType,
  isManager,
  className,
}: Pick<User, "userType" | "isManager"> & { className?: string }) {
  const labels = getAccessRoleLabels({ userType, isManager });
  if (!labels.length) {
    return <span className="text-body-s text-faint-foreground">—</span>;
  }

  return (
    <span className={cn("flex min-w-0 items-center gap-[5px]", className)}>
      {labels.map((label) => (
        <SettingsChip key={label}>{label}</SettingsChip>
      ))}
    </span>
  );
}

export function SettingsMeter({
  percent,
  tone = "neutral",
  className,
}: {
  percent: number;
  tone?: "neutral" | "warning" | "destructive";
  className?: string;
}) {
  return (
    <div className={cn("h-[5px] w-full overflow-hidden rounded-full bg-muted dark:bg-surface-3", className)}>
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-300 ease-out",
          tone === "destructive"
            ? "bg-destructive"
            : tone === "warning"
              ? "bg-warning"
              : "bg-foreground",
        )}
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </div>
  );
}

export { getInitials } from "@/utils/getInitials";
