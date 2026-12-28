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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@uprevit/ui/components/ui/tabs";
import { cn } from "@uprevit/ui/lib/utils";
import {
  PRODUCT_TAB_COUNT_CLASS,
  PRODUCT_TABS_TRIGGER_CLASS,
  ProductTabLabel,
} from "@/features/workspace/products/product/ProductTabPrimitives";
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

const HEADER_TAB_TRIGGER_CLASS = cn(
  PRODUCT_TABS_TRIGGER_CLASS,
  "h-[42px] gap-1.5 border-0 group-data-[orientation=horizontal]/tabs:after:bottom-0 group-data-[variant=line]/tabs-list:h-[42px] group-data-[variant=line]/tabs-list:px-[2px] group-data-[variant=line]/tabs-list:pb-0 group-data-[variant=line]/tabs-list:after:bottom-0",
);

const TAB_COUNT_CLASS = cn(PRODUCT_TAB_COUNT_CLASS, "font-sans");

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
              "flex size-7 cursor-pointer items-center justify-center rounded-sm transition-colors duration-150 ease-out",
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

function SettingsTab({
  value,
  icon,
  label,
  count,
  attention,
}: {
  value: string;
  icon: IconSvgElement;
  label: string;
  count?: number;
  attention?: boolean;
}) {
  return (
    <TabsTrigger value={value} className={HEADER_TAB_TRIGGER_CLASS}>
      <Icon icon={icon} size={14} strokeWidth={1.7} />
      <ProductTabLabel>{label}</ProductTabLabel>
      {typeof count === "number" ? (
        <span className={TAB_COUNT_CLASS}>{count}</span>
      ) : null}
      {attention ? (
        <span aria-label="Needs attention" className="size-1.5 shrink-0 rounded-full bg-warning" />
      ) : null}
    </TabsTrigger>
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
      billingChargebee.invoices.some(isInvoicePaymentDue)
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

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <Tabs
        value={tabValue}
        onValueChange={handleTabChange}
        className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden"
      >
        <header className="relative flex shrink-0 flex-col overflow-hidden shadow-[inset_0_-1px_0_var(--color-separator)]">
          <div
            aria-hidden
            className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
          />

          <div className="relative flex flex-col gap-4 px-5 pt-5 pb-3.5 md:flex-row md:items-end md:justify-between md:gap-8">
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="font-sans text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
                Settings
              </h1>
              <p className="text-[15px] leading-[22px] text-muted-foreground">
                Manage your profile, workspace preferences, team access, audit
                activity, usage, and billing.
              </p>
            </div>

            <div className="relative flex shrink-0 items-center gap-2">
              <SettingsThemeSwitch />
              {activeTab === "users" ? <InviteMembersDialog /> : null}
            </div>
          </div>

          <div className="relative flex items-center overflow-x-auto px-5">
            <TabsList
              variant="line"
              className="h-[42px] shrink-0 justify-start gap-5 bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-[42px]"
            >
              <SettingsTab value="profile" icon={UserIcon} label="Profile" />
              {isAdmin ? (
                <SettingsTab
                  value="workspace"
                  icon={DashboardSquare01Icon}
                  label="Workspace"
                />
              ) : null}
              {isAdmin ? (
                <SettingsTab
                  value="preferences"
                  icon={PreferenceHorizontalIcon}
                  label="Preferences"
                />
              ) : null}
              <SettingsTab
                value="users"
                icon={UserGroupIcon}
                label="Users"
                count={membersCount}
              />
              {isAdmin ? (
                <SettingsTab
                  value="admins"
                  icon={UserShield01Icon}
                  label="Admins"
                  count={adminsCount}
                />
              ) : null}
              {isAdmin ? (
                <SettingsTab value="activity" icon={Clock01Icon} label="Activity" />
              ) : null}
              {canManageBilling ? (
                <SettingsTab
                  value="usage"
                  icon={Timer01Icon}
                  label="Usage"
                  attention={usageAttention}
                />
              ) : null}
              {isManager ? (
                <SettingsTab
                  value="billing"
                  icon={CreditCardIcon}
                  label="Billing"
                  attention={billingAttention}
                />
              ) : null}
              {isAdmin ? (
                <SettingsTab value="advanced" icon={Settings02Icon} label="Advanced" />
              ) : null}
            </TabsList>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <TabsContent value="profile" className="mt-0">
            {activeTab === "profile" && <ProfileTab />}
          </TabsContent>
          <TabsContent value="workspace" className="mt-0">
            {activeTab === "workspace" && <WorkspaceTab />}
          </TabsContent>
          <TabsContent value="preferences" className="mt-0">
            {activeTab === "preferences" && <PreferencesTab />}
          </TabsContent>
          <TabsContent value="users" className="mt-0">
            {activeTab === "users" && <UsersTab />}
          </TabsContent>
          <TabsContent value="admins" className="mt-0">
            {activeTab === "admins" && <AdminsTab />}
          </TabsContent>
          <TabsContent value="activity" className="mt-0">
            {activeTab === "activity" && <ActivityTab />}
          </TabsContent>
          <TabsContent value="usage" className="mt-0">
            {activeTab === "usage" && <UsageTab />}
          </TabsContent>
          <TabsContent value="billing" className="mt-0">
            {activeTab === "billing" && <BillingTab />}
          </TabsContent>
          <TabsContent value="advanced" className="mt-0">
            {activeTab === "advanced" && <AdvancedTab />}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

export default SettingsPage;
