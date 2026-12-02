"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { SidebarMenuButton, useSidebar } from "@uprevit/ui/components/ui/sidebar";
import { useOpenGlobalSearch } from "./GlobalSearchProvider";

export function SidebarSearchButton() {
  const openSearch = useOpenGlobalSearch();
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarMenuButton
      type="button"
      onClick={() => {
        setOpenMobile(false);
        openSearch();
      }}
      aria-label="Search"
      aria-keyshortcuts="Meta+K Control+K"
      className="h-8 w-full rounded-lg border border-stroke-primary bg-card px-2.5 text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors duration-150 hover:bg-card hover:text-foreground dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3"
    >
      <Icon icon={Search01Icon} size={14} strokeWidth={2} />
      <span className="flex-1 text-body-s text-muted-foreground">Search</span>
      <kbd className="inline-flex h-5 items-center rounded-[5px] border border-stroke-primary bg-muted px-1.5 font-ui text-[11px] font-medium text-muted-foreground dark:border-edge-2 dark:bg-surface-3 group-data-[collapsible=icon]:hidden">
        ⌘K
      </kbd>
    </SidebarMenuButton>
  );
}
