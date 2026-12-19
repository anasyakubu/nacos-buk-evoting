import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Info, Users, CalendarClock, Share2 } from 'lucide-react';
import { publicApi, qk } from '@/services/queries';
import { FullPageSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CandidateCard } from '@/components/CandidateCard';
import { CandidateProfileModal } from '@/components/CandidateProfileModal';
import { CountdownTimer } from '@/components/CountdownTimer';
import { PageHeader } from '@/components/PageHeader';
import { Reveal } from '@/components/Reveal';
import { useToast } from '@/store/ToastContext';
import { ELECTION_STATUS_META, formatDateTime, positionId, cn } from '@/lib/utils';
import type { Candidate, Position } from '@/types';

export function ElectionDetailsPage() {
  const { slug = '' } = useParams();
  const toast = useToast();
  const [selected, setSelected] = useState<{ candidate: Candidate; positionTitle: string } | null>(
    null,
  );

  const { data, isLoading, isError } = useQuery({
    queryKey: qk.publicElection(slug),
    queryFn: () => publicApi.getElection(slug),
    enabled: !!slug,
  });

  const grouped = useMemo(() => {
    if (!data) return [];
    return data.positions
      .slice()
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((pos) => ({
        position: pos,
        candidates: data.candidates.filter((c) => positionId(c.positionId) === pos.id),
      }));
  }, [data]);

  if (isLoading) return <FullPageSpinner />;
  if (isError || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon={Info}
          title="Election not found"
          description="This election may have been removed or is not public yet. Check the elections list for the correct link."
          action={
            <Link to="/elections" className="btn-secondary">
              Back to elections
            </Link>
          }
        />
      </div>
    );
  }

  const { election } = data;
  const status = election.effectiveStatus || election.status;
  const meta = ELECTION_STATUS_META[status];
  const votingOpen = election.votingOpen ?? status === 'active';
  const showResults = election.finalResultsPublished || election.liveResultsEnabled;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: election.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied');
      }
    } catch {
      /* user cancelled share */
    }
  };

  return (
    <div>
      <PageHeader
        tone="forest"
        back={{ to: '/elections', label: 'All elections' }}
        title={election.title}
        intro={election.description}
        aside={
          status === 'active' ? (
            <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/15">
              <CountdownTimer tone="dark" target={election.endDateTime} label="Voting closes in" />
            </div>
          ) : status === 'scheduled' ? (
            <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/15">
              <CountdownTimer tone="dark" target={election.startDateTime} label="Voting opens in" />
            </div>
          ) : undefined
        }
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-green-100">
          <span className="rounded-full bg-white px-1 py-0.5">
            <StatusBadge label={meta.label} tone={meta.tone} />
          </span>
          <span className="flex items-center gap-2">
            <CalendarClock size={16} className="text-green-300" />
            {formatDateTime(election.startDateTime)} to {formatDateTime(election.endDateTime)}
          </span>
          <span className="flex items-center gap-2">
            <Users size={16} className="text-green-300" />
            {data.positions.length} offices, {data.candidates.length} candidates
          </span>
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          {votingOpen && (
            <Link to={`/vote/${election.slug}`} className="btn bg-white px-6 py-3 text-green-950 hover:bg-green-100">
              Open my ballot
            </Link>
          )}
          {showResults && (
            <Link
              to={`/elections/${election.slug}/results`}
              className="btn border border-white/40 px-6 py-3 text-white hover:bg-white/10"
            >
              <BarChart3 size={18} /> {election.finalResultsPublished ? 'Final results' : 'Live results'}
            </Link>
          )}
          <button onClick={share} className="btn px-4 py-3 text-green-100 hover:bg-white/10">
            <Share2 size={17} /> Share
          </button>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-12 lg:grid-cols-[220px_1fr]">
          {/* Office index */}
          {grouped.length > 0 && (
            <nav className="hidden lg:block" aria-label="Offices on this ballot">
              <div className="sticky top-28">
                <p className="text-sm font-semibold text-charcoal-900">Offices</p>
                <ol className="mt-4 space-y-1 border-l border-charcoal-200">
                  {grouped.map(({ position, candidates }) => (
                    <li key={position.id}>
                      <a
                        href={`#office-${position.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          document
                            .getElementById(`office-${position.id}`)
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="-ml-px flex items-center justify-between border-l-2 border-transparent py-1.5 pl-4 text-sm text-charcoal-600 hover:border-green-600 hover:text-charcoal-900"
                      >
                        {position.title}
                        <span className="text-xs text-charcoal-400">{candidates.length}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          )}

          <div className={cn(grouped.length === 0 && 'lg:col-span-2')}>
            {election.instructions && (
              <div className="mb-12 flex gap-4 rounded-2xl border border-green-600/25 bg-green-50 p-5">
                <Info size={20} className="mt-0.5 shrink-0 text-green-700" />
                <div>
                  <h2 className="font-semibold text-green-900">How to vote in this election</h2>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-green-800">
                    {election.instructions}
                  </p>
                </div>
              </div>
            )}

            {grouped.length === 0 ? (
              <EmptyState
                icon={Users}
                title="Candidates not announced"
                description="Candidates appear here after the committee finishes screening."
              />
            ) : (
              <div className="space-y-16">
                {grouped.map(({ position, candidates }) => (
                  <PositionSection
                    key={position.id}
                    position={position}
                    candidates={candidates}
                    onView={(c) => setSelected({ candidate: c, positionTitle: position.title })}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <CandidateProfileModal
        open={!!selected}
        candidate={selected?.candidate ?? null}
        positionTitle={selected?.positionTitle}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

function PositionSection({
  position,
  candidates,
  onView,
}: {
  position: Position;
  candidates: Candidate[];
  onView: (c: Candidate) => void;
}) {
  return (
    <section id={`office-${position.id}`} className="scroll-mt-28">
      <Reveal>
        <div className="flex items-baseline justify-between gap-4 border-b-2 border-charcoal-900 pb-3">
          <h2 className="display-md text-2xl text-charcoal-900 sm:text-3xl">{position.title}</h2>
          <span className="shrink-0 text-sm text-charcoal-500">
            {candidates.length} {candidates.length === 1 ? 'candidate' : 'candidates'}
          </span>
        </div>
        {position.description && (
          <p className="mt-3 max-w-2xl text-charcoal-600">{position.description}</p>
        )}
      </Reveal>
      {candidates.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-charcoal-300 bg-white px-4 py-8 text-center text-sm text-charcoal-500">
          No approved candidates for this office yet.
        </p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {candidates.map((c, i) => (
            <Reveal key={c.id} delay={i * 90}>
              <CandidateCard
                fullName={c.fullName}
                department={c.department}
                level={c.level}
                campaignSlogan={c.campaignSlogan}
                imageUrl={c.imageUrl}
                onViewProfile={() => onView(c)}
              />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
