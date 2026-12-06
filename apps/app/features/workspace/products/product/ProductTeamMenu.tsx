"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useProductWorkbookUnsavedGuardOptional } from "@/lib/product-workbook-unsaved-guard";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { ArrowDown01Icon, UserSettings01Icon } from "@hugeicons/core-free-icons";
import type { ProductTeam, ProductTeamMember } from "@/types/product";
import { ProductMemberAvatar, RemovedMemberIcon } from "../ProductMemberAvatar";
import ProductTeamDialog from "../ProductTeamDialog";
import { formatShortName } from "@/features/workspace/common/WorkspaceListPrimitives";

function ProductTeamMenuMember({ member }: { member: ProductTeamMember }) {
  return (
    <div className="flex items-center gap-2 px-2 py-1.5">
      <ProductMemberAvatar member={member} />
      <div className="min-w-0">
        <p className="flex items-center gap-1 text-sm">
          <span className="truncate">{member.name}</span>
          <RemovedMemberIcon member={member} />
        </p>
        <p className="truncate text-xs text-muted-foreground">{member.email}</p>
      </div>
    </div>
  );
}

export default function ProductTeamMenu({
  productId,
  team,
  canManageTeam,
}: {
  productId: string;
  team: ProductTeam;
  canManageTeam: boolean;
}) {
  const [teamDialogOpen, setTeamDialogOpen] = useState(false);
  const workbookGuard = useProductWorkbookUnsavedGuardOptional();
  const contributors = team.contributors ?? [];

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="inline-flex h-7 max-w-56 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-card pr-2 pl-1 shadow-[0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Product team"
          >
            {team.owner ? (
              <ProductMemberAvatar member={team.owner} className="size-5" />
            ) : null}
            <span className="truncate text-label leading-4 font-medium text-foreground">
              {team.owner ? formatShortName(team.owner.name) : "No owner"}
            </span>
            {team.owner ? <RemovedMemberIcon member={team.owner} /> : null}
            {contributors.length > 0 ? (
              <span className="text-caption leading-[14px] text-muted-foreground tabular-nums">
                +{contributors.length}
              </span>
            ) : null}
            <Icon
              icon={ArrowDown01Icon}
              size={11}
              strokeWidth={2}
              className="shrink-0 text-placeholder"
            />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Product Owner
            </DropdownMenuLabel>
            {team.owner ? (
              <ProductTeamMenuMember member={team.owner} />
            ) : (
              <p className="px-2 py-1.5 text-sm text-muted-foreground">
                No owner
              </p>
            )}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Contributors
            </DropdownMenuLabel>
            {contributors.length > 0 ? (
              contributors.map((member) => (
                <ProductTeamMenuMember key={member._id} member={member} />
              ))
            ) : (
              <p className="px-2 py-1.5 text-sm text-muted-foreground">
                No contributors
              </p>
            )}
          </DropdownMenuGroup>
          {canManageTeam ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => {
                  if (workbookGuard?.isNavigationBlocked()) {
                    toast.warning("Save your changes before managing the team");
                    return;
                  }
                  setTimeout(() => setTeamDialogOpen(true), 100);
                }}
              >
                <Icon icon={UserSettings01Icon} />
                Manage team
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      {canManageTeam ? (
        <ProductTeamDialog
          open={teamDialogOpen}
          onOpenChange={setTeamDialogOpen}
          productId={productId}
          team={team}
        />
      ) : null}
    </>
  );
}
