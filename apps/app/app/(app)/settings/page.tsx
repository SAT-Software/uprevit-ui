"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "react-oidc-context";
import { useTheme } from "next-themes";
import {
  Clock01Icon,
  CreditCardIcon,
  DashboardSquare01Icon,
  Moon02Icon,
  PreferenceHorizontalIcon,
  Settings02Icon,
  Sun01Icon,
  Timer01Icon,
  UserGroupIcon,
  UserIcon,
  UserShield01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import ProfileTab from "@/features/workspace/settings/ProfileTab";
import WorkspaceTab from "@/features/workspace/settings/WorkspaceTab";
import PreferencesTab from "@/features/workspace/settings/PreferencesTab";
import UsageTab, { getUsageAttention } from "@/features/workspace/settings/UsageTab";
import BillingTab from "@/features/workspace/settings/BillingTab";
import AdminsTab from "@/features/workspace/settings/AdminsTab";
import UsersTab from "@/features/workspace/settings/UsersTab";
import ActivityTab from "@/features/workspace/settings/ActivityTab";
import AdvancedTab from "@/features/workspace/settings/AdvancedTab";
import { InviteMembersDialog } from "@/features/workspace/settings/InviteMembersDialog";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { useGetAllUsersByWorkspace } from "@/hooks/user/useGetAllUsersByWorkspace";
import { useGetBillingChargebee } from "@/hooks/billing/useGetBillingChargebee";
import { useGetBillingSummary } from "@/hooks/billing/useGetBillingSummary";
import { ADMIN_USER_TYPE_FILTER } from "@/lib/user-list-config";
import { isInvoicePaymentDue } from "@/utils/billingFormat";

const LIST_QUERY_PARAMS = ["page", "limit", "sort", "order", "filters"];
const ADMIN_TABS = ["admins", "workspace", "preferences", "activity", "advanced"] as const;
const USAGE_TABS = ["usage"] as const;
const MANAGER_TABS = ["billing"] as const;
const OPEN_TABS = ["profile", "users"] as const;
const ALL_TABS = [...OPEN_TABS, ...ADMIN_TABS, ...USAGE_TABS, ...MANAGER_TABS];

function isTabIn(tabs: readonly string[], tab: string | null) {
  return tab !== null && tabs.includes(tab);
}

function SettingsThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const options: { value: "light" | "dark"; label: string; icon: IconSvgElement }[] = [
    { value: "light", label: "Light theme", icon: Sun01Icon },
    { value: "dark", label: "Dark theme", icon: Moon02Icon },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className="flex h-9 items-center gap-0.5 rounded-md border border-stroke-strong bg-card p-[3px] shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-edge-3 dark:bg-surface-2"
    >
      {options.map((option) => {
        const active = resolvedTheme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={option.label}
            onClick={() => setTheme(option.value)}
            className={cn(
              "flex size-7 cursor-pointer items-center justify-center rounded-tile transition-colors duration-150 ease-out",
              active
                ? "bg-surface-selected text-foreground"
                : "text-faint-foreground hover:text-foreground",
            )}
          >
            <Icon icon={option.icon} size={14} strokeWidth={1.8} />
          </button>
        );
      })}
    </div>
  );
}

type SettingsNavItem = {
  value: string;
  label: string;
  icon: IconSvgElement;
  count?: number;
  attention?: boolean;
};

