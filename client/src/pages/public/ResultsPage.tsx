import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Lock, Printer, RefreshCw } from 'lucide-react';
import { publicApi, qk } from '@/services/queries';
import { FullPageSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { ResultsChart, TurnoutRing } from '@/components/Results';
import { PageHeader } from '@/components/PageHeader';
import { Reveal } from '@/components/Reveal';
import { formatDateTime } from '@/lib/utils';

export function ResultsPage() {
  const { slug = '' } = useParams();
  const { data, isLoading, isFetching } = useQuery({
    queryKey: qk.publicResults(slug),
    queryFn: () => publicApi.getResults(slug),
    enabled: !!slug,
    refetchInterval: 15_000, // keep live results fresh
  });

  if (isLoading) return <FullPageSpinner />;

  if (!data || !data.available) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon={Lock}
          title="Results are not published yet"
          description={
            data?.reason ||
            'The committee publishes results after voting closes and the tally is certified. Check back later.'
          }
          action={
            <Link to={`/elections/${slug}`} className="btn-secondary">
              <ArrowLeft size={16} /> Back to election
            </Link>
          }
        />
      </div>
    );
  }

  const { election, turnout, positions, isFinal } = data;

  return (
    <div>
      <PageHeader
        tone="forest"
        back={{ to: `/elections/${slug}`, label: election?.title ?? 'Election' }}
        title={isFinal ? 'Final results' : 'Live results'}
        intro={
          isFinal
            ? 'Certified by the returning officer and published by the committee.'
            : 'Provisional counts while voting is open. They refresh every 15 seconds and can change until the committee publishes final results.'
        }
        aside={turnout ? <TurnoutRing pct={turnout.turnoutPercentage} /> : undefined}
      >
        {turnout && (
          <dl className="grid max-w-md grid-cols-2 gap-6">
            <div>
              <dt className="text-sm text-green-200">Ballots cast</dt>
              <dd className="display-md mt-1 text-4xl tabular-nums">
                {turnout.votesCast.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-green-200">Eligible voters</dt>
              <dd className="display-md mt-1 text-4xl tabular-nums">
                {turnout.eligibleVoters.toLocaleString()}
              </dd>
            </div>
          </dl>
        )}
      </PageHeader>

      <div className="mx-auto max-w-5xl px-4 py-14">
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-charcoal-500">
          <p className="flex items-center gap-2">
            {!isFinal && (
              <RefreshCw size={14} className={isFetching ? 'animate-spin text-green-600' : ''} />
            )}
            {data.generatedAt && <>Updated {formatDateTime(data.generatedAt)}</>}
          </p>
          <button onClick={() => window.print()} className="btn-ghost px-3 py-1.5">
            <Printer size={16} /> Print results
          </button>
        </div>

        <div className="mt-8 space-y-6">
          {positions?.map((p, i) => (
            <Reveal key={p.positionId} delay={i === 0 ? 0 : 60}>
              <section className="rounded-3xl border border-charcoal-200 bg-white p-6 sm:p-8">
                <div className="flex items-baseline justify-between gap-4 border-b border-charcoal-200 pb-4">
                  <h2 className="display-md text-2xl text-charcoal-900">{p.title}</h2>
                  <span className="shrink-0 text-sm text-charcoal-500">
                    {p.totalVotes.toLocaleString()} votes
                  </span>
                </div>
                <div className="mt-6">
                  <ResultsChart position={p} isFinal={!!isFinal} />
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
