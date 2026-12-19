"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "react-oidc-context";
import {
  Blockchain03Icon,
  KanbanIcon,
  NewOfficeIcon,
  ProfileIcon,
} from "@hugeicons/core-free-icons";

import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@uprevit/ui/components/ui/tabs";
import { cn } from "@uprevit/ui/lib/utils";

import ActivityLogsSheet from "@/features/workspace/common/ActivityLogsSheet";
import { SECONDARY_ACTION_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  PRODUCT_TAB_COUNT_CLASS,
  PRODUCT_TABS_TRIGGER_CLASS,
  ProductTabLabel,
} from "@/features/workspace/products/product/ProductTabPrimitives";
import ArchivedDepartments from "@/features/workspace/archive/departments/ArchivedDepartments";
import ArchivedProjects from "@/features/workspace/archive/projects/ArchivedProjects";
import ArchivedProducts from "@/features/workspace/archive/products/ArchivedProducts";
import { useGetArchivedDepartments } from "@/hooks/archive/useGetArchivedDepartments";
import { useGetArchivedProjects } from "@/hooks/archive/useGetArchivedProjects";
import { useGetArchivedProducts } from "@/hooks/archive/useGetArchivedProducts";
import { isAdminProfile } from "@/utils/isAdmin";
import { pluralize } from "@/utils/pluralize";

const LIST_QUERY_PARAMS = ["page", "limit", "sort", "order", "filters"];

const ARCHIVE_TABS = ["department", "project", "product"] as const;
type ArchiveTab = (typeof ARCHIVE_TABS)[number];
const DEFAULT_ARCHIVE_TAB: ArchiveTab = "department";

const HEADER_TAB_TRIGGER_CLASS = cn(
  PRODUCT_TABS_TRIGGER_CLASS,
  "h-[42px] gap-1.5 group-data-[variant=line]/tabs-list:h-[42px] group-data-[variant=line]/tabs-list:px-[2px] group-data-[variant=line]/tabs-list:pb-0",
);

function isArchiveTab(value: string | null): value is ArchiveTab {
  return ARCHIVE_TABS.includes(value as ArchiveTab);
}

function ArchivePage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);
  const workspaceId = auth.user?.profile?.workspaceId as string | undefined;

  const tabParam = searchParams.get("tab");
  const activeTab: ArchiveTab = isArchiveTab(tabParam)
    ? tabParam
    : DEFAULT_ARCHIVE_TAB;

  const { data: departmentsCountData } = useGetArchivedDepartments({
    page: 1,
    limit: 1,
  });
  const { data: projectsCountData } = useGetArchivedProjects({
    page: 1,
    limit: 1,
  });
  const { data: productsCountData } = useGetArchivedProducts({
    page: 1,
    limit: 1,
  });

  const departmentsCount =
    departmentsCountData?.result?.pagination?.totalCount;
  const projectsCount = projectsCountData?.result?.pagination?.totalCount;
  const productsCount = productsCountData?.result?.pagination?.totalCount;

  const allCountsLoaded =
    typeof departmentsCount === "number" &&
    typeof projectsCount === "number" &&
    typeof productsCount === "number";
  const totalArchivedCount = allCountsLoaded
    ? departmentsCount + projectsCount + productsCount
    : undefined;

  const handleTabChange = (value: string) => {
    if (!isArchiveTab(value)) return;

    const params = new URLSearchParams(searchParams.toString());
    for (const key of LIST_QUERY_PARAMS) {
      params.delete(key);
    }
    params.set("tab", value);

    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden"
      >
        <header className="relative flex shrink-0 flex-col overflow-hidden border-b border-separator">
          <div
            aria-hidden
            className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
          />

          <div className="relative flex flex-col gap-4 px-5 pt-5 pb-3.5 md:flex-row md:items-end md:justify-between md:gap-8">
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="font-sans text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-foreground">
                Archive
              </h1>
              <p className="text-[15px] leading-[22px] text-muted-foreground">
                {typeof totalArchivedCount === "number"
                  ? `${pluralize(totalArchivedCount, "archived item")}. `
                  : ""}
                Browse and restore archived departments, projects, and products
                from your workspace.
              </p>
            </div>

            {isAdmin ? (
              <div className="relative flex shrink-0 items-center gap-2">
                <ActivityLogsSheet
                  scopeType="archive"
                  scopeId={workspaceId ?? ""}
                  title="Archive Logs"
                  tooltip="View archive & restore activity"
                  trigger={
                    <Button
                      type="button"
                      variant="outline"
                      size="default"
                      className={cn(
                        SECONDARY_ACTION_CLASS,
                        "gap-1.5 text-body-m",
                      )}
                    >
                      <Icon
                        icon={ProfileIcon}
                        size={14}
                        strokeWidth={1.9}
                        className="text-fg-secondary"
                      />
                      Logs
                    </Button>
                  }
                />
              </div>
            ) : null}
          </div>

          <div className="relative flex items-center overflow-x-auto px-5">
            <TabsList
              variant="line"
              className="h-[42px] shrink-0 justify-start gap-5 bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-[42px]"
            >
              <TabsTrigger
                value="department"
                className={HEADER_TAB_TRIGGER_CLASS}
              >
                <Icon icon={NewOfficeIcon} size={14} strokeWidth={1.7} />
                <ProductTabLabel>Departments</ProductTabLabel>
                {typeof departmentsCount === "number" ? (
                  <span className={PRODUCT_TAB_COUNT_CLASS}>
                    {departmentsCount}
                  </span>
                ) : null}
              </TabsTrigger>
              <TabsTrigger
                value="project"
                className={HEADER_TAB_TRIGGER_CLASS}
              >
                <Icon icon={KanbanIcon} size={14} strokeWidth={1.7} />
                <ProductTabLabel>Projects</ProductTabLabel>
                {typeof projectsCount === "number" ? (
                  <span className={PRODUCT_TAB_COUNT_CLASS}>
                    {projectsCount}
                  </span>
                ) : null}
              </TabsTrigger>
              <TabsTrigger
                value="product"
                className={HEADER_TAB_TRIGGER_CLASS}
              >
                <Icon icon={Blockchain03Icon} size={14} strokeWidth={1.7} />
                <ProductTabLabel>Products</ProductTabLabel>
                {typeof productsCount === "number" ? (
                  <span className={PRODUCT_TAB_COUNT_CLASS}>
                    {productsCount}
                  </span>
                ) : null}
              </TabsTrigger>
            </TabsList>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-6">
          <TabsContent value="department" className="mt-0">
            {activeTab === "department" ? <ArchivedDepartments /> : null}
          </TabsContent>
          <TabsContent value="project" className="mt-0">
            {activeTab === "project" ? <ArchivedProjects /> : null}
          </TabsContent>
          <TabsContent value="product" className="mt-0">
            {activeTab === "product" ? <ArchivedProducts /> : null}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

export default ArchivePage;
