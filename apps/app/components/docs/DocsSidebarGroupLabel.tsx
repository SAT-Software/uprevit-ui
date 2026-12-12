"use client";

import type { Separator } from "fumadocs-core/page-tree";

export function DocsSidebarGroupLabel({ item }: { item: Separator }) {
  return (
    <p className="mt-4 flex h-[26px] items-center px-2 text-caption font-medium text-muted-foreground first:mt-0">
      {item.name}
    </p>
  );
}
