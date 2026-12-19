import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Info,
  Lock,
  Vote,
  Clock,
} from 'lucide-react';
import { voteApi, qk } from '@/services/queries';
import { ApiError } from '@/lib/api';
import { useToast } from '@/store/ToastContext';
import { FullPageSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { CountdownTimer } from '@/components/CountdownTimer';
import {
  VotingProgress,
  BallotReview,
  VoteConfirmationModal,
  VoteReceiptCard,
} from '@/components/Voting';
import { initials } from '@/lib/utils';
import { PageHeader } from '@/components/PageHeader';
import { Thumbprint } from '@/components/Thumbprint';
import type { BallotPosition } from '@/types';

type Phase = 'vote' | 'review';

export function VotingPage() {
  const { slug = '' } = useParams();
  const toast = useToast();
  const idempotencyKey = useRef<string>(
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`,
  );

  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [phase, setPhase] = useState<Phase>('vote');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{ receiptCode: string; submittedAt?: string } | null>(
    null,
  );

  const { data, isLoading, isError, error } = useQuery({
    queryKey: qk.ballot(slug),
    queryFn: () => voteApi.getBallot(slug),
    enabled: !!slug,
    retry: false,
  });

  // If the student has already voted, load the receipt.
  const { data: receiptData } = useQuery({
    queryKey: qk.receipt(slug),
    queryFn: () => voteApi.receipt(slug),
    enabled: !!slug && !!data?.hasVoted,
  });

  const positions = useMemo<BallotPosition[]>(() => data?.ballot ?? [], [data]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [phase]);

  if (isLoading) return <FullPageSpinner />;

  if (isError) {
    const status = error instanceof ApiError ? error.status : 0;
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          icon={status === 403 ? Lock : Info}
          title={status === 403 ? 'You are not eligible to vote here' : 'Ballot unavailable'}
          description={
            error instanceof ApiError
              ? error.message
              : 'We could not load this ballot. Please try again later.'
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

  if (!data) return null;

  // Already voted → show receipt.
  if (data.hasVoted || receipt) {
    const code = receipt?.receiptCode || receiptData?.receiptCode || '—';
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <VoteReceiptCard
          receiptCode={code}
          submittedAt={receipt?.submittedAt || receiptData?.submittedAt}
          electionTitle={data.election.title}
          qrDataUrl={receiptData?.qrDataUrl}
        />
        <div className="mt-6 flex justify-center gap-3">
          <Link to={`/elections/${slug}`} className="btn-secondary">
            Back to election
          </Link>
          <Link to="/elections" className="btn-ghost">
            All elections
          </Link>
        </div>
      </div>
    );
  }

  // Voting not open.
  if (!data.votingOpen) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          icon={Clock}
          title="Voting is not open"
          description={
            data.votingClosedReason ||
            'This election is not currently accepting votes. Please check the schedule.'
          }
          action={
            <Link to={`/elections/${slug}`} className="btn-secondary">
              Back to election
            </Link>
          }
        />
      </div>
    );
  }

  const select = (positionId: string, candidateId: string, max: number) => {
    setSelections((prev) => {
      const current = prev[positionId] ?? [];
      // Single-choice behaviour when max is 1; toggle off if same.
      if (max <= 1) {
        return { ...prev, [positionId]: current[0] === candidateId ? [] : [candidateId] };
      }
      // Multi-choice up to max.
      if (current.includes(candidateId)) {
        return { ...prev, [positionId]: current.filter((id) => id !== candidateId) };
      }
      if (current.length >= max) {
        toast.info(`You can select up to ${max} for this position.`);
        return prev;
      }
      return { ...prev, [positionId]: [...current, candidateId] };
    });
  };

  const selectedCount = positions.filter((p) => (selections[p.position.id]?.length ?? 0) > 0).length;

  const submit = async () => {
    setSubmitting(true);
    try {
      const payload = positions
        .filter((p) => (selections[p.position.id]?.length ?? 0) > 0)
        .map((p) => ({ positionId: p.position.id, candidateIds: selections[p.position.id] }));

      const res = await voteApi.submit(slug, payload, idempotencyKey.current);
      setReceipt({ receiptCode: res.receiptCode, submittedAt: res.submittedAt });
      setConfirmOpen(false);
      toast.success(res.alreadyVoted ? 'You have already voted.' : 'Your vote has been recorded.');
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to submit vote.';
      toast.error(message);
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        back={{ to: `/elections/${slug}`, label: data.election.title }}
        title={phase === 'vote' ? 'Mark your ballot' : 'Check your ballot'}
        intro={
          phase === 'vote'
            ? 'Tap a candidate to put your thumbprint in their box. Tap again to remove it.'
            : 'This is exactly what will be submitted. Once you submit, it cannot be changed.'
        }
        aside={<CountdownTimer target={data.election.endDateTime} label="Voting closes in" />}
      />

      {/* Sticky progress */}
      <div className="sticky top-[72px] z-30 border-b border-charcoal-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-3">
          <div className="flex-1">
            <VotingProgress positions={positions} selections={selections} />
          </div>
          {phase === 'vote' ? (
            <button className="btn-dark shrink-0" onClick={() => setPhase('review')}>
              Review ballot <ArrowRight size={16} />
            </button>
          ) : (
            <button
              className="btn-ink shrink-0"
              onClick={() => setConfirmOpen(true)}
              disabled={selectedCount === 0}
            >
              <Vote size={16} /> Submit vote
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10">
        {data.election.instructions && phase === 'vote' && (
          <div className="mb-10 flex gap-4 rounded-2xl border border-green-600/25 bg-green-50 p-5">
            <Info size={20} className="mt-0.5 shrink-0 text-green-700" />
            <p className="whitespace-pre-line text-sm leading-relaxed text-green-800">
              {data.election.instructions}
            </p>
          </div>
        )}

        {phase === 'vote' ? (
          <>
            <div className="space-y-12">
              {positions.map((p, idx) => {
                const multi = p.position.maxVotesPerVoter > 1;
                return (
                  <fieldset
                    key={p.position.id}
                    className="paper-grain rounded-3xl border border-charcoal-200 bg-white shadow-card"
                  >
                    <legend className="sr-only">{p.position.title}</legend>
                    <div className="flex items-baseline justify-between gap-4 border-b-2 border-dashed border-charcoal-200 px-6 py-5">
                      <div>
                        <p className="text-sm text-charcoal-500">
                          Office {idx + 1} of {positions.length}
                        </p>
                        <h2 className="display-md mt-1 text-2xl text-charcoal-900">
                          {p.position.title}
                        </h2>
                      </div>
                      <span className="shrink-0 text-sm text-charcoal-500">
                        {multi ? `Choose up to ${p.position.maxVotesPerVoter}` : 'Choose one'}
                      </span>
                    </div>
                    {p.position.description && (
                      <p className="px-6 pt-4 text-sm text-charcoal-600">{p.position.description}</p>
                    )}

                    {p.candidates.length === 0 ? (
                      <p className="px-6 py-8 text-sm text-charcoal-500">
                        No candidates are contesting this office.
                      </p>
                    ) : (
                      <div className="divide-y divide-charcoal-200 px-6">
                        {p.candidates.map((c) => {
                          const checked = (selections[p.position.id] ?? []).includes(c.id);
                          return (
                            <label
                              key={c.id}
                              className="group flex cursor-pointer items-center gap-4 py-4 focus-within:outline-none"
                            >
                              <input
                                type={multi ? 'checkbox' : 'radio'}
                                name={p.position.id}
                                className="peer sr-only"
                                checked={checked}
                                onChange={() =>
                                  select(p.position.id, c.id, p.position.maxVotesPerVoter)
                                }
                              />
                              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-green-50" aria-hidden="true">
                                {c.imageUrl ? (
                                  <img src={c.imageUrl} alt="" className="h-full w-full object-cover" />
                                ) : (
                                  <div className="display-md flex h-full w-full items-center justify-center text-lg text-green-700">
                                    {initials(c.fullName)}
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-lg font-semibold text-charcoal-900">{c.fullName}</p>
                                <p className="truncate text-sm text-charcoal-500">
                                  {[c.department, c.level].filter(Boolean).join(', ')}
                                </p>
                                {c.campaignSlogan && (
                                  <p className="truncate text-sm italic text-ink-600">
                                    “{c.campaignSlogan}”
                                  </p>
                                )}
                              </div>
                              <span
                                className={`relative flex h-16 w-16 shrink-0 items-center justify-center border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ink-500 peer-focus-visible:ring-offset-2 ${
                                  checked
                                    ? 'border-ink-600 bg-ink-50'
                                    : 'border-charcoal-300 group-hover:border-charcoal-900'
                                }`}
                                aria-hidden="true"
                              >
                                {checked && (
                                  <span className="relative">
                                    <span className="ink-bloom absolute inset-0 -m-3 rounded-full bg-ink-500/40" />
                                    <Thumbprint size={42} animate className="relative text-ink-600" />
                                  </span>
                                )}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </fieldset>
                );
              })}
            </div>

            <div className="mt-10 flex items-center justify-between gap-4 border-t border-charcoal-200 pt-6">
              <p className="text-sm text-charcoal-600">
                {selectedCount} of {positions.length} offices marked
              </p>
              <button className="btn-dark" onClick={() => setPhase('review')}>
                Review ballot <ArrowRight size={16} />
              </button>
            </div>
          </>
        ) : (
          <>
            <BallotReview
              positions={positions}
              selections={selections}
              onEdit={() => setPhase('vote')}
            />

            {selectedCount < positions.length && (
              <p className="mt-6 rounded-2xl border border-gold-400/50 bg-gold-50 px-5 py-4 text-sm text-gold-900">
                {positions.length - selectedCount} office(s) are blank. Go back to mark them, or
                submit and abstain on those offices.
              </p>
            )}

            <div className="mt-10 flex items-center justify-between gap-4 border-t border-charcoal-200 pt-6">
              <button className="btn-secondary" onClick={() => setPhase('vote')}>
                <ArrowLeft size={16} /> Back to ballot
              </button>
              <button
                className="btn-ink px-6 py-3"
                onClick={() => setConfirmOpen(true)}
                disabled={selectedCount === 0}
              >
                <Vote size={18} /> Submit vote
              </button>
            </div>
          </>
        )}
      </div>

      <VoteConfirmationModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={submit}
        submitting={submitting}
        selectedCount={selectedCount}
        totalPositions={positions.length}
      />
    </div>
  );
}
