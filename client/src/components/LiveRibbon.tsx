import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicApi, qk } from '@/services/queries';
import { CountdownTimer } from './CountdownTimer';

/**
 * Thin status strip above the navigation. Shows the election that is open now,
 * or the next one scheduled. Renders nothing when neither exists.
 */
export function LiveRibbon() {
  const active = useQuery({
    queryKey: qk.publicElections('active', 1),
    queryFn: () => publicApi.listElections('active', 1),
    refetchInterval: 60_000,
  });
  const scheduled = useQuery({
    queryKey: qk.publicElections('scheduled', 1),
    queryFn: () => publicApi.listElections('scheduled', 1),
    enabled: active.isSuccess && (active.data?.data.length ?? 0) === 0,
  });

  const live = active.data?.data[0];
  const next = scheduled.data?.data[0];
  const election = live ?? next;
  if (!election) return null;

  return (
    <div className={live ? 'bg-green-950 text-white' : 'bg-ink-700 text-white'}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-sm">
        <p className="flex min-w-0 items-center gap-2.5">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${live ? 'live-dot bg-green-400' : 'bg-ink-200'}`}
          />
          <span className="truncate">
            <span className="font-semibold">{live ? 'Voting is open' : 'Coming up'}</span>
            <span className="hidden sm:inline text-white/70"> in </span>
            <span className="hidden sm:inline">{election.title}</span>
          </span>
        </p>
        <div className="flex shrink-0 items-center gap-4">
          <span className="text-white/70">
            {live ? 'Closes in ' : 'Opens in '}
            <span className="text-white">
              <CountdownTimer
                variant="inline"
                target={live ? election.endDateTime : election.startDateTime}
                label={live ? 'Voting closes in' : 'Voting opens in'}
              />
            </span>
          </span>
          <Link
            to={live ? `/vote/${election.slug}` : `/elections/${election.slug}`}
            className="hidden rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-950 hover:bg-green-100 sm:inline-block"
          >
            {live ? 'Open ballot' : 'See candidates'}
          </Link>
        </div>
      </div>
    </div>
  );
}
