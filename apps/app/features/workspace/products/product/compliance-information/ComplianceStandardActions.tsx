"use client";

import { useState } from "react";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Delete02Icon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import { useProductAccess } from "@/hooks/product/useProductAccess";
import DeleteStandardDialog from "./DeleteStandardDialog";
import EditStandardDialog from "./EditStandardDialog";

type ComplianceStandardActionsProps = {
  productId: string;
  standard: {
    _id: string;
    standard: string;
    standard_description: string;
  };
  isContentLocked: boolean;
};

export function ComplianceStandardActions({
  productId,
  standard,
  isContentLocked,
}: ComplianceStandardActionsProps) {
  const { lockedMessage } = useProductAccess();
  const [editOpen, setEditOpen] = useState(false);
  const [editSession, setEditSession] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <DropdownMenu modal={false}>
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              className="inline-flex"
              tabIndex={isContentLocked ? 0 : undefined}
            >
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  disabled={isContentLocked}
                  aria-label="Standard actions"
                  className="rounded-sm text-icon shadow-none hover:bg-surface-hover hover:text-foreground data-[state=open]:bg-surface-hover data-[state=open]:text-foreground"
                >
                  <Icon icon={MoreHorizontalIcon} size={16} strokeWidth={2} />
                </Button>
              </DropdownMenuTrigger>
            </span>
          </TooltipTrigger>
          {isContentLocked ? (
            <TooltipContent side="bottom">{lockedMessage}</TooltipContent>
          ) : null}
        </Tooltip>
        <DropdownMenuContent align="end" className="min-w-40">
          <DropdownMenuItem
            className="gap-2 rounded-md text-body-s"
            onSelect={() => {
              setEditSession((value) => value + 1);
              setEditOpen(true);
            }}
          >
            <Icon
              icon={PencilEdit02Icon}
              size={14}
              strokeWidth={2}
              className="text-icon"
            />
            Edit standard
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            className="gap-2 rounded-md text-body-s"
            onSelect={() => setDeleteOpen(true)}
          >
            <Icon icon={Delete02Icon} size={14} strokeWidth={2} />
            Delete standard
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditStandardDialog
        key={editSession}
        productId={productId}
        standards={standard}
        isContentLocked={isContentLocked}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <DeleteStandardDialog
        productId={productId}
        standardId={standard._id}
        standardName={standard.standard}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}
