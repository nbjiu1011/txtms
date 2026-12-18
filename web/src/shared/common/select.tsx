"use client";

import { Select as RSelect } from "radix-ui";
import {
  Children,
  Fragment,
  isValidElement,
  type ButtonHTMLAttributes,
  type OptionHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "@/shared/lib";
import { Icon } from "@/shared/ui";
import { CONTROL_CLASS } from "./control";

/**
 * radix does not allow an empty item value (it is reserved for "nothing selected"), but our selects use
 * `<option value="">전체</option>`. Such an option is stored under this key and mapped back to "".
 */
const EMPTY_VALUE = "__empty__";

export interface SelectChangeEvent {
  target: { value: string; name: string };
}

interface SelectItem {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "type"> {
  value?: string | number;
  defaultValue?: string | number;
  /** Same shape as a native change event's `target` so callers read `e.target.value`. */
  onChange?: (event: SelectChangeEvent) => void;
  /** Shown when the value matches no option (and there is no `value=""` option). */
  placeholder?: ReactNode;
  required?: boolean;
  /** `<option value disabled>label</option>` elements (arrays and fragments are flattened). */
  children?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return "";
}

function collectItems(children: ReactNode, out: SelectItem[] = []): SelectItem[] {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const element = child as ReactElement<OptionHTMLAttributes<HTMLOptionElement> & { children?: ReactNode }>;
    if (element.type === Fragment) {
      collectItems(element.props.children, out);
    } else if (element.type === "option") {
      const raw = element.props.value ?? textOf(element.props.children);
      const value = String(raw);
      out.push({
        value: value === "" ? EMPTY_VALUE : value,
        label: element.props.children,
        disabled: element.props.disabled,
      });
    }
  });
  return out;
}

const toItemValue = (value: string | number | undefined) =>
  value === undefined ? undefined : String(value) === "" ? EMPTY_VALUE : String(value);

/**
 * `.sel` — single select on radix Select: the list is styled like the rest of the UI while radix keeps the
 * keyboard handling, typeahead and ARIA (`combobox` trigger + `listbox`).
 * Options are written as native `<option>` children; `onChange` receives `{ target: { value, name } }`.
 */
export function Select({
  id,
  name = "",
  value,
  defaultValue,
  onChange,
  placeholder,
  required,
  disabled,
  className,
  children,
  ref,
  ...rest
}: SelectProps) {
  const items = collectItems(children);
  const current = toItemValue(value);
  // A value with no matching option shows the placeholder (radix renders nothing for an unknown value).
  const known = current === undefined || items.some((item) => item.value === current);

  return (
    <RSelect.Root
      value={current === undefined ? undefined : known ? current : ""}
      defaultValue={toItemValue(defaultValue)}
      onValueChange={(next) => {
        // radix reports "" when its hidden form input is reset; our own items never use "".
        if (next === "") return;
        onChange?.({ target: { value: next === EMPTY_VALUE ? "" : next, name } });
      }}
      name={name || undefined}
      required={required}
      disabled={disabled}
    >
      <RSelect.Trigger
        ref={ref}
        id={id}
        // the selected value, for tests and end-to-end scripts (the trigger is a button, not a <select>)
        data-value={value === undefined ? undefined : String(value)}
        className={cn(
          CONTROL_CLASS,
          "flex cursor-pointer items-center justify-between gap-2.5 data-placeholder:text-fg-placeholder",
          "data-[state=open]:border-line-strong [&[data-state=open]_svg]:rotate-180",
          className,
        )}
        {...rest}
      >
        {/*
          The width fits the widest option (hidden copies share the grid cell), so an auto-width filter select
          does not change size with the selection.
        */}
        <span className="grid min-w-0 grid-cols-[minmax(0,1fr)]">
          <span className="col-start-1 row-start-1 truncate">
            <RSelect.Value placeholder={placeholder} />
          </span>
          {items.map((item) => (
            <span key={item.value} aria-hidden="true" className="invisible col-start-1 row-start-1 h-0 whitespace-nowrap">
              {item.label}
            </span>
          ))}
        </span>
        <RSelect.Icon className="grid shrink-0 place-items-center text-icon-default">
          <Icon name="arrowDown" size={16} />
        </RSelect.Icon>
      </RSelect.Trigger>
      <RSelect.Portal>
        <RSelect.Content
          position="popper"
          sideOffset={4}
          collisionPadding={8}
          className={cn(
            "z-70 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width)",
            "overflow-hidden border border-line-subtle bg-surface-muted shadow-deep",
          )}
        >
          <RSelect.Viewport>
            {items.map((item) => (
              <RSelect.Item
                key={item.value}
                value={item.value}
                data-value={item.value === EMPTY_VALUE ? "" : item.value}
                disabled={item.disabled}
                className={cn(
                  // guide `dropdown/menu-40`: hover = surface-hover, selected = SemiBold, disabled = disabled text
                  "flex min-h-10 cursor-pointer items-center px-5 py-2 text-16 font-medium outline-none select-none",
                  "data-highlighted:bg-surface-hover data-[state=checked]:font-semibold",
                  "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
                )}
              >
                <RSelect.ItemText>{item.label}</RSelect.ItemText>
              </RSelect.Item>
            ))}
          </RSelect.Viewport>
        </RSelect.Content>
      </RSelect.Portal>
    </RSelect.Root>
  );
}


