"use client";

import { Checkbox as RCheckbox } from "radix-ui";
import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "@/shared/lib";

export interface CheckboxChangeEvent {
  target: { checked: boolean; name: string };
}

export interface CheckboxProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "value" | "defaultValue" | "type"> {
  label: ReactNode;
  labelClassName?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  /** Same shape as a native change event's `target` so callers read `e.target.checked`. */
  onChange?: (event: CheckboxChangeEvent) => void;
  /** Shows the state but ignores clicks (like a read-only native checkbox). */
  readOnly?: boolean;
  required?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/** Guide `input/checkbox` — 22px box, inverse (black) when checked, Body/XS/Medium label; on radix Checkbox. */
export function Checkbox({
  label,
  labelClassName,
  className,
  name = "",
  checked,
  defaultChecked,
  onChange,
  readOnly,
  disabled,
  required,
  ref,
  ...rest
}: CheckboxProps) {
  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 py-1 text-14 font-medium text-fg-default",
        "has-[:disabled]:cursor-not-allowed has-[:disabled]:text-fg-disabled",
        labelClassName,
      )}
    >
      <RCheckbox.Root
        ref={ref}
        name={name || undefined}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        required={required}
        aria-readonly={readOnly || undefined}
        onCheckedChange={(next) => {
          if (readOnly) return;
          onChange?.({ target: { checked: next === true, name } });
        }}
        className={cn(
          "grid size-[22px] shrink-0 cursor-pointer place-items-center rounded-0 p-0",
          "border border-line-default bg-surface-muted text-fg-inverse",
          "data-[state=checked]:border-surface-inverse data-[state=checked]:bg-surface-inverse",
          "disabled:cursor-not-allowed disabled:border-line-subtle",
          "disabled:data-[state=checked]:border-line-default disabled:data-[state=checked]:bg-line-default",
          className,
        )}
        {...rest}
      >
        <RCheckbox.Indicator>
          <svg width="10" height="7" viewBox="0 0 10 7" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M1 3.2 3.9 6 9 1" />
          </svg>
        </RCheckbox.Indicator>
      </RCheckbox.Root>
      {label}
    </label>
  );
}
