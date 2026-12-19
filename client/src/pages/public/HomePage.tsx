import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Vote, ShieldCheck, ScrollText, UserCheck, QrCode } from 'lucide-react';
import { publicApi, qk } from '@/services/queries';
import { ElectionCard } from '@/components/ElectionCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { HeroBallot } from '@/components/home/HeroBallot';
import { Thumbprint } from '@/components/Thumbprint';
import { Reveal, useReveal } from '@/components/Reveal';
import { CommitteeGrid } from '@/components/CommitteeGrid';
import { Faq, FAQS } from '@/components/Faq';
import { COMMITTEE_SESSION } from '@/data/committee';
import { cn } from '@/lib/utils';


export function HomePage() {
  const active = useQuery({
    queryKey: qk.publicElections('active', 1),
    queryFn: () => publicApi.listElections('active', 1),
  });
  const all = useQuery({
    queryKey: qk.publicElections(undefined, 1),
    queryFn: () => publicApi.listElections(undefined, 1),
    enabled: active.isSuccess && (active.data?.data.length ?? 0) === 0,
  });

  const live = active.data?.data ?? [];
  const showing = live.length > 0 ? live : (all.data?.data ?? []).slice(0, 3);
  const loading = active.isLoading || (live.length === 0 && all.isLoading);

  return (
    <div>
      {/* ------------------------------------------------------------ Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-10 lg:grid-cols-[1.1fr_1fr] lg:pb-28 lg:pt-16">
          <div>
            <p className="fade-up flex items-center gap-2 text-sm font-medium text-green-700">
              <span className="h-px w-8 bg-green-600" />
              Faculty of Computing, Bayero University Kano
            </p>
            <h1 className="display mt-6 whitespace-nowrap text-[clamp(2.4rem,9.5vw,5.4rem)] text-charcoal-900 lg:text-[clamp(3rem,5.6vw,5.4rem)]">
              <span className="rise-mask">
                <span style={{ ['--d' as string]: '80ms' }}>Your thumb.</span>
              </span>
              <span className="rise-mask">
                <span style={{ ['--d' as string]: '200ms' }}>Your faculty.</span>
              </span>
              <span className="rise-mask">
                <span style={{ ['--d' as string]: '320ms' }}>
                  Your vote.
                </span>
              </span>
            </h1>
            <p
              className="fade-up mt-8 max-w-lg text-lg leading-relaxed text-charcoal-600"
              style={{ ['--d' as string]: '550ms' }}
            >
              Elect the executives who run NACOS BUK from your phone or laptop. Register once with
              your registration number, read every manifesto, and cast a ballot no one can trace
              back to you.
            </p>
            <div
              className="fade-up mt-9 flex flex-wrap items-center gap-3"
              style={{ ['--d' as string]: '700ms' }}
            >
              <Link to="/register" className="btn-dark px-7 py-3.5 text-base">
                Register to vote
              </Link>
              <Link to="/elections" className="btn-secondary px-7 py-3.5 text-base">
                See the candidates
              </Link>
            </div>
            <p
              className="fade-up mt-6 text-sm text-charcoal-500"
              style={{ ['--d' as string]: '820ms' }}
            >
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-charcoal-900 underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          <div className="lg:pl-6">
            <HeroBallot />
          </div>
        </div>
      </section>

      {/* --------------------------------------------------- On the ballot */}
      <section className="mx-auto max-w-7xl px-4 py-24">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="display text-4xl text-charcoal-900 sm:text-5xl">
              {live.length > 0 ? 'On the ballot now' : 'Elections'}
            </h2>
            <p className="mt-4 text-lg text-charcoal-600">
              {live.length > 0
                ? 'These elections are open. Your vote is counted the moment you submit it.'
                : 'Nothing is open for voting right now. Here is what is coming up and what has closed.'}
            </p>
          </div>
          <Link to="/elections" className="btn-secondary shrink-0">
            All elections
          </Link>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : showing.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-3">
              <EmptyState
                icon={Vote}
                title="No elections have been announced"
                description="The committee publishes each election here with its timetable and candidates. Register now so you are ready when voting opens."
                action={
                  <Link to="/register" className="btn-primary">
                    Register to vote
                  </Link>
                }
              />
            </div>
          ) : (
            showing.map((e, i) => (
              <Reveal key={e.id} delay={i * 100}>
                <ElectionCard election={e} />
              </Reveal>
            ))
          )}
        </div>
      </section>

      {/* ---------------------------------------------- How an election runs */}
      <Timeline />

      {/* ------------------------------------------------------------ Trust */}
      <section className="mx-auto max-w-7xl px-4 py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="display text-4xl text-charcoal-900 sm:text-5xl">A ballot you can trust</h2>
          <p className="mt-4 text-lg text-charcoal-600">
            The same promises a paper ballot box makes, kept by the database instead of a padlock.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Big tile: the receipt / ballot split */}
          <Reveal className="sm:col-span-2 lg:row-span-2">
            <div className="flex h-full flex-col overflow-hidden rounded-3xl bg-green-950 p-8 text-white sm:p-10">
              <h3 className="display-md max-w-md text-3xl">Your name never touches your ballot</h3>
              <p className="mt-4 max-w-lg text-green-200">
                Submitting writes two records. One says you voted. The other holds your choices and
                nothing else. They are stored apart and never joined, so not even an administrator
                can see how you voted.
              </p>
              <SplitDiagram />
            </div>
          </Reveal>

          <TrustTile
            delay={100}
            icon={ShieldCheck}
            title="One student, one vote"
            text="A unique database rule rejects any second ballot from the same student, even if they try from two phones at once."
          />
          <TrustTile
            delay={200}
            icon={UserCheck}
            title="Only the faculty register"
            text="You can only register if your number is on the register the committee imported from the faculty."
          />
          <TrustTile
            delay={100}
            icon={QrCode}
            title="A receipt for every voter"
            text="After you vote you get a code and QR receipt confirming your ballot was counted."
          />
          <TrustTile
            delay={200}
            icon={ScrollText}
            title="Every admin action logged"
            text="Publishing, pausing, closing and editing are written to an audit log the committee cannot erase."
          />
        </div>
      </section>

      {/* -------------------------------------------------------- Committee */}
      <section className="border-y border-charcoal-200 bg-white py-24">
        <div className="mx-auto max-w-7xl px-4">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="display text-4xl text-charcoal-900 sm:text-5xl">
                The people running this election
              </h2>
              <p className="mt-4 text-lg text-charcoal-600">
                NACOSIECO, the independent electoral committee for the {COMMITTEE_SESSION}. They
                screen candidates, manage the register and certify the results.
              </p>
            </div>
            <Link to="/committee" className="btn-secondary shrink-0">
              Meet the full committee
            </Link>
          </Reveal>
          <div className="mt-12">
            <CommitteeGrid limit={4} />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- FAQ */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-24 lg:grid-cols-[1fr_1.6fr]">
        <Reveal>
          <h2 className="display text-4xl text-charcoal-900 sm:text-5xl">Before you vote</h2>
          <p className="mt-4 text-lg text-charcoal-600">
            The questions students ask the help desk most. The full rules are in the{' '}
            <Link to="/guidelines" className="font-semibold text-green-700 underline-offset-4 hover:underline">
              election guidelines
            </Link>
            .
          </p>
        </Reveal>
        <Reveal delay={120}>
          <Faq items={FAQS.slice(0, 5)} />
        </Reveal>
      </section>

      {/* --------------------------------------------------------------- CTA */}
      <section className="px-4">
        <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-green-600 px-8 py-16 text-white sm:px-14 sm:py-20">
          <div className="flag-stripes absolute -right-24 -top-10 h-[140%] w-72 rotate-12 opacity-25" aria-hidden="true" />
          <Thumbprint
            size={220}
            className="absolute -bottom-16 right-10 hidden text-green-950/30 md:block"
          />
          <div className="relative max-w-2xl">
            <h2 className="display text-4xl sm:text-6xl">Registration takes two minutes</h2>
            <p className="mt-5 text-lg text-green-50">
              You need your registration number and an email address. Do it now so you are not
              queueing at the help desk on election day.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/register" className="btn bg-white px-7 py-3.5 text-base text-green-900 hover:bg-green-50">
                Register to vote
              </Link>
              <Link to="/guidelines" className="btn border border-white/50 px-7 py-3.5 text-base text-white hover:bg-white/10">
                Read the guidelines
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------- pieces */

