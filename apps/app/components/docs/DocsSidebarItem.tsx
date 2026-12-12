"use client";

import type { Item } from "fumadocs-core/page-tree";
import { SidebarItem } from "fumadocs-ui/components/sidebar/base";
import { cn } from "@uprevit/ui/lib/utils";
import { usePathname } from "next/navigation";

export function DocsSidebarItem({ item }: { item: Item }) {
  const pathname = usePathname();
  const active = pathname.replace(/\/$/, "") === item.url;

  return (
    <SidebarItem
      href={item.url}
      external={item.external}
      active={active}
      icon={item.icon}
      className={cn(
        "group/nav flex h-[30px] items-center gap-2 rounded-md px-2 text-body-s leading-4 transition-colors duration-150 ease-out [&_svg]:size-4 [&_svg]:shrink-0",
        active
          ? "bg-surface-selected font-medium text-foreground"
          : "text-fg-secondary hover:bg-surface-hover hover:text-foreground [&_svg]:text-icon hover:[&_svg]:text-foreground",
      )}
    >
      <span className="truncate">{item.name}</span>
    </SidebarItem>
  );
}
