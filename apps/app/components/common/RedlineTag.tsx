import type { RedlineStatus } from "@/utils/redlineArray";
import {
  getRedlineMark,
  redlineAddedValue,
  redlineNewValue,
} from "@/utils/redlineStyles";
import { cn } from "@uprevit/ui/lib/utils";

const TAGS = {
  added: { label: "ADD", className: redlineAddedValue },
  removed: { label: "DEL", className: "text-destructive-strong" },
  modified: { label: "MOD", className: redlineNewValue },
};

/** Sits in the top leading corner of a changed row, card or field, outside the text flow. */
export function RedlineTag({ status }: { status?: RedlineStatus | null }) {
  const mark = getRedlineMark(status);
  if (!mark) return null;

  return (
    <span
      className={cn(
        "pointer-events-none absolute start-0 top-0 z-[1] inline-flex h-3 items-center rounded-ee-[4px] border-e border-b border-current/35 bg-card px-1 font-ui text-[9px] leading-none font-semibold tracking-wide select-none",
        TAGS[mark].className,
      )}
    >
      {TAGS[mark].label}
    </span>
  );
}
