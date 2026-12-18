import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Project token names (`globals.css` `@theme`). tailwind-merge only knows Tailwind's default scale names:
 * without these, `rounded-button` would not conflict with `rounded-card`, and `text-12` (a font size of the
 * design guide) would be read as a color and wipe out `text-critical`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["0", "5", "10", "20", "button", "card", "pill"],
      shadow: ["basic", "deep", "company"],
      text: ["10", "11", "12", "13", "14", "15", "16", "17", "18", "20", "21", "24", "28", "32", "36", "40"],
    },
  },
});

/**
 * Joins conditional class names and resolves Tailwind conflicts so the last one wins
 * (a caller's `className` overrides the component default, regardless of CSS output order).
 */
export function cn(...values: ClassValue[]): string {
  return twMerge(clsx(values));
}
