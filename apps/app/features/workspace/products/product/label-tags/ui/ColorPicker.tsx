"use client";

import { defaultColors } from "@/types/colors";
import { cn } from "@uprevit/ui/lib/utils";

type Props = {
  color: string;
  colors?: string[];
  onValueChange: (color: string) => void;
  className?: string;
  itemClassName?: string;
  size?: "default" | "sm" | "lg" | "icon-sm" | "icon-lg";
  variant?: "default" | "outline";
};

const ColorPicker = ({
  color,
  colors = defaultColors,
  onValueChange,
  className,
  itemClassName,
}: Props) => {
  const normalizedSelected = color.toLowerCase();

  return (
    <div
      role="radiogroup"
      aria-label="Color palette"
      className={cn("grid grid-cols-6 gap-1.5", className)}
    >
      {colors.map((c) => {
        const isTransparent = c === "transparent";
        const isSelected = c.toLowerCase() === normalizedSelected;

        return (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={isTransparent ? "No fill (transparent)" : c}
            title={isTransparent ? "No fill" : c}
            onClick={() => {
              if (!isSelected) onValueChange(c);
            }}
            className={cn(
              "size-6 rounded-sm border border-stroke-primary transition-all duration-150 hover:scale-105 hover:border-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isSelected &&
                "border-foreground ring-1 ring-foreground ring-offset-1 ring-offset-popover",
              itemClassName,
            )}
            style={
              isTransparent
                ? {
                    backgroundColor: "var(--card)",
                    backgroundImage:
                      "linear-gradient(135deg, transparent 45%, var(--destructive) 45%, var(--destructive) 55%, transparent 55%)",
                  }
                : { backgroundColor: c }
            }
          />
        );
      })}
    </div>
  );
};

export default ColorPicker;
