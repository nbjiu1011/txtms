"use client";

import { createColumnHelper, tableFeatures, useTable, type RowData } from "@tanstack/react-table";
import { useMemo, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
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
  /** The cell holds its own control (button, link): clicks on it do not count as a row click. */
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
 * on a row opens its detail; cells of `rowAction` columns keep their own buttons. Paging is done by the server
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
      <table aria-label={label} className="w-full border-collapse text-[13px] text-ink">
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
                      "h-[38px] border-b border-line px-3 text-left align-middle text-[12px] font-medium whitespace-nowrap text-sub",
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
              <td colSpan={columns.length} className="px-3 py-8 text-center text-sub">
                불러오는 중…
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="p-0">
                {empty ?? <div className="px-3 py-8 text-center text-sub">표시할 항목이 없습니다.</div>}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={row.id}
                onClick={clickable ? () => openFromRow(() => onRowClick(row.original)) : undefined}
                className={cn(
                  "border-b border-line last:border-b-0",
                  clickable && "cursor-pointer hover:bg-indigo-soft",
                )}
              >
                {row.getAllCells().map((cell) => {
                  const col = byId.get(cell.column.id);
                  return (
                    <td
                      key={cell.id}
                      style={layout(col)}
                      onClick={col?.rowAction ? stop : undefined}
                      onKeyDown={col?.rowAction ? stopKeys : undefined}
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

/** A row click opens the row, unless it ends a text selection (copying a value must not navigate). */
function openFromRow(open: () => void) {
  if (typeof window !== "undefined" && window.getSelection?.()?.toString()) return;
  open();
}

/** Clicks inside a `rowAction` cell belong to its own controls. */
function stop(event: MouseEvent) {
  event.stopPropagation();
}

function stopKeys(event: KeyboardEvent) {
  event.stopPropagation();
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
      className="cursor-pointer border-0 bg-transparent p-0 text-left font-medium text-ink hover:underline focus-visible:underline"
    >
      {children}
    </button>
  );
}
