"use client";

import { CommandIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Kbd, KbdGroup } from "@uprevit/ui/components/ui/kbd";
import { SidebarMenuButton, useSidebar } from "@uprevit/ui/components/ui/sidebar";
import { usesMacKeys } from "@/utils/usesMacKeys";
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
      <KbdGroup className="group-data-[collapsible=icon]:hidden">
        <Kbd>
          {usesMacKeys() ? <Icon icon={CommandIcon} className="size-2.5" /> : "Ctrl"}
        </Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </SidebarMenuButton>
  );
}
