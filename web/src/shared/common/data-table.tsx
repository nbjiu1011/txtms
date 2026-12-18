"use client";

import { createColumnHelper, tableFeatures, useTable, type RowData } from "@tanstack/react-table";
import { useMemo, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/shared/lib";
import { Pager } from "./pager";

/** A column of {@link DataTable}. */
export interface DataTableColumn<T> {
  id?: string;
  /** Header text. */
  name: ReactNode;
  cell: (row: T) => ReactNode;
  /** Fixed width (`"120px"`). */
  width?: string;
  minWidth?: string;
  /** Takes the remaining width (the main text column). */
  grow?: number;
  right?: boolean;
  center?: boolean;
  /** Lets the text wrap (default: one line). */
  wrap?: boolean;
  /**
   * The cell holds its own control (button, link, input) — documentation only: a click on any control in any cell
   * stays with that control, and a click anywhere else in the row (the cell's empty space included) opens the row.
   */
  rowAction?: boolean;
}

export interface DataTablePage {
  /** Zero-based page. */
  number: number;
  size: number;
  totalElements: number;
}

export interface DataTableProps<T> {
  /** Accessible name of the table. */
  label: string;
  columns: DataTableColumn<T>[];
  data: T[];
  /** Field with a unique value per row (default `id`). */
  keyField?: string;
  /** Row click (opens the detail). Give one column a {@link RowLink} so keyboard users reach it too. */
  onRowClick?: (row: T) => void;
  /** Server paging: the current page from the API; `onPage` gets the zero-based page to load. */
  page?: DataTablePage;
  onPage?: (page: number) => void;
  loading?: boolean;
  /** Shown instead of rows when there are none (default 표시할 항목이 없습니다). */
  empty?: ReactNode;
  className?: string;
}

const features = tableFeatures({});

/**
 * The list table of every screen, on TanStack Table (headless: the markup and styles are ours). A click anywhere
 * on a row opens its detail — the whole highlighted row is the target — except on a control inside a cell (its own
 * button, link or input), which keeps the click. Paging is done by the server
 * (`page` / `onPage`, 20 rows) with the app {@link Pager}. No client sorting — the API orders lists.
 */
export function DataTable<T extends RowData>({
  label,
  columns,
  data,
  keyField = "id",
  onRowClick,
  page,
  onPage,
  loading,
  empty,
  className,
}: DataTableProps<T>) {
  const defs = useMemo(() => {
    const helper = createColumnHelper<typeof features, T>();
    return helper.columns(
      columns.map((c, i) =>
        helper.display({
          id: c.id ?? `col-${i}`,
          header: () => c.name,
          cell: (ctx) => c.cell(ctx.row.original),
        }),
      ),
    );
  }, [columns]);
  const byId = useMemo(() => new Map(columns.map((c, i) => [c.id ?? `col-${i}`, c])), [columns]);
  const table = useTable({
    features,
    columns: defs,
    data,
    getRowId: (row: T, index: number) => {
      const key = (row as Record<string, unknown>)[keyField];
      return key === undefined || key === null ? String(index) : String(key);
    },
  });

  const totalPages = page ? Math.ceil(page.totalElements / page.size) : 0;
  const rows = table.getRowModel().rows;
  const clickable = !!onRowClick;

  return (
    <div className={cn("overflow-x-auto", className)} aria-busy={loading || undefined}>
      <table aria-label={label} className="w-full border-collapse text-14 text-fg-default">
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const col = byId.get(header.column.id);
                return (
                  <th
                    key={header.id}
                    scope="col"
                    style={layout(col)}
                    className={cn(
                      "h-10 border-b border-line-subtle bg-surface-muted px-3 text-left align-middle text-13 font-semibold whitespace-nowrap text-fg-secondary",
                      col?.right && "text-right",
                      col?.center && "text-center",
                    )}
                  >
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="px-3 py-7.5 text-center text-fg-secondary">
                불러오는 중…
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="p-0">
                {empty ?? <div className="px-3 py-7.5 text-center text-fg-secondary">표시할 항목이 없습니다.</div>}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={row.id}
                onClick={clickable ? (event) => openFromRow(event, () => onRowClick(row.original)) : undefined}
                className={cn(
                  "border-b border-line-subtle last:border-b-0",
                  clickable && "cursor-pointer hover:bg-surface-muted",
                )}
              >
                {row.getAllCells().map((cell) => {
                  const col = byId.get(cell.column.id);
                  return (
                    <td
                      key={cell.id}
                      style={layout(col)}
                      className={cn(
                        "h-[46px] px-3 py-2 align-middle",
                        !col?.wrap && "whitespace-nowrap",
                        col?.right && "text-right",
                        col?.center && "text-center",
                      )}
                    >
                      <table.FlexRender cell={cell} />
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {page && !loading && totalPages > 1 ? (
        <Pager page={page.number} totalPages={totalPages} onPage={(p: number) => onPage?.(p)} />
      ) : null}
    </div>
  );
}

/** Column width rules: a fixed `width`, a `minWidth`, or nothing (the growing main column takes the rest). */
function layout<T>(col: DataTableColumn<T> | undefined): CSSProperties | undefined {
  if (!col) return undefined;
  if (col.width) return { width: col.width, minWidth: col.minWidth ?? col.width };
  if (col.minWidth) return { minWidth: col.minWidth };
  return undefined;
}

/** Controls inside a cell: their clicks are theirs (a {@link RowLink} opens the row itself). */
const CONTROLS = "button, a[href], input, select, textarea, label, summary, [role='button'], [role='checkbox'], [role='link']";

/**
 * A row click opens the row — anywhere in it, empty cell space included — unless it lands on a control inside the
 * row or ends a text selection (copying a value must not navigate).
 */
function openFromRow(event: MouseEvent<HTMLTableRowElement>, open: () => void) {
  const target = event.target instanceof Element ? event.target : null;
  const control = target?.closest(CONTROLS);
  if (control && event.currentTarget.contains(control)) return;
  if (typeof window !== "undefined" && window.getSelection?.()?.toString()) return;
  open();
}

/**
 * The cell text that opens the row, as a real button: keyboard and screen-reader users reach the detail through it.
 * Put it in a `rowAction` column, so a click is not counted twice.
 */
export function RowLink({ onClick, children, label }: { onClick: () => void; children: ReactNode; label?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="cursor-pointer border-0 bg-transparent p-0 text-left font-medium text-fg-default hover:underline focus-visible:underline"
    >
      {children}
    </button>
  );
}
