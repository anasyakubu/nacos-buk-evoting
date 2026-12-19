import { useEffect, useState } from 'react';
import { Thumbprint } from '@/components/Thumbprint';
import { cn } from '@/lib/utils';
import Logo from '@/assets/nacos-logo.png';

const ROWS = [
  { mark: 'A', w1: 'w-28', w2: 'w-16' },
  { mark: 'B', w1: 'w-24', w2: 'w-20' },
  { mark: 'C', w1: 'w-32', w2: 'w-14' },
];

/**
 * The hero artefact: a printed ballot paper that drops in over a
 * green-white-green band and gets thumb-printed. Visitors can tap any box to
 * move the print — a tiny rehearsal of the real ballot.
 */
export function HeroBallot() {
  const [choice, setChoice] = useState<number | null>(null);
  const [stampKey, setStampKey] = useState(0);

  // The single orchestrated moment: the print lands after the paper settles.
  useEffect(() => {
    const t = setTimeout(() => setChoice(1), 1500);
    return () => clearTimeout(t);
  }, []);

  const stamp = (i: number) => {
    setChoice(i);
    setStampKey((k) => k + 1);
  };

  return (
    <div className="relative mx-auto aspect-[5/7.4] w-full max-w-[520px] sm:aspect-[5/5.2]">
      {/* National band */}
      <div
        className="flag-stripes stripes-in absolute -right-6 top-8 h-[78%] w-[82%] rounded-[28px] sm:-right-10"
        aria-hidden="true"
      />
      <div
        className="absolute -right-6 top-8 h-[78%] w-[82%] rounded-[28px] bg-gradient-to-t from-green-950/40 to-transparent sm:-right-10"
        aria-hidden="true"
      />

      {/* Ballot paper */}
      <div
        className="ballot-drop paper-grain absolute left-0 top-0 w-[86%] bg-white shadow-paper"
        style={{ ['--d' as string]: '250ms' }}
      >
        <div className="border-b-2 border-dashed border-charcoal-200 px-5 pb-3 pt-4">
          <div className="flex items-center gap-3">
            <img src={Logo} alt="" className="h-10 w-10" />
            <div className="leading-tight">
              <p className="display-md text-sm text-charcoal-900">NACOS BUK General Election</p>
              <p className="text-xs text-charcoal-500">Ballot paper, office of the President</p>
            </div>
          </div>
        </div>

        <ol className="divide-y divide-charcoal-200 px-5" aria-label="Sample ballot. Tap a box to mark it.">
          {ROWS.map((r, i) => {
            const picked = choice === i;
            return (
              <li key={r.mark} className="flex items-center gap-4 py-4">
                <span className="display-md flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-50 text-lg text-green-700">
                  {r.mark}
                </span>
                <div className="flex-1 space-y-2" aria-hidden="true">
                  <div className={cn('h-2.5 rounded-full bg-charcoal-200', r.w1)} />
                  <div className={cn('h-2 rounded-full bg-charcoal-100', r.w2)} />
                </div>
                <button
                  type="button"
                  onClick={() => stamp(i)}
                  aria-label={`Mark candidate ${r.mark}`}
                  aria-pressed={picked}
                  className={cn(
                    'relative flex h-16 w-16 shrink-0 items-center justify-center border-2 transition-colors',
                    picked ? 'border-ink-600' : 'border-charcoal-300 hover:border-charcoal-900',
                  )}
                >
                  {picked && (
                    <span key={stampKey} className="relative">
                      <span className="ink-bloom absolute inset-0 -m-3 rounded-full bg-ink-500/40" />
                      <Thumbprint size={46} animate className="relative text-ink-600" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="flex items-center justify-between bg-charcoal-50 px-5 py-3 text-xs text-charcoal-500">
          <span>Mark one box only</span>
          <span className="tabular-nums">Serial 004 812</span>
        </div>
      </div>

      {/* Receipt slip, appears once a mark is made */}
      <div
        className={cn(
          'absolute bottom-0 right-0 w-48 rotate-2 bg-green-950 p-4 sm:w-56 text-white shadow-paper transition-all duration-700',
          choice !== null ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
        )}
        style={{ transitionDelay: choice !== null ? '450ms' : '0ms' }}
        aria-hidden={choice === null}
      >
        <p className="text-xs text-green-300">Receipt</p>
        <p className="display-md mt-1 text-lg tracking-wide">NB-7K2-Q9X</p>
        <p className="mt-2 text-xs leading-snug text-green-200">
          Proves you voted. Says nothing about who you chose.
        </p>
      </div>
    </div>
  );
}
