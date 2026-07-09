import { cn } from '@/lib/utils';

type Tone = 'green' | 'gold' | 'charcoal' | 'red' | 'blue';

const toneMap: Record<Tone, string> = {
  green: 'bg-green-50 text-green-700 ring-green-600/20',
  gold: 'bg-gold-50 text-gold-700 ring-gold-500/30',
  charcoal: 'bg-charcoal-100 text-charcoal-700 ring-charcoal-500/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
};

export function StatusBadge({
  label,
  tone = 'charcoal',
  dot = true,
}: {
  label: string;
  tone?: Tone;
  dot?: boolean;
}) {
  const dotColor: Record<Tone, string> = {
    green: 'bg-green-600',
    gold: 'bg-gold-500',
    charcoal: 'bg-charcoal-500',
    red: 'bg-red-600',
    blue: 'bg-blue-600',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        toneMap[tone],
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotColor[tone])} />}
      {label}
    </span>
  );
}
