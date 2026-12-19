import { Trophy } from 'lucide-react';
import type { PositionResult } from '@/types';
import { initials, cn } from '@/lib/utils';
import { useReveal } from './Reveal';

/**
 * Horizontal bars that grow when scrolled into view. The leader's bar is ink
 * violet; the rest are green. Width is share of votes cast for the office.
 */
export function ResultsChart({
  position,
  isFinal = true,
}: {
  position: PositionResult;
  isFinal?: boolean;
}) {
  const { ref, inView } = useReveal<HTMLOListElement>(0.25);
  const max = Math.max(1, ...position.candidates.map((c) => c.votes));

  if (position.candidates.length === 0) {
    return <p className="text-sm text-charcoal-500">No candidates contested this office.</p>;
  }

  return (
    <ol ref={ref} className={cn('space-y-5', inView && 'is-in')}>
      {position.candidates.map((c, i) => (
        <li key={c.candidateId}>
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-semibold',
                c.isWinner ? 'bg-ink-600 text-white' : 'bg-green-50 text-green-700',
              )}
            >
              {c.imageUrl ? (
                <img src={c.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                initials(c.fullName)
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <p className="flex min-w-0 items-center gap-2 font-semibold text-charcoal-900">
                  <span className="truncate">{c.fullName}</span>
                  {c.isWinner && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink-50 px-2 py-0.5 text-xs font-semibold text-ink-700">
                      <Trophy size={12} /> {isFinal ? 'Elected' : 'Leading'}
                    </span>
                  )}
                </p>
                <p className="shrink-0 tabular-nums">
                  <span className="display-md text-xl text-charcoal-900">{c.percentage}%</span>
                  <span className="ml-2 text-sm text-charcoal-500">
                    {c.votes.toLocaleString()} votes
                  </span>
                </p>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-charcoal-100">
                <div
                  className={cn('bar-grow h-full rounded-full', c.isWinner ? 'bg-ink-600' : 'bg-green-600')}
                  style={{
                    width: `${(c.votes / max) * 100}%`,
                    ['--d' as string]: `${i * 140}ms`,
                  }}
                />
              </div>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ResultsTable({ position }: { position: PositionResult }) {
  return (
    <div className="overflow-hidden rounded-xl border border-charcoal-200">
      <table className="w-full text-sm">
        <thead className="bg-paper text-left text-charcoal-600">
          <tr>
            <th className="px-4 py-2.5 font-medium">Candidate</th>
            <th className="px-4 py-2.5 text-right font-medium">Votes</th>
            <th className="px-4 py-2.5 text-right font-medium">Share</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-charcoal-100 bg-white">
          {position.candidates.map((c) => (
            <tr key={c.candidateId} className={c.isWinner ? 'bg-ink-50/60' : ''}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-green-600 text-xs font-semibold text-white">
                    {c.imageUrl ? (
                      <img src={c.imageUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      initials(c.fullName)
                    )}
                  </div>
                  <span className="font-medium text-charcoal-800">{c.fullName}</span>
                  {c.isWinner && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2 py-0.5 text-xs font-semibold text-ink-700">
                      <Trophy size={12} /> Winner
                    </span>
                  )}
                </div>
              </td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums text-charcoal-900">
                {c.votes}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-charcoal-600">
                {c.percentage}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Ring gauge for turnout; the arc draws itself in. */
export function TurnoutRing({ pct, size = 168 }: { pct: number; size?: number }) {
  const { ref, inView } = useReveal<HTMLDivElement>(0.3);
  const r = 70;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(100, Math.max(0, pct)) / 100);
  return (
    <div ref={ref} className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
        <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="12" />
        <circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="#6fc388"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={inView ? offset : c}
          style={{ transition: 'stroke-dashoffset 1.6s cubic-bezier(.2,.75,.15,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="display-md text-4xl text-white tabular-nums">{pct}%</span>
        <span className="text-sm text-green-200">turnout</span>
      </div>
    </div>
  );
}
