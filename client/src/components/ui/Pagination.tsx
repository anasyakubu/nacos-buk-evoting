import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PageMeta } from '@/types';

export function Pagination({
  meta,
  onPage,
}: {
  meta: PageMeta;
  onPage: (page: number) => void;
}) {
  if (meta.totalPages <= 1) return null;
  return (
    <nav className="flex items-center justify-between gap-4 pt-2" aria-label="Pagination">
      <p className="text-sm text-charcoal-600">
        Page <span className="font-semibold text-charcoal-900">{meta.page}</span> of{' '}
        {meta.totalPages}, {meta.total.toLocaleString()} in total
      </p>
      <div className="flex gap-1 rounded-full border border-charcoal-200 bg-white p-1">
        <button
          className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal-700 hover:bg-charcoal-100 disabled:opacity-40 disabled:hover:bg-transparent"
          disabled={meta.page <= 1}
          onClick={() => onPage(meta.page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal-700 hover:bg-charcoal-100 disabled:opacity-40 disabled:hover:bg-transparent"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPage(meta.page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </nav>
  );
}
