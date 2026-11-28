import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["tile", "pill"],
      text: [
        "caption",
        "label",
        "body-s",
        "body-m",
        "body-l",
        "lead",
        "h4",
        "h3",
        "h2",
        "h1",
        "display",
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
