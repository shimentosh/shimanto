import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Right-align numbers. */
  align?: 'left' | 'right';
  /** Hide on small screens (the row still links to the detail page). */
  hideOnMobile?: boolean;
  className?: string;
}

export interface DataTableProps<T> {
  columns: Array<Column<T>>;
  rows: T[];
  rowKey: (row: T) => string;
  /** Whole-row link (keyboard users get the first cell as the link). */
  rowHref?: (row: T) => string;
  caption?: string;
  empty?: ReactNode;
  className?: string;
  /** Adds a checkbox per row (and one to pick every row shown) for bulk actions. */
  selection?: { selected: ReadonlySet<string>; onChange: (next: Set<string>) => void };
}

function Tick({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      checked={checked}
      ref={(el) => {
        if (el) el.indeterminate = Boolean(indeterminate);
      }}
      onChange={(e) => onChange(e.target.checked)}
      onClick={(e) => e.stopPropagation()}
      className="accent-ink relative z-10 size-[18px] cursor-pointer align-middle"
    />
  );
}

/**
 * A plain, readable table: hairline rows, no zebra, no boxes. Columns marked `hideOnMobile`
 * collapse on small screens so rows stay one line.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  rowHref,
  caption,
  empty,
  className,
  selection,
}: DataTableProps<T>) {
  if (rows.length === 0 && empty) return <>{empty}</>;
  const keys = rows.map(rowKey);
  const picked = selection ? keys.filter((k) => selection.selected.has(k)).length : 0;
  const toggleAll = (on: boolean) => {
    if (!selection) return;
    const next = new Set(selection.selected);
    for (const k of keys) {
      if (on) next.add(k);
      else next.delete(k);
    }
    selection.onChange(next);
  };
  const toggle = (key: string, on: boolean) => {
    if (!selection) return;
    const next = new Set(selection.selected);
    if (on) next.add(key);
    else next.delete(key);
    selection.onChange(next);
  };
  return (
    <div className={cn('-mx-1 overflow-x-auto', className)}>
      <table className="w-full border-collapse text-left text-[15px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-ink/10 border-b">
            {selection && (
              <th scope="col" className="w-10 py-2.5 pr-1 pl-1 sm:pl-3">
                <Tick
                  label="Select all shown"
                  checked={picked > 0 && picked === keys.length}
                  indeterminate={picked > 0 && picked < keys.length}
                  onChange={toggleAll}
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  'text-ink-soft px-1 py-2.5 text-[13px] font-medium whitespace-nowrap first:pl-1 sm:px-3',
                  col.align === 'right' && 'text-right',
                  col.hideOnMobile && 'hidden md:table-cell',
                  col.className,
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const href = rowHref?.(row);
            const key = rowKey(row);
            const on = selection?.selected.has(key) ?? false;
            return (
              <tr
                key={key}
                className={cn(
                  'border-ink/[0.07] border-b last:border-b-0',
                  href && 'hover:bg-ink/[0.025] relative',
                  on && 'bg-ink/[0.04]',
                )}
              >
                {selection && (
                  <td className="w-10 py-3.5 pr-1 pl-1 align-middle sm:pl-3">
                    <Tick label="Select row" checked={on} onChange={(v) => toggle(key, v)} />
                  </td>
                )}
                {columns.map((col, i) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-1 py-3.5 align-middle sm:px-3',
                      col.align === 'right' && 'text-right tabular-nums',
                      col.hideOnMobile && 'hidden md:table-cell',
                      col.className,
                    )}
                  >
                    {href && i === 0 ? (
                      <Link
                        href={href}
                        className="font-medium after:absolute after:inset-0 hover:underline"
                      >
                        {col.cell(row)}
                      </Link>
                    ) : (
                      col.cell(row)
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** "Load more" for keyset-paginated lists. */
export function LoadMore({
  onClick,
  loading,
  hasMore,
}: {
  onClick: () => void;
  loading?: boolean;
  hasMore: boolean;
}) {
  if (!hasMore) return null;
  return (
    <div className="mt-6 flex justify-center">
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        className="border-ink/15 hover:border-ink/40 rounded-pill h-10 border px-5 text-[15px] font-medium disabled:opacity-50"
      >
        {loading ? 'Loading…' : 'Load more'}
      </button>
    </div>
  );
}
