"use client";

import { useState, type UIEvent } from "react";
import { toast } from "sonner";
import { useAuth } from "react-oidc-context";
import { isAdminProfile } from "@/utils/isAdmin";
import { getNextImageSrc } from "@/utils/isNextImageSrc";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@uprevit/ui/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import Image from "next/image";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Cancel01Icon, UserAdd01Icon } from "@hugeicons/core-free-icons";

interface User {
  _id: string;
  name: string;
  profileAvatar: string;
}

interface AddUsersDropdownProps {
  onAddUser: (user: User) => void;
  onRemoveUser?: (user: User) => void;
  selectedUsers?: User[];
  users?: User[];
  userSearch: string;
  onUserSearchChange: (value: string) => void;
  onListScroll?: (event: UIEvent<HTMLDivElement>) => void;
  isPending?: boolean;
  isError?: boolean;
  isFetchingNextPage?: boolean;
}

export default function AddUsersDropdown({
  onAddUser,
  onRemoveUser,
  selectedUsers = [],
  users = [],
  userSearch,
  onUserSearchChange,
  onListScroll,
  isPending = false,
  isError = false,
  isFetchingNextPage = false,
}: AddUsersDropdownProps) {
  const [open, setOpen] = useState(false);
  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);

  const handleUserClick = (user: User) => {
    if (!isAdmin) {
      toast.warning("Insufficient privileges, contact Admin");
      return;
    }
    const isSelected = selectedUsers.some((u) => u._id === user._id);
    if (isSelected) {
      onRemoveUser?.(user);
    } else {
      onAddUser(user);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="secondary">
          <Icon icon={UserAdd01Icon} />
          Add Users
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[280px] p-0"
        align="start"
        onWheel={(event) => event.stopPropagation()}
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search users…"
            className="h-9"
            value={userSearch}
            onValueChange={onUserSearchChange}
          />
          <CommandList onScroll={onListScroll}>
            <CommandEmpty>
              {isPending
                ? "Loading users…"
                : isError
                  ? "Failed to load users."
                  : "No user found."}
            </CommandEmpty>
            <CommandGroup>
              {users.map((user) => {
                const isSelected = selectedUsers.some(
                  (u) => u._id === user._id,
                );
                const avatarSrc = getNextImageSrc(user.profileAvatar);
                return (
                  <CommandItem
                    key={user._id}
                    value={user.name}
                    onSelect={() => handleUserClick(user)}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      {avatarSrc ? (
                        <Image
                          src={avatarSrc}
                          alt={user.name}
                          width={24}
                          height={24}
                          className="size-6 shrink-0 rounded-full"
                        />
                      ) : (
                        <div className="flex size-6 shrink-0 items-center justify-center rounded-full text-sm text-muted-foreground">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="truncate">{user.name}</span>
                    </div>
                    {isSelected && (
                      <Icon
                        icon={Cancel01Icon}
                        className="text-muted-foreground/60 hover:text-destructive"
                      />
                    )}
                  </CommandItem>
                );
              })}
              {isFetchingNextPage && (
                <div className="flex items-center justify-center py-2">
                  <Spinner className="size-4" />
                </div>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
