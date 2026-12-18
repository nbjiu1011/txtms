import type { ReactNode } from "react";
import { cn } from "@/shared/lib";
import { Icon } from "@/shared/ui";

export interface PagerProps {
  /** Zero-based page number. */
  page: number;
  totalPages: number;
  onPage: (page: number) => void;
}

/** Page numbers shown around the current one (at most five). */
export function pageWindow(page: number, totalPages: number, size = 5): number[] {
  const start = Math.max(0, Math.min(page - Math.floor(size / 2), totalPages - size));
  return Array.from({ length: Math.min(size, totalPages) }, (_, i) => start + i);
}

/**
 * The guide's page list: the window around the current page, plus the first and the last page behind an
 * ellipsis when they fall outside it (`1 … 10 11 12 13 14 … 999`). `null` marks an ellipsis.
 */
export function pageItems(page: number, totalPages: number): (number | null)[] {
  const window = pageWindow(page, totalPages);
  const items: (number | null)[] = [...window];
  const first = window[0] ?? 0;
  const last = window[window.length - 1] ?? 0;
  if (first > 0) items.unshift(...(first > 1 ? [0, null] : [0]));
  if (last < totalPages - 1) items.push(...(last < totalPages - 2 ? [null, totalPages - 1] : [totalPages - 1]));
  return items;
}

const NUMBER =
  "grid size-[38px] cursor-pointer place-items-center rounded-full border p-0 text-16 font-medium tabular-nums";
const STEP =
  "inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-16 font-medium text-fg-secondary " +
  "hover:text-fg-default disabled:cursor-not-allowed disabled:text-fg-disabled";
const ROUND =
  "grid size-[38px] cursor-pointer place-items-center rounded-full border border-line-subtle bg-surface-default p-0 " +
  "text-icon-default disabled:cursor-not-allowed disabled:text-fg-disabled";

/**
 * Guide `pagination/page-numbers`: 이전 · numbers · 다음 under a paged list (hidden on a single page).
 * PC: 38px round numbers, the current one inverse. Narrow screens (MO): ‹ `n / N` › only.
 */
export function Pager({ page, totalPages, onPage }: PagerProps) {
  if (totalPages <= 1) return null;
  const atStart = page === 0;
  const atEnd = page + 1 >= totalPages;
  return (
    <nav aria-label="페이지" className="flex items-center justify-center border-t border-line-subtle px-4 py-4">
      <div className="flex items-center gap-2 upto-nav:hidden">
        <button type="button" className={cn(STEP, "mr-2")} disabled={atStart} onClick={() => onPage(page - 1)}>
          <Icon name="arrowLeft" size={16} />
          이전
        </button>
        {pageItems(page, totalPages).map((p, i) =>
          p === null ? (
            <span key={`gap-${i}`} aria-hidden="true" className="w-[11px] text-center text-fg-secondary">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-label={`${p + 1} 페이지`}
              aria-current={p === page ? "page" : undefined}
              onClick={() => onPage(p)}
              className={cn(
                NUMBER,
                p === page
                  ? "border-surface-inverse bg-surface-inverse text-fg-inverse"
                  : "border-line-subtle bg-surface-muted text-fg-secondary hover:bg-surface-hover hover:text-fg-default",
              )}
            >
              {p + 1}
            </button>
          ),
        )}
        <button type="button" className={cn(STEP, "ml-2")} disabled={atEnd} onClick={() => onPage(page + 1)}>
          다음
          <Icon name="arrowRight" size={16} />
        </button>
      </div>
      <div className="hidden items-center gap-3 upto-nav:flex">
        <span className="flex gap-1">
          <RoundStep label="첫 페이지" disabled={atStart} onClick={() => onPage(0)}>
            <Icon name="doubleLeft" size={16} />
          </RoundStep>
          <RoundStep label="이전 페이지" disabled={atStart} onClick={() => onPage(page - 1)}>
            <Icon name="arrowLeft" size={16} />
          </RoundStep>
        </span>
        <span className="text-16 font-semibold tabular-nums text-fg-default">
          {page + 1} / {totalPages}
        </span>
        <span className="flex gap-1">
          <RoundStep label="다음 페이지" disabled={atEnd} onClick={() => onPage(page + 1)}>
            <Icon name="arrowRight" size={16} />
          </RoundStep>
          <RoundStep label="마지막 페이지" disabled={atEnd} onClick={() => onPage(totalPages - 1)}>
            <Icon name="doubleRight" size={16} />
          </RoundStep>
        </span>
      </div>
    </nav>
  );
}

function RoundStep({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" aria-label={label} className={ROUND} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}

