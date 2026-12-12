import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@uprevit/ui/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center cursor-pointer gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-[transform,color,background-color,border-color,box-shadow,opacity] duration-150 motion-safe:active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring focus-visible:ring-2 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive ",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover [&_svg]:text-primary-foreground/90 hover:[&_svg]:text-primary-foreground",
        invert:
          "bg-invert text-invert-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12)] hover:bg-invert/90 [&_svg]:text-invert-foreground/85 hover:[&_svg]:text-invert-foreground dark:shadow-[0_1px_2px_rgb(0_0_0/0.35)]",
        destructive:
          "bg-destructive text-destructive-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] hover:bg-destructive/90 focus-visible:ring-destructive [&_svg]:text-destructive-foreground/90 hover:[&_svg]:text-destructive-foreground",
        outline:
          "border bg-background hover:bg-accent/60 hover:text-accent-foreground dark:bg-background dark:border-input dark:hover:bg-accent/60 [&_svg]:text-muted-foreground/60 hover:[&_svg]:text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 [&_svg]:text-muted-foreground/60 hover:[&_svg]:text-foreground",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        plain:
          "rounded-sm border-0 bg-transparent text-icon shadow-none hover:bg-transparent hover:text-foreground",
        link: "text-foreground underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-7 rounded-lg gap-1.5 px-2 has-[>svg]:px-2",
        lg: "h-10 rounded-lg px-6 has-[>svg]:px-4",
        icon: "size-9",
        standard: "relative h-4 p-1 after:absolute after:-inset-1.5",
        "icon-sm": "size-8",
        "icon-xs": "size-7",
        "icon-2xs": "relative size-5 rounded-md p-0 after:absolute after:-inset-1",
        "icon-lg": "size-10",
        none: "h-auto w-auto p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
