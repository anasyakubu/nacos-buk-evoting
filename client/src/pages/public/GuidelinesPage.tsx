import { ShieldCheck, UserCheck, Vote, Lock, AlertTriangle, ScrollText } from 'lucide-react';

export function GuidelinesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <header className="border-b border-charcoal-200 pb-6">
        <div className="flex items-center gap-2 text-green-700">
          <ScrollText size={20} />
          <span className="text-sm font-semibold uppercase tracking-wide">NACOSIECO</span>
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold text-charcoal-900">
          Election guidelines
        </h1>
        <p className="mt-2 text-charcoal-600">
          Please read these guidelines before registering and voting. They exist to keep every NACOS
          BUK election free, fair, and credible.
        </p>
      </header>

      <div className="mt-8 space-y-8">
        <Section
          icon={UserCheck}
          title="Eligibility"
          items={[
            'You must be a registered student of the Faculty of Computing, Bayero University Kano.',
            'Your registration number must appear in the official faculty register maintained by the committee.',
            'Each student may create only one voter account, verified by registration number and email.',
          ]}
        />
        <Section
          icon={Vote}
          title="Voting"
          items={[
            'You may vote once per election. Once submitted, your ballot is final and cannot be changed.',
            'Select one candidate for each position, unless a position specifies otherwise.',
            'Voting is only possible while an election is active and within its scheduled window.',
            'After voting you will receive a unique receipt code confirming your participation.',
          ]}
        />
        <Section
          icon={Lock}
          title="Ballot privacy"
          items={[
            'Your ballot is stored separately from your identity. No one can see how you voted.',
            'The committee can confirm that you voted, but never which candidates you selected.',
            'Results are aggregated anonymously and only published when authorised by the committee.',
          ]}
        />
        <Section
          icon={ShieldCheck}
          title="Integrity"
          items={[
            'All actions by administrators are recorded in an audit log.',
            'Attempts to register with another student’s details or to vote more than once will be rejected.',
            'Suspected fraud or irregularities should be reported to NACOSIECO immediately.',
          ]}
        />
      </div>

      <div className="mt-10 flex gap-3 rounded-lg border border-gold-500/30 bg-gold-50 p-4">
        <AlertTriangle size={20} className="mt-0.5 shrink-0 text-gold-600" />
        <p className="text-sm text-gold-800">
          By registering and voting on this platform, you agree to abide by these guidelines and the
          decisions of the Independent Electoral Committee.
        </p>
      </div>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  items,
}: {
  icon: typeof ShieldCheck;
  title: string;
  items: string[];
}) {
  return (
    <section>
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-charcoal-900">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50">
          <Icon size={17} className="text-green-700" />
        </span>
        {title}
      </h2>
      <ul className="mt-3 space-y-2 pl-1">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2 text-sm text-charcoal-600">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green-600" />
            {it}
          </li>
        ))}
      </ul>
    </section>
  );
}
