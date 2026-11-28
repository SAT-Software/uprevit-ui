"use client";

import { GuardedLink } from "@/components/common/GuardedLink";
import { useSignOut } from "@/hooks/auth/useSignOut";
import { useGetUser } from "@/hooks/user/useGetUser";
import { isPlatformOperatorProfile } from "@/utils/isPlatformOperator";
import {
  AccountSetting02Icon,
  BellIcon,
  ComputerIcon,
  Logout02Icon,
  Moon02Icon,
  Sun01Icon,
  User03Icon,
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
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import { useTheme } from "next-themes";
import { useAuth } from "react-oidc-context";

const THEME_OPTIONS = [
  { value: "light", label: "Light theme", icon: Sun01Icon },
  { value: "dark", label: "Dark theme", icon: Moon02Icon },
  { value: "system", label: "System theme", icon: ComputerIcon },
] as const;

export function UserNav() {
  const auth = useAuth();
  const { data: userData, isLoading } = useGetUser();
  const signOut = useSignOut();
  const { setTheme, theme } = useTheme();
  const user = userData?.user;
  const isPlatformOperator = isPlatformOperatorProfile(auth.user?.profile);

  if (isLoading) return <Skeleton className="size-7 rounded-full" />;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open account menu"
          className="flex shrink-0 cursor-pointer rounded-full outline-none transition-transform duration-150 ease-out active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Avatar className="size-7 ring-1 ring-black/10 dark:ring-white/10">
            <AvatarImage src={user?.profileAvatar} alt={user?.name} />
            <AvatarFallback className="bg-muted text-caption font-medium text-foreground">
              {user?.name?.charAt(0) ?? "U"}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-[248px]"
        side="bottom"
        align="end"
        sideOffset={8}
        collisionPadding={8}
      >
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-2.5 px-2 py-2 text-left">
            <Avatar className="size-8 ring-1 ring-black/10 dark:ring-white/10">
              <AvatarImage src={user?.profileAvatar} alt={user?.name} />
              <AvatarFallback className="bg-muted text-body-s font-medium text-foreground">
                {user?.name?.charAt(0) ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 flex-1 text-left leading-tight">
              <span className="truncate text-body-s leading-4 font-semibold text-foreground">
                {user?.name}
              </span>
              <span className="truncate text-label leading-4 text-muted-foreground">
                {user?.email}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <GuardedLink href="/settings?tab=profile">
              <Icon icon={User03Icon} size={15} strokeWidth={2} />
              Profile
            </GuardedLink>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <GuardedLink href="/notifications">
              <Icon icon={BellIcon} size={15} strokeWidth={2} />
              Notifications
            </GuardedLink>
          </DropdownMenuItem>
          {isPlatformOperator ? (
            <DropdownMenuItem asChild>
              <GuardedLink href="/platform-admin">
                <Icon icon={AccountSetting02Icon} size={15} strokeWidth={2} />
                Platform admin
              </GuardedLink>
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
          <span className="text-body-s text-foreground">Theme</span>
          <DropdownMenuRadioGroup
            aria-label="Theme"
            value={theme ?? "system"}
            onValueChange={setTheme}
            className="flex items-center gap-0.5 rounded-md border border-stroke-primary bg-muted p-0.5 dark:border-edge-2 dark:bg-surface-2"
          >
            {THEME_OPTIONS.map((option) => {
              const isActive = (theme ?? "system") === option.value;
              return (
                <DropdownMenuRadioItem
                  key={option.value}
                  value={option.value}
                  hideIndicator
                  aria-label={option.label}
                  onSelect={(event) => event.preventDefault()}
                  className={cn(
                    "flex size-6 cursor-pointer items-center justify-center rounded-tile p-0 transition-colors duration-150 ease-out focus:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring [&_svg:not([class*='size-'])]:size-[13px]",
                    isActive
                      ? "bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)] focus:bg-card dark:bg-surface-3 dark:focus:bg-surface-3 [&_svg]:text-foreground!"
                      : "text-faint-foreground hover:text-foreground focus:text-foreground [&_svg]:text-faint-foreground! focus:[&_svg]:text-foreground!",
                  )}
                >
                  <Icon icon={option.icon} size={13} strokeWidth={2} />
                </DropdownMenuRadioItem>
              );
            })}
          </DropdownMenuRadioGroup>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={signOut}>
          <Icon icon={Logout02Icon} size={15} strokeWidth={2} />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
