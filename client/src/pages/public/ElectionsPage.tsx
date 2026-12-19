import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Vote } from 'lucide-react';
import { publicApi, qk } from '@/services/queries';
import { ElectionCard } from '@/components/ElectionCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { PageHeader } from '@/components/PageHeader';
import { Reveal } from '@/components/Reveal';
import { cn } from '@/lib/utils';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'active', label: 'Open now' },
  { key: 'scheduled', label: 'Upcoming' },
  { key: 'closed', label: 'Closed' },
];

const EMPTY_COPY: Record<string, string> = {
  '': 'The committee has not announced any elections yet.',
  active: 'No election is open for voting right now. Check upcoming elections for the next date.',
  scheduled: 'No elections are scheduled. Announcements appear here first.',
  closed: 'No elections have closed yet.',
};

export function ElectionsPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: qk.publicElections(status, page),
    queryFn: () => publicApi.listElections(status || undefined, page),
  });

  const elections = data?.data ?? [];

  return (
    <div>
      <PageHeader
        title="Elections"
        intro="Every NACOS BUK election, from the ones open now to past results. Register and sign in to vote in an open election."
      >
        <div
          className="inline-flex flex-wrap gap-1 rounded-full border border-charcoal-200 bg-white p-1"
          role="tablist"
          aria-label="Filter elections"
        >
          {FILTERS.map((f) => (
            <button
              key={f.key}
              role="tab"
              aria-selected={status === f.key}
              onClick={() => {
                setStatus(f.key);
                setPage(1);
              }}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200',
                status === f.key
                  ? 'bg-green-950 text-white'
                  : 'text-charcoal-600 hover:text-charcoal-900',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          ) : elections.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-3">
              <EmptyState icon={Vote} title="Nothing here yet" description={EMPTY_COPY[status]} />
            </div>
          ) : (
            elections.map((e, i) => (
              <Reveal key={e.id} delay={(i % 3) * 90}>
                <ElectionCard election={e} />
              </Reveal>
            ))
          )}
        </div>

        {data?.meta && (
          <div className="mt-10">
            <Pagination meta={data.meta} onPage={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}
