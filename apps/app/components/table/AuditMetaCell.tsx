import { formatAuditDateTime } from "@/features/workspace/common/WorkspaceListPrimitives";

export function AuditMetaCell({
  name,
  date,
}: {
  name?: string | null;
  date?: string | null;
}) {
  const formattedDate = formatAuditDateTime(date);

  return (
    <div className="flex min-w-0 flex-col gap-px">
      <span className="truncate text-[12.5px] leading-4 font-medium text-foreground">
        {name || "—"}
      </span>
      {formattedDate ? (
        <span className="truncate text-[11.5px] leading-[14px] text-muted-foreground tabular-nums">
          {formattedDate}
        </span>
      ) : null}
    </div>
  );
}
