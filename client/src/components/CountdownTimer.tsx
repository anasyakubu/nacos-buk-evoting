import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

function diff(target: number) {
  const total = Math.max(0, target - Date.now());
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((total / (1000 * 60)) % 60);
  const seconds = Math.floor((total / 1000) % 60);
  return { total, days, hours, minutes, seconds };
}

export function useCountdown(target: string | Date, onExpire?: () => void) {
  const targetMs = new Date(target).getTime();
  const [time, setTime] = useState(() => diff(targetMs));

  useEffect(() => {
    setTime(diff(targetMs));
    const id = setInterval(() => {
      const next = diff(targetMs);
      setTime(next);
      if (next.total <= 0) {
        clearInterval(id);
        onExpire?.();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [targetMs, onExpire]);

  return time;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** A digit that re-mounts (and so re-animates) whenever its value changes. */
function Digit({ value }: { value: string }) {
  return (
    <span key={value} className="tick inline-block">
      {value}
    </span>
  );
}

export function CountdownTimer({
  target,
  label = 'Time remaining',
  onExpire,
  variant = 'blocks',
  tone = 'light',
}: {
  target: string | Date;
  label?: string;
  onExpire?: () => void;
  variant?: 'blocks' | 'inline';
  tone?: 'light' | 'dark';
}) {
  const time = useCountdown(target, onExpire);

  if (variant === 'inline') {
    return (
      <span className="inline-flex items-baseline gap-1 font-semibold tabular-nums" aria-label={label}>
        {time.days > 0 && <span>{time.days}d</span>}
        <span>
          {pad(time.hours)}:{pad(time.minutes)}:<Digit value={pad(time.seconds)} />
        </span>
      </span>
    );
  }

  const units = [
    { value: time.days, label: 'days' },
    { value: time.hours, label: 'hours' },
    { value: time.minutes, label: 'min' },
    { value: time.seconds, label: 'sec' },
  ];
  const dark = tone === 'dark';

  return (
    <div>
      <p className={cn('mb-2 text-sm font-medium', dark ? 'text-green-100' : 'text-charcoal-600')}>
        {label}
      </p>
      <div className="flex items-stretch gap-1.5" aria-live="off">
        {units.map((u, i) => (
          <div key={u.label} className="flex items-stretch gap-1.5">
            <div
              className={cn(
                'flex min-w-[3.4rem] flex-col items-center rounded-xl px-2 py-2',
                dark ? 'bg-white/10' : 'border border-charcoal-200 bg-white',
              )}
            >
              <span
                className={cn(
                  'display-md text-2xl tabular-nums',
                  dark ? 'text-white' : 'text-green-700',
                )}
              >
                {i === 3 ? <Digit value={pad(u.value)} /> : pad(u.value)}
              </span>
              <span className={cn('text-[11px]', dark ? 'text-green-200' : 'text-charcoal-500')}>
                {u.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
