"use client";

import { Tabs, ToggleGroup } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib";

/* ---------- SubTabs ---------- */

export interface SubTabItem<K extends string> {
  key: K;
  label: ReactNode;
  count?: number;
}

export interface SubTabsProps<K extends string> {
  items: SubTabItem<K>[];
  value: K;
  onChange: (key: K) => void;
  label: string;
  className?: string;
}

/**
 * Section tabs (the guide has no tab component: selected = default text, SemiBold, 2px brand underline), on radix Tabs (arrow keys
 * move between tabs, Enter/Space selects). Only the tab list is rendered: the caller renders the
 * selected section itself, so the triggers carry no `aria-controls`.
 */
export function SubTabs<K extends string>({ items, value, onChange, label, className }: SubTabsProps<K>) {
  return (
    <Tabs.Root value={value} onValueChange={(next) => onChange(next as K)} activationMode="manual">
      <Tabs.List
        aria-label={label}
        // Horizontal scroll only (overflow-x: auto alone turns overflow-y to auto as well). The 1px baseline is an
        // inset shadow, so the tabs' underline sits on it without a border that would overflow the list.
        className={cn(
          "mb-5 flex gap-5 overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_var(--border-subtle)]",
          className,
        )}
      >
        {items.map((item) => (
          <Tabs.Trigger
            key={item.key}
            value={item.key}
            aria-controls={undefined}
            // radix selects on mousedown; a click alone (screen readers, scripted clicks) must select too
            onClick={() => {
              if (item.key !== value) onChange(item.key);
            }}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 border-0 border-b-2 border-transparent bg-transparent px-0 py-2.5",
              "whitespace-nowrap text-15 font-medium text-fg-secondary hover:text-fg-default",
              "data-[state=active]:border-line-brand data-[state=active]:font-semibold data-[state=active]:text-fg-default",
            )}
          >
            {item.label}
            {item.count !== undefined ? (
              <span className="rounded-pill bg-surface-muted px-1.5 text-12 font-semibold text-fg-secondary">{item.count}</span>
            ) : null}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </Tabs.Root>
  );
}

/* ---------- Seg ---------- */

export interface SegProps<K extends string> {
  options: { key: K; label: ReactNode }[];
  value: K | null;
  onChange: (key: K) => void;
  label: string;
  className?: string;
}

/**
 * Segmented single choice (guide ghost-menu look; selected = inverse fill), on radix ToggleGroup (single): arrow keys move
 * between options. Clicking the selected option keeps it selected.
 */
export function Seg<K extends string>({ options, value, onChange, label, className }: SegProps<K>) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value ?? ""}
      onValueChange={(next) => {
        if (next) onChange(next as K);
      }}
      aria-label={label}
      className={cn("inline-flex overflow-hidden rounded-button border border-line-subtle", className)}
    >
      {options.map((opt) => (
        <ToggleGroup.Item
          key={opt.key}
          value={opt.key}
          className={cn(
            "h-9 cursor-pointer border-0 border-r border-line-subtle bg-surface-muted px-2.5 text-15 font-medium text-fg-default last:border-r-0",
            "hover:bg-surface-hover data-[state=on]:bg-surface-inverse data-[state=on]:font-semibold data-[state=on]:text-fg-inverse",
          )}
        >
          {opt.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
