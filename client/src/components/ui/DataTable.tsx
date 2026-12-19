import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import { SkeletonRows } from './Skeleton';
import { EmptyState } from './EmptyState';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right' | 'center';
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  rowKey: (row: T) => string;
  empty?: { icon: LucideIcon; title: string; description?: string };
}

const alignClass = (a?: Column<unknown>['align']) =>
  a === 'right' ? 'text-right' : a === 'center' ? 'text-center' : '';

export function DataTable<T>({ columns, rows, loading, rowKey, empty }: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="card p-5">
        <SkeletonRows rows={6} />
      </div>
    );
  }

  if (rows.length === 0 && empty) {
    return <EmptyState icon={empty.icon} title={empty.title} description={empty.description} />;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-charcoal-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-charcoal-200 bg-paper text-left text-charcoal-600">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={`whitespace-nowrap px-5 py-3.5 font-semibold ${alignClass(c.align)}`}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-100">
            {rows.map((row, i) => (
              <tr
                key={rowKey(row)}
                className="fade-up transition-colors hover:bg-green-50/50"
                style={{ ['--d' as string]: `${Math.min(i, 12) * 25}ms` }}
              >
                {columns.map((c) => (
                  <td key={c.key} className={`px-5 py-3.5 ${alignClass(c.align)} ${c.className ?? ''}`}>
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
