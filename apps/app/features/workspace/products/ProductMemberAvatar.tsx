import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@uprevit/ui/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { UserRemove01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@uprevit/ui/lib/utils";
import type { ProductTeamMember } from "@/types/product";
import { formatShortName } from "@/features/workspace/common/WorkspaceListPrimitives";

function getInitials(name?: string | null) {
  if (!name) return "";
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
}

export function ProductMemberAvatar({
  member,
  className,
}: {
  member: Pick<ProductTeamMember, "name" | "profileAvatar">;
  className?: string;
}) {
  return (
    <Avatar
      className={cn(
        "size-6 border border-separator dark:border-edge-2",
        className,
      )}
    >
      {member.profileAvatar ? (
        <AvatarImage src={member.profileAvatar} alt={member.name} />
      ) : null}
      <AvatarFallback className="bg-muted text-[9px] font-semibold text-muted-foreground dark:bg-surface-3">
        {getInitials(member.name)}
      </AvatarFallback>
    </Avatar>
  );
}

export function RemovedMemberIcon({
  member,
}: {
  member: Pick<ProductTeamMember, "status">;
}) {
  if (member.status !== "inactive") return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className="inline-flex shrink-0 text-destructive"
          onClick={(event) => event.stopPropagation()}
        >
          <Icon
            icon={UserRemove01Icon}
            size={13}
            strokeWidth={2}
            aria-label="Removed from workspace"
          />
        </span>
      </TooltipTrigger>
      <TooltipContent>Removed from workspace</TooltipContent>
    </Tooltip>
  );
}

export function ProductOwnerCell({
  owner,
}: {
  owner?: ProductTeamMember | null;
}) {
  if (!owner) {
    return <span className="text-body-s text-faint-foreground">—</span>;
  }

  return (
    <div
      className="flex min-w-0 items-center gap-2"
      title={owner.email ? `${owner.name} (${owner.email})` : owner.name}
    >
      <ProductMemberAvatar member={owner} className="size-5 shrink-0" />
      <span className="truncate text-body-s leading-4 text-fg-secondary">
        {formatShortName(owner.name)}
      </span>
      <RemovedMemberIcon member={owner} />
    </div>
  );
}
