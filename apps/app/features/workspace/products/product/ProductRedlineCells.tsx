import type { ComponentProps, ReactNode } from "react";
import type { WithRedlineMeta } from "@/utils/redlineArray";
import {
  getRedlineStatusClass,
  redlineAddedValue,
  redlineNewValue,
  redlineOldValue,
} from "@/utils/redlineStyles";
import { cn } from "@uprevit/ui/lib/utils";
import { ProductImageFrame } from "./ProductImageFrame";
import { ProductChip } from "./ProductTabPrimitives";

export const REDLINE_IMAGE_COLUMN_WIDTH = 116;

type RedlineRow = WithRedlineMeta<{ _redlineBaseImage?: string }>;

/** Old and new image side by side when the image changed, otherwise just the image. */
export function ProductRedlineImage({
  item,
  src,
  alt,
  ...frame
}: { item: RedlineRow; src?: string } & Omit<
  ComponentProps<typeof ProductImageFrame>,
  "src"
>) {
  const isChanged =
    item._redlineStatus === "modified" &&
    item._redlineDiffs?.some(({ path }) => path === "image" || path === "key");

  if (!isChanged) return <ProductImageFrame src={src} alt={alt} {...frame} />;

  const oldSrc = item._redlineBaseImage;
  const images = [
    { label: "Old", src: oldSrc, className: redlineOldValue },
    {
      label: "New",
      src,
      className: oldSrc ? redlineNewValue : redlineAddedValue,
    },
  ];

  return (
    <div className="flex gap-2">
      {images.map((image) =>
        image.src ? (
          <figure key={image.label} className="flex flex-col items-center gap-0.5">
            <ProductImageFrame
              {...frame}
              src={image.src}
              alt={`${image.label} image of ${alt}`}
            />
            <figcaption className={cn("text-caption leading-[14px]", image.className)}>
              {image.label}
            </figcaption>
          </figure>
        ) : null,
      )}
    </div>
  );
}

export function ProductRedlineChips({
  item,
  field,
  values,
  emptyValue,
}: {
  item: RedlineRow;
  field: string;
  values?: string[] | null;
  emptyValue: ReactNode;
}) {
  const rowStatus = item._redlineStatus;
  const diffs = (item._redlineDiffs ?? []).filter((diff) =>
    diff.path.startsWith(`${field}[`),
  );
  const chips = [
    ...(values ?? []).map((value) => ({
      value,
      status: diffs.some((diff) => diff.new_value === value)
        ? ("added" as const)
        : rowStatus,
    })),
    ...diffs
      .filter((diff) => diff.status === "removed")
      .map((diff) => ({
        value: String(diff.old_value),
        status: "removed" as const,
      })),
  ];

  if (!chips.length) return <>{emptyValue}</>;

  return chips.map(({ value, status }, index) => (
    <ProductChip key={index} className={getRedlineStatusClass(status)}>
      {value}
    </ProductChip>
  ));
}
