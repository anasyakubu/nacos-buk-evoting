import { Link } from 'react-router-dom';
import { ShieldCheck, UserCheck, Vote, Lock, AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Reveal } from '@/components/Reveal';
import { Faq } from '@/components/Faq';
import { CONTACT } from '@/data/committee';

const SECTIONS = [
  {
    id: 'eligibility',
    icon: UserCheck,
    title: 'Eligibility',
    items: [
      'You must be a registered student of the Faculty of Computing, Bayero University Kano.',
      'Your registration number must appear in the official faculty register held by the committee.',
      'Each student may create one voter account, tied to one registration number and one email.',
    ],
  },
  {
    id: 'voting',
    icon: Vote,
    title: 'Voting',
    items: [
      'You may vote once per election. A submitted ballot is final and cannot be changed.',
      'Choose one candidate per office unless the ballot says otherwise. You may leave an office blank.',
      'Voting is only possible while the election is open and within its published window.',
      'After voting you receive a receipt code confirming your ballot was counted.',
    ],
  },
  {
    id: 'privacy',
    icon: Lock,
    title: 'Ballot privacy',
    items: [
      'Your ballot is stored separately from your identity. No one can see how you voted.',
      'The committee can confirm that you voted, never which candidates you chose.',
      'Results are tallied anonymously and published only when the committee authorises them.',
    ],
  },
  {
    id: 'integrity',
    icon: ShieldCheck,
    title: 'Integrity',
    items: [
      'Every administrator action is recorded in an audit log.',
      'Registering with another student’s details, or trying to vote twice, is rejected and reported.',
      'Report suspected fraud or irregularities to the committee immediately.',
    ],
  },
];

export function GuidelinesPage() {
  return (
    <div>
      <PageHeader
        title="Election guidelines"
        intro="The rules that keep every NACOS BUK election free, fair and credible. Read them before you register and vote."
      />

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 lg:grid-cols-[220px_1fr]">
        <nav className="hidden lg:block" aria-label="On this page">
          <ol className="sticky top-28 space-y-1 border-l border-charcoal-200 text-sm">
            {[...SECTIONS, { id: 'faq', title: 'Common questions' }].map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-charcoal-600 hover:border-green-600 hover:text-charcoal-900"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="max-w-3xl">
          <div className="space-y-14">
            {SECTIONS.map((s) => (
              <Reveal as="section" key={s.id} className="scroll-mt-28">
                <div id={s.id} className="scroll-mt-28 flex items-center gap-4 border-b-2 border-charcoal-900 pb-3">
                  <s.icon size={24} className="text-green-600" strokeWidth={1.8} />
                  <h2 className="display-md text-2xl text-charcoal-900 sm:text-3xl">{s.title}</h2>
                </div>
                <ul className="mt-5 space-y-4">
                  {s.items.map((it) => (
                    <li key={it} className="flex gap-4 text-lg leading-relaxed text-charcoal-700">
                      <span className="mt-3 h-1.5 w-3 shrink-0 rounded-full bg-green-600" />
                      {it}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14 flex gap-4 rounded-2xl border border-gold-400/50 bg-gold-50 p-5">
            <AlertTriangle size={22} className="mt-0.5 shrink-0 text-gold-600" />
            <p className="leading-relaxed text-gold-900">
              By registering and voting on this platform you agree to these guidelines and to the
              decisions of the Independent Electoral Committee. Questions go to{' '}
              <a href={`mailto:${CONTACT.email}`} className="font-semibold underline underline-offset-4">
                {CONTACT.email}
              </a>
              .
            </p>
          </Reveal>

          <section id="faq" className="mt-20 scroll-mt-28">
            <h2 className="display text-4xl text-charcoal-900">Common questions</h2>
            <div className="mt-8">
              <Faq />
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/register" className="btn-dark">
                Register to vote
              </Link>
              <Link to="/committee" className="btn-secondary">
                Contact the committee
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
