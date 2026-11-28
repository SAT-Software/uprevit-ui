import { Activity01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  SidebarMenuButton,
  SidebarMenuItem,
} from "@uprevit/ui/components/ui/sidebar";

const statusPageUrl = process.env.NEXT_PUBLIC_STATUS_PAGE_URL;

export function SidebarSystemStatusButton() {
  if (!statusPageUrl) return null;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        className="group/nav h-[30px] w-full rounded-md px-2 text-icon transition-colors duration-150 ease-out hover:bg-surface-hover hover:text-foreground"
      >
        <a href={statusPageUrl} target="_blank" rel="noopener noreferrer">
          <Icon icon={Activity01Icon} size={16} strokeWidth={2} />
          <span className="text-body-s text-fg-secondary transition-colors duration-150 ease-out group-hover/nav:text-foreground">
            System status
          </span>
          <span
            aria-label="All systems operational"
            className="ml-auto mr-1 size-1.5 shrink-0 rounded-full bg-stage-released ring-4 ring-stage-released/20 group-data-[collapsible=icon]:hidden"
          />
        </a>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
