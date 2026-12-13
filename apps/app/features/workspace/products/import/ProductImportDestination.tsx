import type { ImportRow } from "@/utils/product/product-import-review";

export function ProductImportDestination({ row }: { row: ImportRow }) {
  const { destination } = row;
  if (destination.kind === "none") {
    return <span className="text-body-s leading-4 text-faint-foreground">Not assigned</span>;
  }
  return (
    <div className="flex min-w-0 flex-col gap-px">
      <span className="truncate text-body-s leading-4 text-foreground" title={destination.label}>
        {destination.label}
      </span>
      {destination.departmentLabel && (
        <span className="truncate text-[11.5px] leading-[14px] text-muted-foreground" title={destination.departmentLabel}>
          {destination.departmentLabel}
        </span>
      )}
    </div>
  );
}
