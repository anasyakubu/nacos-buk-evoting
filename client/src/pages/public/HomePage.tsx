import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ShieldCheck,
  Lock,
  UserCheck,
  FileCheck2,
  ArrowRight,
  ListChecks,
  Vote,
  ClipboardCheck,
} from 'lucide-react';
import { publicApi, qk } from '@/services/queries';
import { ElectionCard } from '@/components/ElectionCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { BrandMark } from '@/components/Brand';
import Logo from "@/assets/nacos-logo.png"

export function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: qk.publicElections('active', 1),
    queryFn: () => publicApi.listElections('active', 1),
  });

  const active = data?.data ?? [];

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-green-900/20 bg-green-800 text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <div className="flex items-center gap-2 text-green-200">
            <div className="rounded-md bg-white p-1">
              {/* <BrandMark size={28} /> */}
              <img src={Logo} alt='NACOS BUK' className='w-16' />
            </div>
            <span className="text-sm font-medium">NACOSIECO · Independent Electoral Committee</span>
          </div>
          <h1 className="mt-6 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl">
            Secure, transparent elections for NACOS Bayero University Kano
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-green-100">
            The official online voting portal of the National Association of Computing Students,
            Faculty of Computing. Register with your verified registration number and cast your vote
            with confidence.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/elections" className="btn bg-white text-green-800 hover:bg-green-50">
              View elections <ArrowRight size={18} />
            </Link>
            <Link
              to="/register"
              className="btn border border-white/40 text-white hover:bg-white/10"
            >
              Register to vote
            </Link>
          </div>
        </div>
      </section>

      {/* Active elections */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal-900">Active elections</h2>
            <p className="mt-1 text-charcoal-500">Elections currently open for voting.</p>
          </div>
          <Link to="/elections" className="hidden text-sm font-medium text-green-700 hover:text-green-800 sm:block">
            View all
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : active.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-3">
              <EmptyState
                icon={Vote}
                title="No active elections right now"
                description="Check back soon or browse scheduled and past elections."
                action={
                  <Link to="/elections" className="btn-secondary">
                    Browse all elections
                  </Link>
                }
              />
            </div>
          ) : (
            active.map((e) => <ElectionCard key={e.id} election={e} />)
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-charcoal-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-2xl font-bold text-charcoal-900">How voting works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-4">
            {[
              { icon: UserCheck, title: 'Verify & register', text: 'Confirm your identity using your Faculty of Computing registration number.' },
              { icon: ListChecks, title: 'Review candidates', text: 'Read manifestos and profiles for every position on the ballot.' },
              { icon: Vote, title: 'Cast your vote', text: 'Select one candidate per position and submit your secure ballot.' },
              { icon: ClipboardCheck, title: 'Get your receipt', text: 'Receive a unique receipt code confirming your vote was counted.' },
            ].map((s, i) => (
              <div key={s.title} className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-50">
                  <s.icon size={22} className="text-green-700" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gold-600">
                  Step {i + 1}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-charcoal-900">
                  {s.title}
                </h3>
                <p className="mt-1 text-sm text-charcoal-500">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal-900">
              Built for trust and ballot privacy
            </h2>
            <p className="mt-3 text-charcoal-600">
              Every safeguard in this platform exists to protect the integrity of your vote and the
              confidentiality of your choices. The committee cannot see who you voted for — ballots
              are recorded separately from voter identities.
            </p>
            <ul className="mt-6 space-y-4">
              {[
                { icon: Lock, title: 'Anonymous ballots', text: 'Your selections are stored with no link to your identity. Nobody can trace a ballot back to you.' },
                { icon: ShieldCheck, title: 'One vote per student', text: 'Enforced at the database level with unique constraints — duplicate voting is impossible.' },
                { icon: FileCheck2, title: 'Verified eligibility', text: 'Only students in the official Faculty of Computing register may register and vote.' },
              ].map((f) => (
                <li key={f.title} className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-50">
                    <f.icon size={18} className="text-green-700" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-charcoal-900">{f.title}</h3>
                    <p className="text-sm text-charcoal-500">{f.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-8">
            <div className="flex items-center gap-3">
              <ShieldCheck size={28} className="text-green-700" />
              <h3 className="font-display text-lg font-semibold text-charcoal-900">
                Your privacy, guaranteed
              </h3>
            </div>
            <div className="mt-5 space-y-4 text-sm text-charcoal-600">
              <p className="rounded-md border border-charcoal-200 bg-charcoal-50 p-4">
                When you vote, the system records two separate things: a <strong>receipt</strong> that
                marks you as having voted, and an anonymous <strong>ballot</strong> containing only
                your selections. These are never connected.
              </p>
              <p>
                This means turnout can be verified and results can be tallied accurately, while it
                remains impossible for anyone — including administrators — to know how any individual
                voted.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
