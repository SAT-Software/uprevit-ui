import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import type { ReactNode } from "react";

export const PRODUCT_CARD_ACTION_CLASS =
  "h-[30px] gap-1.5 rounded-[7px] border-border bg-card px-[11px] text-[12.5px] leading-4 font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover [&_svg]:text-fg-secondary";

export const PRODUCT_CARD_PRIMARY_CLASS =
  "h-[30px] gap-1.5 rounded-[7px] px-3 text-[12.5px] leading-4 font-medium shadow-[0_1px_2px_rgb(127_34_254/0.2)] hover:bg-primary-hover dark:[&_svg]:text-primary-foreground";

export const PRODUCT_CARD_HEADER_CLASS =
  "flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-separator px-[18px]";

export const PRODUCT_CARD_TITLE_CLASS =
  "font-sans text-[15px] leading-5 font-medium text-foreground";

export function ProductPageHeader({
  title,
  description,
  actions,
  className,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <header
      className={cn(
        "relative shrink-0 overflow-hidden border-b border-separator px-5 pt-5 pb-4",
        className,
      )}
    >
      <div
        aria-hidden
        className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
      />
      <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
        <div className="flex min-w-0 flex-col gap-[5px]">
          <h1 className="font-sans text-h3 leading-[34px] font-medium tracking-[-0.03em] text-foreground">
            {title}
          </h1>
          {description ? (
            <p className="text-[14.5px] leading-5 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        ) : null}
      </div>
      {children}
    </header>
  );
}

export const PRODUCT_ICON_ACTION_CLASS =
  "size-6 rounded-sm border-stroke-primary bg-card text-muted-foreground shadow-none hover:bg-surface-hover hover:text-foreground";

export function ProductRedlineBanner({
  isLoading,
  changeCount,
  section,
}: {
  isLoading?: boolean;
  changeCount?: number;
  section: string;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-separator bg-warning-soft px-5 py-2 text-body-s">
      <span className="font-medium text-warning-strong">
        {isLoading
          ? "Loading changes…"
          : changeCount === undefined
            ? `Redline View: ${section}`
            : `Redline View: ${changeCount} changes in ${section}`}
      </span>
      <span className="text-label text-muted-foreground">
        (comparing with previous version)
      </span>
    </div>
  );
}

export function ProductCardEmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: IconSvgElement;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-[193px] w-full flex-col items-center justify-center gap-2.5 p-5 text-center">
      <div className="flex size-[38px] shrink-0 items-center justify-center rounded-full border border-stroke-primary bg-muted">
        <Icon icon={icon} size={18} strokeWidth={1.6} className="text-icon" />
      </div>
      <div className="flex flex-col items-center gap-[3px]">
        <p className="font-sans text-body-m leading-5 font-semibold tracking-[-0.01em] text-foreground">
          {title}
        </p>
        <p className="max-w-[380px] text-[12.5px] leading-[18px] text-muted-foreground">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

export const PRODUCT_TABLE_HEAD_ROW_CLASS =
  "border-b-0 hover:bg-transparent";

export const PRODUCT_TABLE_HEADER_CLASS = "border-y border-separator bg-muted/60";

export const PRODUCT_TABLE_HEAD_CLASS = "h-9 px-3 py-0 first:pl-4 last:pr-4";

export const PRODUCT_TABLE_ROW_CLASS =
  "h-[58px] border-b border-separator transition-colors duration-150 ease-out hover:bg-surface-hover";

export const PRODUCT_TABLE_CELL_CLASS = "px-3 py-2 first:pl-4 last:pr-4";

export const PRODUCT_TABLE_TOOLBAR_CLASS =
  "flex h-12 shrink-0 items-center justify-between gap-2 px-3";

export function ProductChip({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[5px] border border-stroke-primary bg-muted px-1.5 py-0.5 text-[10.5px] leading-[14px] text-foreground/80 uppercase",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ProductCodeChip({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border border-stroke-primary bg-muted px-[7px] py-0.5 text-[11.5px] leading-[14px] text-foreground tabular-nums",
        className,
      )}
    >
      {children}
    </span>
  );
}

export const PRODUCT_TABS_LIST_CLASS =
  "flex w-full shrink-0 justify-start gap-[22px] overflow-x-auto px-5 pt-3 shadow-[inset_0_-1px_0_var(--color-separator)] group-data-[orientation=horizontal]/tabs:h-auto";

export function ProductTabLabel({ children }: { children: ReactNode }) {
  return (
    <span className="inline-grid">
      <span aria-hidden className="invisible col-start-1 row-start-1 h-0 font-medium">
        {children}
      </span>
      <span className="col-start-1 row-start-1">{children}</span>
    </span>
  );
}

export const PRODUCT_TABS_TRIGGER_CLASS =
  "text-[13px] leading-4 font-normal group-data-[variant=line]/tabs-list:h-auto group-data-[variant=line]/tabs-list:rounded-none group-data-[variant=line]/tabs-list:px-0 group-data-[variant=line]/tabs-list:pb-2.5 group-data-[variant=line]/tabs-list:text-muted-foreground hover:group-data-[variant=line]/tabs-list:text-foreground group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent group-data-[variant=line]/tabs-list:data-[state=active]:font-medium dark:group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent group-data-[variant=line]/tabs-list:after:bottom-0 group-data-[variant=line]/tabs-list:after:rounded-none";

export const PRODUCT_TAB_COUNT_CLASS =
  "inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-sm bg-muted px-1 font-mono text-[10.5px] leading-none font-medium text-muted-foreground tabular-nums";
