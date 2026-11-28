import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import Link from "next/link";

export const DASHBOARD_PANEL_CLASS =
  "overflow-hidden rounded-xl bg-card shadow-[0_0_0_1px_var(--stroke-primary),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--edge-2),0_1px_2px_rgb(0_0_0/0.4)]";

export function DashboardPanel({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn(DASHBOARD_PANEL_CLASS, "flex flex-col", className)}>
      {children}
    </section>
  );
}

export function DashboardViewAllLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="group flex h-7 items-center gap-1 rounded-md px-2 text-label font-medium text-muted-foreground outline-none transition-colors duration-150 ease-out hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      View all
      <Icon
        icon={ArrowUpRight01Icon}
        size={12}
        strokeWidth={2}
        className="text-icon transition-colors duration-150 ease-out group-hover:text-foreground"
      />
    </Link>
  );
}

export function DashboardPanelHeader({
  title,
  children,
  className,
}: {
  title: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-11 shrink-0 items-center justify-between gap-2 border-b border-separator pr-2 pl-4",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="truncate text-body-m leading-[18px] font-medium text-foreground">
          {title}
        </h2>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">{children}</div>
    </div>
  );
}
