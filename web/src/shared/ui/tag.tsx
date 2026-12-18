import type { HTMLAttributes } from "react";
import { cn } from "@/shared/lib";

export type TagVariant = "default" | "hot" | "flag" | "recall" | "fill";

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  /** hot: overdue/urgent · flag: dashed policy note · recall: recall requested · fill: neutral filled. */
  variant?: TagVariant;
}

const TAG_BASE =
  "inline-flex items-center gap-1 text-13 font-medium leading-[var(--leading-body)] py-0.5 px-2.5 rounded-pill border whitespace-nowrap";

/** Guide `content/tag-chip` shape (pill, brand-subtle fill, brand text) for the default. Border/text/background per variant (each sets all three so nothing has to be overridden). */
const TAG_VARIANT: Record<TagVariant, string> = {
  default: "border-transparent text-fg-brand bg-surface-brand-subtle",
  hot: "border-transparent text-critical bg-critical-subtle",
  flag: "border-dashed border-s-wait text-s-wait bg-surface-default",
  recall: "border-transparent text-critical bg-critical-subtle font-medium",
  fill: "border-transparent text-fg-secondary bg-surface-muted",
};

export function Tag({ variant = "default", className, ...rest }: TagProps) {
  return <span className={cn(TAG_BASE, TAG_VARIANT[variant], className)} {...rest} />;
}
