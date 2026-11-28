"use client";

import { CustomerSupportIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { SidebarMenuButton } from "@uprevit/ui/components/ui/sidebar";
import { SendFeedbackDialog } from "./SendFeedbackDialog";

export function SidebarSupportButton() {
  return (
    <SendFeedbackDialog>
      <SidebarMenuButton
        type="button"
        aria-label="Contact support to report a bug, issue, or send feedback"
        className="group/nav h-[30px] w-full rounded-md px-2 text-icon transition-colors duration-150 ease-out hover:bg-surface-hover hover:text-foreground"
      >
        <Icon icon={CustomerSupportIcon} size={16} strokeWidth={2} />
        <span className="text-body-s text-fg-secondary transition-colors duration-150 ease-out group-hover/nav:text-foreground">
          Contact support
        </span>
      </SidebarMenuButton>
    </SendFeedbackDialog>
  );
}
