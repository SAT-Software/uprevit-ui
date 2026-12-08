"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";

interface LogicToggleProps {
  value: "AND" | "OR";
  onChange: (value: "AND" | "OR") => void;
}

export function LogicToggle({ value, onChange }: LogicToggleProps) {
  return (
    <div className="flex items-center gap-2.5 px-1.5">
      <div className="h-0 flex-1 border-t border-dashed border-border" />
      <Select value={value} onValueChange={(v) => onChange(v as "AND" | "OR")}>
        <SelectTrigger
          aria-label="Condition logic"
          className="h-6 w-auto gap-[5px] rounded-sm px-[9px] text-caption leading-[14px] font-semibold tracking-[0.02em] shadow-[0_1px_2px_rgb(0_0_0/0.03)] [&_svg]:size-[11px] [&_svg]:text-faint-foreground"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="center">
          <SelectItem value="AND">AND</SelectItem>
          <SelectItem value="OR">OR</SelectItem>
        </SelectContent>
      </Select>
      <div className="h-0 flex-1 border-t border-dashed border-border" />
    </div>
  );
}
