import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Vote,
  Users,
  UserCheck,
  Plus,
  Upload,
  ScrollText,
  Globe,
  AlertCircle,
  ChevronRight,
} from 'lucide-react';
import { adminApi, qk } from '@/services/queries';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { TurnoutRing } from '@/components/Results';
import { useAuth } from '@/store/AuthContext';
import { ELECTION_STATUS_META, timeAgo, cn } from '@/lib/utils';
import type { ElectionStatus } from '@/types';

const STATUS_COLOR: Record<string, string> = {
  active: 'bg-green-600',
  scheduled: 'bg-ink-500',
  paused: 'bg-gold-400',
  draft: 'bg-charcoal-300',
  closed: 'bg-charcoal-600',
  archived: 'bg-charcoal-900',
};

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export function DashboardPage() {
  const { admin } = useAuth();
  const isSuper = admin?.role === 'super_admin';
  const { data, isLoading } = useQuery({
    queryKey: qk.dashboard(),
    queryFn: () => adminApi.dashboard(),
  });

  const t = data?.totals;
  const n = (v?: number) => (isLoading ? '—' : (v ?? 0).toLocaleString());
  const breakdown = Object.entries(data?.statusBreakdown ?? {}).filter(([, c]) => c > 0);
  const breakdownTotal = breakdown.reduce((sum, [, c]) => sum + c, 0);
  const firstName = (admin?.fullName || admin?.username || '').split(' ')[0];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-charcoal-600">
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h2 className="display mt-2 text-[2.5rem] leading-none text-charcoal-900">
            {greeting()}
            {firstName ? `, ${firstName}` : ''}
          </h2>
        </div>
        <Link to="/admin/elections/create" className="btn-dark">
          <Plus size={18} /> New election
        </Link>
      </div>

      {/* Turnout panel + stat tiles */}
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <section className="relative overflow-hidden rounded-3xl bg-green-950 p-7 text-white sm:p-8">
          <div className="flag-stripes absolute -right-16 top-0 h-full w-48 -skew-x-12 opacity-10" aria-hidden="true" />
          <div className="relative flex flex-col gap-8 sm:flex-row sm:items-center">
            <TurnoutRing pct={isLoading ? 0 : t?.turnoutPercentage ?? 0} />
            <div className="min-w-0">
              <h3 className="text-lg font-semibold">Turnout across open elections</h3>
              <p className="mt-1 text-sm text-green-200">
                Ballots cast against students eligible to vote.
              </p>
              <dl className="mt-6 grid grid-cols-2 gap-6">
                <div>
                  <dt className="text-sm text-green-200">Ballots cast</dt>
                  <dd className="display-md mt-1 text-3xl tabular-nums">{n(t?.votesCast)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-green-200">Eligible</dt>
                  <dd className="display-md mt-1 text-3xl tabular-nums">{n(t?.eligibleVoters)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-5">
          <StatTile
            to="/admin/elections"
            icon={Vote}
            label="Elections"
            value={n(t?.elections)}
            note={
              (t?.activeElections ?? 0) > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-green-700">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  {t?.activeElections} open now
                </span>
              ) : (
                'None open now'
              )
            }
          />
          <StatTile
            to={isSuper ? '/admin/student-import' : undefined}
            icon={Users}
            label="Registered voters"
            value={n(t?.registeredVoters)}
            note={`of ${n(t?.eligibleVoters)} eligible`}
          />
          <StatTile
            to="/admin/elections"
            icon={UserCheck}
            label="Candidates"
            value={n(t?.candidates)}
            note={
              (t?.pendingCandidates ?? 0) > 0 ? (
                <span className="inline-flex items-center gap-1 text-gold-700">
                  <AlertCircle size={13} /> {t?.pendingCandidates} awaiting review
                </span>
              ) : (
                'All reviewed'
              )
            }
          />
          <div className="flex flex-col justify-between rounded-3xl border border-charcoal-200 bg-white p-5">
            <p className="text-sm font-semibold text-charcoal-900">Shortcuts</p>
            <ul className="mt-3 space-y-1 text-sm">
              {isSuper && (
                <Shortcut to="/admin/student-import" icon={Upload} label="Import students" />
              )}
              <Shortcut to="/admin/audit-logs" icon={ScrollText} label="Audit logs" />
              <li>
                <a
                  href="/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 rounded-lg py-1 text-charcoal-700 hover:text-green-700"
                >
                  <Globe size={15} /> Public site
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Status breakdown + activity */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.25fr]">
        <section className="rounded-3xl border border-charcoal-200 bg-white p-7">
          <h3 className="text-lg font-semibold text-charcoal-900">Elections by stage</h3>
          {breakdownTotal === 0 ? (
            <p className="mt-4 text-sm text-charcoal-500">
              No elections yet. Create one to see it here.
            </p>
          ) : (
            <>
              <div className="mt-5 flex h-4 overflow-hidden rounded-full bg-charcoal-100">
                {breakdown.map(([status, count]) => (
                  <div
                    key={status}
                    className={cn('bar-grow is-in h-full', STATUS_COLOR[status] ?? 'bg-charcoal-400')}
                    style={{ width: `${(count / breakdownTotal) * 100}%` }}
                    title={`${status}: ${count}`}
                  />
                ))}
              </div>
              <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3">
                {breakdown.map(([status, count]) => {
                  const meta = ELECTION_STATUS_META[status as ElectionStatus];
                  return (
                    <li key={status} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-charcoal-700">
                        <span className={cn('h-2.5 w-2.5 rounded-full', STATUS_COLOR[status] ?? 'bg-charcoal-400')} />
                        {meta?.label ?? status}
                      </span>
                      <span className="font-semibold tabular-nums text-charcoal-900">{count}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>

        <section className="rounded-3xl border border-charcoal-200 bg-white p-7">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-charcoal-900">Recent activity</h3>
            <Link to="/admin/audit-logs" className="text-sm font-semibold text-green-700 hover:text-green-800">
              Full audit log
            </Link>
          </div>
          <div className="mt-5">
            {isLoading ? (
              <SkeletonRows rows={4} />
            ) : data && data.recentActivity.length > 0 ? (
              <ol className="relative space-y-5 border-l border-charcoal-200 pl-6">
                {data.recentActivity.slice(0, 6).map((log, i) => (
                  <li key={log._id} className="relative text-sm">
                    <span
                      className={cn(
                        'absolute -left-[29px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white',
                        i === 0 ? 'bg-green-600' : 'bg-charcoal-300',
                      )}
                    />
                    <p className="font-medium text-charcoal-900">{humanizeAction(log.action)}</p>
                    <p className="mt-0.5 text-charcoal-500">
                      {typeof log.adminId === 'object' && log.adminId
                        ? log.adminId.username
                        : log.actorLabel || 'System'}
                      , {timeAgo(log.createdAt)}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-charcoal-500">
                Nothing yet. Actions such as publishing or closing an election appear here.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatTile({
  to,
  icon: Icon,
  label,
  value,
  note,
}: {
  to?: string;
  icon: typeof Vote;
  label: string;
  value: string;
  note: React.ReactNode;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <Icon size={20} className="text-green-600" strokeWidth={1.8} />
        {to && (
          <ChevronRight
            size={16}
            className="text-charcoal-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-charcoal-900"
          />
        )}
      </div>
      <p className="display-md mt-5 text-3xl tabular-nums text-charcoal-900">{value}</p>
      <p className="mt-1 text-sm font-medium text-charcoal-900">{label}</p>
      <p className="mt-0.5 text-sm text-charcoal-500">{note}</p>
    </>
  );
  const cls = 'group block rounded-3xl border border-charcoal-200 bg-white p-5';
  return to ? (
    <Link to={to} className={cn(cls, 'transition-colors hover:border-charcoal-900')}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function Shortcut({ to, icon: Icon, label }: { to: string; icon: typeof Vote; label: string }) {
  return (
    <li>
      <Link to={to} className="flex items-center gap-2 rounded-lg py-1 text-charcoal-700 hover:text-green-700">
        <Icon size={15} /> {label}
      </Link>
    </li>
  );
}

function humanizeAction(action: string): string {
  return action
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bId\b/, 'ID');
}
