import { Mail, MapPin } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { CommitteeGrid } from '@/components/CommitteeGrid';
import { Reveal } from '@/components/Reveal';
import { COMMITTEE_SESSION, CONTACT } from '@/data/committee';

const DUTIES = [
  { title: 'Screen candidates', text: 'Check every aspirant’s eligibility and documents before they appear on the ballot.' },
  { title: 'Keep the register', text: 'Import the faculty register so only real Faculty of Computing students can vote.' },
  { title: 'Run the poll', text: 'Open, pause and close voting on the published timetable, and staff help desks.' },
  { title: 'Certify results', text: 'The returning officer confirms each tally before final results are published.' },
];

export function CommitteePage() {
  return (
    <div>
      <PageHeader
        tone="forest"
        title="The electoral committee"
        intro={`NACOSIECO is the independent committee that runs NACOS BUK elections for the ${COMMITTEE_SESSION}. Members do not contest, campaign or endorse candidates.`}
      >
        <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-green-100">
          <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-white">
            <Mail size={16} className="text-green-300" /> {CONTACT.email}
          </a>
          <span className="flex items-center gap-2">
            <MapPin size={16} className="text-green-300" /> {CONTACT.office}
          </span>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <CommitteeGrid />
      </section>

      <section className="border-t border-charcoal-200 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4">
          <Reveal className="max-w-2xl">
            <h2 className="display text-4xl text-charcoal-900 sm:text-5xl">What the committee does</h2>
            <p className="mt-4 text-lg text-charcoal-600">
              Every admin action they take on this platform is written to an audit log.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-charcoal-200 bg-charcoal-200 sm:grid-cols-2 lg:grid-cols-4">
            {DUTIES.map((d, i) => (
              <Reveal key={d.title} delay={i * 90} className="bg-white p-7">
                <h3 className="text-lg font-semibold text-charcoal-900">{d.title}</h3>
                <p className="mt-2 leading-relaxed text-charcoal-600">{d.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
