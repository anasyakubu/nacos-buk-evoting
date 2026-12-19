import { useState } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export const FAQS = [
  {
    q: 'Who can vote?',
    a: 'Any student of the Faculty of Computing whose registration number is on the official register: Computer Science, Cyber Security, Information Technology and Software Engineering.',
  },
  {
    q: 'My registration number is not recognised. What do I do?',
    a: 'Check the format (for example CST/22/IFT/00785). If it is correct and still rejected, you are probably missing from the imported register. Visit the committee help desk or email the committee with your admission letter.',
  },
  {
    q: 'Can anyone see who I voted for?',
    a: 'No. When you submit, the system stores a receipt that marks you as having voted and a separate ballot with only your choices. The two are never linked, not even for administrators.',
  },
  {
    q: 'Can I change my vote after submitting?',
    a: 'No. Like a paper ballot in the box, a submitted vote is final. You get a review screen before you submit so you can check every position.',
  },
  {
    q: 'Do I have to vote for every position?',
    a: 'No. You can leave a position blank to abstain. The review screen tells you which positions are empty before you submit.',
  },
  {
    q: 'What is the receipt code for?',
    a: 'It proves your vote was counted. Keep it until results are published. It cannot be used to find out your choices.',
  },
  {
    q: 'When are results published?',
    a: 'Live provisional results appear only if the committee turns them on. Final results are published by the committee after voting closes and the returning officer certifies the tally.',
  },
];

export function Faq({ items = FAQS }: { items?: typeof FAQS }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-charcoal-200 border-y border-charcoal-200">
      {items.map((f, i) => {
        const isOpen = open === i;
        const id = `faq-${i}`;
        return (
          <div key={f.q}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left"
              >
                <span className="text-lg font-semibold text-charcoal-900">{f.q}</span>
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                    isOpen
                      ? 'rotate-45 border-green-600 bg-green-600 text-white'
                      : 'border-charcoal-300 text-charcoal-700',
                  )}
                >
                  <Plus size={18} />
                </span>
              </button>
            </h3>
            <div
              id={id}
              role="region"
              className={cn(
                'grid transition-[grid-template-rows] duration-300 ease-out',
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl pb-6 leading-relaxed text-charcoal-600">{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
