"use client";

import { Slot } from "radix-ui";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import { cn } from "@/shared/lib";

export type ButtonVariant = "default" | "pri" | "ok" | "warn" | "ghost";

/**
 * Design guide `button`: radius/button, 20px icons with a 10px gap, Label SemiBold text.
 * Disabled is the guide's muted look (gray fill, subtle border, disabled text) for every color.
 */
const BASE =
  "inline-flex items-center justify-center gap-2.5 rounded-button border font-semibold whitespace-nowrap " +
  "no-underline cursor-pointer [&_svg]:size-5 [&_svg]:flex-none " +
  "focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--border-focus)] " +
  "disabled:cursor-not-allowed disabled:border-line-subtle disabled:bg-surface-muted disabled:text-fg-disabled " +
  "aria-disabled:cursor-not-allowed aria-disabled:border-line-subtle aria-disabled:bg-surface-muted aria-disabled:text-fg-disabled";

/** Primary = brand fill, System = gray fill (the guide's two colors). */
const PRIMARY =
  "border-action bg-action text-fg-inverse hover:border-action-hover hover:bg-action-hover " +
  "active:border-action-pressed active:bg-action-pressed";
const SYSTEM =
  "border-line-subtle bg-surface-muted text-fg-default hover:border-line-muted hover:bg-surface-hover " +
  "active:border-line-default active:bg-surface-pressed";

const VARIANT: Record<ButtonVariant, string> = {
  default: SYSTEM,
  pri: PRIMARY,
  /** Final positive step (complete, approve): primary look. */
  ok: PRIMARY,
  /** Destructive: System with critical text. */
  warn: SYSTEM + " text-critical",
  ghost:
    "border-transparent bg-transparent text-fg-secondary hover:bg-surface-hover hover:text-fg-default " +
    "active:bg-surface-pressed",
};

/** button/40 (Label/L) and button/36 (Label/M). */
const SIZE = { md: "h-10 px-4 text-16", sm: "h-9 px-3 text-15" } as const;

/** Class names for non-button elements that must look like a button (e.g. a file `<label>`). */
export function buttonClassName(variant: ButtonVariant = "default", size: "md" | "sm" = "md"): string {
  return cn(BASE, VARIANT[variant], SIZE[size]);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "md" | "sm";
  /** Renders the single child (e.g. a `<Link>`) with the button look instead of a `<button>`. */
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/** Guide `button`: h40 (sm h36). Variants: pri (Primary), default (System), ok, warn (destructive), ghost. */
export function Button({
  variant = "default",
  size = "md",
  asChild,
  className,
  type = "button",
  disabled,
  onClick,
  ref,
  ...rest
}: ButtonProps) {
  // A link has no `disabled`: block it with ARIA, keep it out of the tab order and cancel the click.
  const linkDisabled = asChild && disabled;
  if (asChild) {
    return (
      <Slot.Root
        className={cn(buttonClassName(variant, size), linkDisabled && "pointer-events-none", className)}
        aria-disabled={linkDisabled || undefined}
        tabIndex={linkDisabled ? -1 : undefined}
        onClick={linkDisabled ? (event: MouseEvent) => event.preventDefault() : onClick}
        {...rest}
      />
    );
  }
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(buttonClassName(variant, size), className)}
      {...rest}
    />
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name (required: the button has no visible text). */
  label: string;
  children: ReactNode;
  /** Numeric badge (e.g. unread count). Hidden when 0 or undefined. */
  badge?: number;
  ref?: Ref<HTMLButtonElement>;
}

/** 36×36 ghost icon button (20px icon) with optional count badge. */
export function IconButton({ label, children, badge, className, type = "button", ref, ...rest }: IconButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      className={cn(
        "relative grid size-9 place-items-center rounded-button border border-transparent bg-transparent p-0",
        "cursor-pointer text-icon-secondary hover:bg-surface-hover hover:text-icon-default active:bg-surface-pressed [&_svg]:size-5",
        className,
      )}
      {...rest}
    >
      {children}
      {badge ? (
        // from the icon's upper right (the icon stays visible), tall enough for its digits; 99+ beyond two digits
        <span
          className={cn(
            "pointer-events-none absolute top-px left-[18px] grid h-[18px] min-w-[18px] place-items-center rounded-full px-1",
            "border-2 border-surface-default bg-critical text-10 leading-none font-semibold tabular-nums text-(--text-inverse)",
          )}
          aria-hidden="true"
        >
          {badge > 99 ? "99+" : badge}
        </span>
      ) : null}
    </button>
  );
}