const STEPS = [
  { title: 'Register', text: 'Verify your registration number against the faculty register and set a password.' },
  { title: 'Read the manifestos', text: 'Every approved candidate has a profile with their manifesto and slogan.' },
  { title: 'Mark your ballot', text: 'Pick one candidate per office, review everything, then submit once.' },
  { title: 'Results', text: 'The committee certifies the tally and publishes results for every office.' },
];

function Timeline() {
  const { ref, inView } = useReveal<HTMLDivElement>(0.3);
  return (
    <section className="bg-paper-deep py-24">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal className="max-w-2xl">
          <h2 className="display text-4xl text-charcoal-900 sm:text-5xl">How voting works</h2>
          <p className="mt-4 text-lg text-charcoal-600">Four steps, the same for every student.</p>
        </Reveal>

        <div ref={ref} className={cn('relative mt-16', inView && 'is-in')}>
          {/* track */}
          <div className="absolute left-5 right-5 top-5 hidden h-0.5 bg-charcoal-200 md:block" aria-hidden="true" />
          <div
            className="bar-grow absolute left-5 right-5 top-5 hidden h-0.5 bg-green-600 md:block"
            aria-hidden="true"
          />
          <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className={cn('reveal flex gap-5 md:block', inView && 'is-in')}
                style={{ ['--d' as string]: `${200 + i * 180}ms` }}
              >
                <span
                  className={cn(
                    'display-md flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base',
                    i === 2 ? 'bg-ink-600 text-white' : 'bg-green-600 text-white',
                  )}
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl font-semibold text-charcoal-900 md:mt-6">{s.title}</h3>
                  <p className="mt-2 max-w-xs leading-relaxed text-charcoal-600">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function TrustTile({
  icon: Icon,
  title,
  text,
  delay,
}: {
  icon: typeof ShieldCheck;
  title: string;
  text: string;
  delay?: number;
}) {
  return (
    <Reveal delay={delay}>
      <div className="h-full rounded-3xl border border-charcoal-200 bg-white p-7">
        <Icon size={26} className="text-green-600" strokeWidth={1.8} />
        <h3 className="mt-6 text-lg font-semibold text-charcoal-900">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-charcoal-600">{text}</p>
      </div>
    </Reveal>
  );
}

/** Two slips separating: the receipt (who) and the ballot (what). */
function SplitDiagram() {
  const { ref, inView } = useReveal<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className="relative mt-auto flex min-h-[220px] items-end justify-center gap-6 pt-12 sm:gap-16">
      <div
        className={cn(
          'w-44 rounded-lg bg-white p-4 text-charcoal-900 transition-all duration-1000 ease-out sm:w-52',
          inView ? '-rotate-6 translate-x-0' : 'translate-x-16 rotate-0',
        )}
      >
        <p className="text-xs text-charcoal-500">Receipt</p>
        <p className="mt-1 font-semibold">Aisha B.</p>
        <p className="text-sm text-charcoal-600">CST/22/IFT/00785</p>
        <p className="mt-3 inline-flex rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">
          Voted
        </p>
      </div>
      <div
        className={cn(
          'w-44 rounded-lg bg-ink-600 p-4 text-white transition-all duration-1000 ease-out sm:w-52',
          inView ? 'rotate-6 translate-x-0' : '-translate-x-16 rotate-0',
        )}
      >
        <p className="text-xs text-ink-200">Ballot</p>
        <p className="mt-1 font-semibold">President: B</p>
        <p className="text-sm text-ink-100">Secretary: A</p>
        <p className="mt-3 inline-flex rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold">
          No name attached
        </p>
      </div>
    </div>
  );
}
