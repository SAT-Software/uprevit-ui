"use client";

import { GuardedLink } from "@/components/common/GuardedLink";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import type { Workspace } from "@/types/workspace";
import {
  Activity01Icon,
  Chart02Icon,
  CreditCardIcon,
  Settings01Icon,
  UnfoldMoreIcon,
  User03Icon,
  UserGroupIcon,
  UserShield01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@uprevit/ui/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@uprevit/ui/components/ui/sidebar";
import Image from "next/image";

function WorkspaceBadge({
  logo,
  name,
}: {
  logo?: string;
  name?: string;
}) {
  if (logo) {
    return (
      <Avatar className="size-[30px] shrink-0 rounded-lg border border-stroke-primary bg-card dark:border-edge-2">
        <AvatarImage src={logo} alt={name} className="object-contain p-1" />
        <AvatarFallback className="rounded-lg bg-muted text-caption font-semibold text-foreground">
          {name?.charAt(0)?.toUpperCase() ?? "U"}
        </AvatarFallback>
      </Avatar>
    );
  }

  return (
    <span className="flex size-[30px] shrink-0 items-center justify-center rounded-lg border border-stroke-primary bg-muted dark:border-edge-2 dark:bg-surface-2">
      <Image
        src="/uprevit-logo-black.svg"
        alt="Uprevit"
        width={16}
        height={14}
        className="object-contain dark:hidden"
      />
      <Image
        src="/uprevit-logo-white.svg"
        alt="Uprevit"
        width={16}
        height={14}
        className="hidden object-contain dark:block"
      />
    </span>
  );
}

export function SidebarNavWorkspace({
  workspace,
}: {
  workspace: Workspace | null | undefined;
}) {
  const { isAdmin, isManager, canEdit, canManageBilling } =
    useWorkspaceAccess();
  const roleLabel = isAdmin
    ? "Admin"
    : isManager && !canEdit
      ? "Manager"
      : canEdit
        ? "User"
        : "Approver";

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="group/workspace h-11 rounded-lg px-2 transition-colors duration-150 ease-out hover:bg-surface-hover data-[state=open]:bg-surface-selected data-[state=open]:text-foreground"
            >
              <WorkspaceBadge
                logo={workspace?.logo}
                name={workspace?.workspaceName}
              />
              <div className="grid min-w-0 flex-1 text-left leading-tight">
                <span className="truncate text-body-s leading-4 font-semibold text-foreground">
                  {workspace?.workspaceName}
                </span>
                <span className="truncate text-caption leading-3.5 text-muted-foreground">
                  {workspace?.companyName || "Uprevit workspace"}
                </span>
              </div>
              <Icon
                className="ml-auto shrink-0 text-faint-foreground transition-colors duration-150 ease-out group-hover/workspace:text-foreground"
                icon={UnfoldMoreIcon}
                size={14}
                strokeWidth={2}
              />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[248px]"
            side="bottom"
            align="start"
            sideOffset={8}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2.5 px-2 py-2 text-left">
                <WorkspaceBadge
                  logo={workspace?.logo}
                  name={workspace?.workspaceName}
                />
                <div className="grid min-w-0 flex-1 text-left leading-tight">
                  <span className="truncate text-body-s leading-4 font-semibold text-foreground">
                    {workspace?.workspaceName}
                  </span>
                  <span className="truncate text-caption leading-3.5 text-muted-foreground">
                    {workspace?.companyName || "Uprevit workspace"}
                  </span>
                </div>
                <span className="shrink-0 rounded-tile border border-stroke-primary bg-muted px-1.5 py-0.5 text-caption leading-3 font-medium text-muted-foreground dark:border-edge-2 dark:bg-surface-3">
                  {roleLabel}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {isAdmin ? (
                <>
                  <DropdownMenuItem asChild>
                    <GuardedLink href="/settings?tab=workspace">
                      <Icon icon={Settings01Icon} size={15} strokeWidth={2} />
                      Workspace settings
                    </GuardedLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <GuardedLink href="/settings?tab=users">
                      <Icon icon={UserGroupIcon} size={15} strokeWidth={2} />
                      Members
                    </GuardedLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <GuardedLink href="/settings?tab=admins">
                      <Icon icon={UserShield01Icon} size={15} strokeWidth={2} />
                      Admins
                    </GuardedLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <GuardedLink href="/settings?tab=activity">
                      <Icon icon={Activity01Icon} size={15} strokeWidth={2} />
                      Activity log
                    </GuardedLink>
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem asChild>
                    <GuardedLink href="/settings?tab=users">
                      <Icon icon={UserGroupIcon} size={15} strokeWidth={2} />
                      Members
                    </GuardedLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <GuardedLink href="/settings?tab=profile">
                      <Icon icon={User03Icon} size={15} strokeWidth={2} />
                      Your settings
                    </GuardedLink>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuGroup>
            {(canManageBilling || isManager) && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  {canManageBilling && (
                    <DropdownMenuItem asChild>
                      <GuardedLink href="/settings?tab=usage">
                        <Icon icon={Chart02Icon} size={15} strokeWidth={2} />
                        Usage
                      </GuardedLink>
                    </DropdownMenuItem>
                  )}
                  {isManager && (
                    <DropdownMenuItem asChild>
                      <GuardedLink href="/settings?tab=billing">
                        <Icon icon={CreditCardIcon} size={15} strokeWidth={2} />
                        Billing and invoices
                      </GuardedLink>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
