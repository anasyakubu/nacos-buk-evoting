import { Link } from 'react-router-dom';
import { CalendarDays, BarChart3 } from 'lucide-react';
import type { Election } from '@/types';
import { StatusBadge } from './ui/StatusBadge';
import { CountdownTimer } from './CountdownTimer';
import { ELECTION_STATUS_META, formatDate, cn } from '@/lib/utils';

export function ElectionCard({ election, index = 0 }: { election: Election; index?: number }) {
  const status = election.effectiveStatus || election.status;
  const meta = ELECTION_STATUS_META[status];
  const isActive = status === 'active';
  const isScheduled = status === 'scheduled';
  const hasResults = election.finalResultsPublished || election.liveResultsEnabled;

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-elevated',
        isActive ? 'border-green-600' : 'border-charcoal-200',
      )}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Stripe header: green-white for live, hatch for others */}
      <div
        className={cn('h-2 w-full', isActive ? 'flag-stripes' : 'hatch bg-charcoal-50')}
        aria-hidden="true"
      />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <StatusBadge label={meta.label} tone={meta.tone} />
          <span className="flex items-center gap-1.5 text-xs text-charcoal-500">
            <CalendarDays size={14} />
            {formatDate(election.startDateTime)}
          </span>
        </div>

        <h3 className="display-md mt-5 text-xl text-charcoal-900">
          <Link to={`/elections/${election.slug}`} className="after:absolute after:inset-0">
            {election.title}
          </Link>
        </h3>
        {election.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal-600">
            {election.description}
          </p>
        )}

        <div className="mt-auto pt-6">
          {(isActive || isScheduled) && (
            <div className="flex items-center justify-between rounded-xl bg-paper px-4 py-3 text-sm">
              <span className="text-charcoal-600">{isActive ? 'Closes in' : 'Opens in'}</span>
              <span className="text-charcoal-900">
                <CountdownTimer
                  variant="inline"
                  target={isActive ? election.endDateTime : election.startDateTime}
                />
              </span>
            </div>
          )}

          <div className="relative z-10 mt-4 flex gap-2">
            {isActive ? (
              <Link to={`/vote/${election.slug}`} className="btn-primary flex-1">
                Vote now
              </Link>
            ) : hasResults ? (
              <Link to={`/elections/${election.slug}/results`} className="btn-secondary flex-1">
                <BarChart3 size={16} /> Results
              </Link>
            ) : null}
            <Link to={`/elections/${election.slug}`} className="btn-secondary flex-1">
              Candidates
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