function SettingsNav({
  groups,
  activeTab,
  onSelect,
}: {
  groups: { label: string; items: SettingsNavItem[] }[];
  activeTab: string;
  onSelect: (value: string) => void;
}) {
  return (
    <nav
      aria-label="Settings sections"
      className="flex w-full shrink-0 flex-col lg:w-[224px]"
    >
      {groups.map((group) => (
        <div
          key={group.label}
          className="flex flex-col gap-px pt-2.5 first:pt-0"
        >
          <div className="flex h-[26px] items-center px-2">
            <span className="text-caption leading-4 font-medium text-muted-foreground">
              {group.label}
            </span>
          </div>
          {group.items.map((item) => {
            const active = activeTab === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => onSelect(item.value)}
                className={cn(
                  "flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-body-s leading-4 font-medium transition-colors duration-150 ease-out",
                  active
                    ? "bg-surface-selected text-foreground"
                    : "text-fg-secondary hover:bg-surface-hover hover:text-foreground",
                )}
              >
                <Icon
                  icon={item.icon}
                  size={16}
                  strokeWidth={2}
                  className={active ? "text-foreground" : "text-icon"}
                />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {typeof item.count === "number" ? (
                  <span className="text-label leading-4 text-muted-foreground tabular-nums">
                    {item.count}
                  </span>
                ) : null}
                {item.attention ? (
                  <span
                    aria-label="Needs attention"
                    className="size-1.5 shrink-0 rounded-full bg-warning"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function SettingsPage() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { isAdmin, isManager, canManageBilling } = useWorkspaceAccess();
  const canOpenTab = (value: string | null) =>
    isTabIn(ALL_TABS, value) &&
    (!isTabIn(ADMIN_TABS, value) || isAdmin) &&
    (!isTabIn(USAGE_TABS, value) || canManageBilling) &&
    (!isTabIn(MANAGER_TABS, value) || isManager);
  const tabAllowed = canOpenTab(tab);
  const activeTab = tab && tabAllowed ? tab : "profile";
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const [syncedActiveTab, setSyncedActiveTab] = useState(activeTab);

  if (activeTab !== syncedActiveTab) {
    setSyncedActiveTab(activeTab);
    setPendingTab(null);
  }

  const tabValue = pendingTab ?? activeTab;

  const { data: membersData } = useGetAllUsersByWorkspace({ page: 1, limit: 1 });
  const { data: adminsData } = useGetAllUsersByWorkspace({
    page: 1,
    limit: 1,
    filters: [ADMIN_USER_TYPE_FILTER],
  });
  const { data: billingSummary } = useGetBillingSummary({
    enabled: canManageBilling,
  });
  const { data: billingChargebee } = useGetBillingChargebee({
    enabled: isManager,
  });
  const membersCount = membersData?.result?.pagination?.totalCount;
  const adminsCount = adminsData?.result?.pagination?.totalCount;
  const usageAttention = billingSummary
    ? getUsageAttention(billingSummary).length > 0
    : false;
  const billingAttention = billingChargebee
    ? billingChargebee.account.pastDue ||
      billingChargebee.dueInvoices.some(isInvoicePaymentDue)
    : false;

  useEffect(() => {
    if (auth.isLoading || !auth.isAuthenticated || !tab || tabAllowed) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    for (const key of LIST_QUERY_PARAMS) {
      params.delete(key);
    }
    params.set("tab", "profile");
    router.replace(`${pathname}?${params.toString()}`);
  }, [
    auth.isAuthenticated,
    auth.isLoading,
    pathname,
    tab,
    tabAllowed,
    router,
    searchParams,
  ]);

  const handleTabChange = (value: string) => {
    if (!canOpenTab(value)) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    for (const key of LIST_QUERY_PARAMS) {
      params.delete(key);
    }
    setPendingTab(value);
    params.set("tab", value);
    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname);
  };

  const groups: { label: string; items: SettingsNavItem[] }[] = [
    {
      label: "Account",
      items: [{ value: "profile", label: "Profile", icon: UserIcon }],
    },
    {
      label: "Organization",
      items: [
        {
          value: "workspace",
          label: "Workspace",
          icon: DashboardSquare01Icon,
        },
        {
          value: "preferences",
          label: "Preferences",
          icon: PreferenceHorizontalIcon,
        },
        { value: "advanced", label: "Advanced", icon: Settings02Icon },
      ],
    },
    {
      label: "Access",
      items: [
        {
          value: "users",
          label: "Users",
          icon: UserGroupIcon,
          count: membersCount,
        },
        {
          value: "admins",
          label: "Admins",
          icon: UserShield01Icon,
          count: adminsCount,
        },
      ],
    },
    {
      label: "Monitoring",
      items: [
        { value: "activity", label: "Activity", icon: Clock01Icon },
        {
          value: "usage",
          label: "Usage",
          icon: Timer01Icon,
          attention: usageAttention,
        },
      ],
    },
    {
      label: "Billing",
      items: [
        {
          value: "billing",
          label: "Billing",
          icon: CreditCardIcon,
          attention: billingAttention,
        },
      ],
    },
  ]
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canOpenTab(item.value)),
    }))
    .filter((group) => group.items.length > 0);

  const renderTab = () => {
    switch (activeTab) {
      case "profile":
        return <ProfileTab />;
      case "workspace":
        return <WorkspaceTab />;
      case "preferences":
        return <PreferencesTab />;
      case "users":
        return <UsersTab />;
      case "admins":
        return <AdminsTab />;
      case "activity":
        return <ActivityTab />;
      case "usage":
        return <UsageTab />;
      case "billing":
        return <BillingTab />;
      case "advanced":
        return <AdvancedTab />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <header className="relative flex shrink-0 flex-col overflow-hidden border-b border-separator">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div className="relative flex flex-col gap-4 px-5 pt-5 pb-4 md:flex-row md:items-end md:justify-between md:gap-8">
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="font-ui text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
              Settings
            </h1>
            <p className="text-[15px] leading-[22px] text-muted-foreground">
              Manage your profile, workspace preferences, team access, audit
              activity, usage, and billing.
            </p>
          </div>

          <div className="relative flex shrink-0 items-center gap-2">
            {activeTab === "users" ? <InviteMembersDialog /> : null}
            <SettingsThemeSwitch />
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex w-full flex-col gap-5 p-5 lg:flex-row lg:items-start">
          <SettingsNav
            groups={groups}
            activeTab={tabValue}
            onSelect={handleTabChange}
          />
          <div className="w-full min-w-0 max-w-[908px] flex-1">
            {renderTab()}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
