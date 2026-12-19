import { Link, NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Pencil, ListChecks, Users, UserCheck, BarChart3, ExternalLink } from 'lucide-react';
import { adminApi, qk } from '@/services/queries';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ELECTION_STATUS_META, cn } from '@/lib/utils';
import type { ElectionStatus } from '@/types';

const TABS = [
  { to: 'positions', label: 'Positions', icon: ListChecks },
  { to: 'candidates', label: 'Candidates', icon: UserCheck },
  { to: 'voters', label: 'Voters', icon: Users },
  { to: 'results', label: 'Results', icon: BarChart3 },
  { to: 'edit', label: 'Details', icon: Pencil },
];

/** Context bar for any page that manages one election: its title, status and sections. */
export function ElectionTabs({ id }: { id: string }) {
  const { data } = useQuery({
    queryKey: qk.adminElection(id),
    queryFn: () => adminApi.getElection(id),
  });
  const e = data?.election;
  const status = (e?.effectiveStatus || e?.status) as ElectionStatus | undefined;
  const meta = status ? ELECTION_STATUS_META[status] : undefined;

  return (
    <div className="mb-8 overflow-hidden rounded-3xl bg-green-950 text-white">
      <div className="relative px-6 pb-2 pt-5">
        <div className="flag-stripes absolute -right-10 top-0 h-full w-40 -skew-x-12 opacity-10" aria-hidden="true" />
        <Link
          to="/admin/elections"
          className="relative inline-flex items-center gap-1.5 text-sm text-green-200 hover:text-white"
        >
          <ArrowLeft size={15} /> All elections
        </Link>
        <div className="relative mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <h2 className="display-md truncate text-2xl">{e?.title ?? 'Loading election'}</h2>
            {meta && (
              <span className="rounded-full bg-white px-0.5 py-0.5">
                <StatusBadge label={meta.label} tone={meta.tone} />
              </span>
            )}
          </div>
          {e?.slug && (
            <a
              href={`/elections/${e.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-green-200 hover:text-white"
            >
              Public page <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
      <nav className="relative flex gap-1 overflow-x-auto px-4 pb-3 pt-3" aria-label="Election sections">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={`/admin/elections/${id}/${t.to}`}
            className={({ isActive }) =>
              cn(
                'flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200',
                isActive ? 'bg-white text-green-950' : 'text-green-100 hover:bg-white/10',
              )
            }
          >
            <t.icon size={16} /> {t.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
