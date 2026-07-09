import { cn } from '@/lib/utils';

/**
 * Original institutional emblem for the platform. A ring bearing the association
 * name encircles a stylized circuit-network motif — echoing the NACOS identity
 * (computing + Nigeria) without reproducing the association's official artwork.
 */
export function BrandMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="NACOS BUK emblem"
    >
      <circle cx="50" cy="50" r="48" fill="#1f6a33" />
      <circle cx="50" cy="50" r="37" fill="#ffffff" />
      {/* circuit network */}
      <g stroke="#1f6a33" strokeWidth="2.4" strokeLinecap="round">
        <line x1="35" y1="38" x2="50" y2="46" />
        <line x1="50" y1="46" x2="66" y2="38" />
        <line x1="50" y1="46" x2="50" y2="64" />
        <line x1="35" y1="60" x2="50" y2="64" />
        <line x1="50" y1="64" x2="66" y2="60" />
        <line x1="35" y1="38" x2="35" y2="60" />
        <line x1="66" y1="38" x2="66" y2="60" />
      </g>
      <g fill="#1f6a33">
        <circle cx="35" cy="38" r="4" />
        <circle cx="66" cy="38" r="4" />
        <circle cx="50" cy="46" r="4.5" />
        <circle cx="35" cy="60" r="4" />
        <circle cx="66" cy="60" r="4" />
        <circle cx="50" cy="64" r="4.5" />
      </g>
      <g fill="#c08f2d">
        <circle cx="50" cy="46" r="2" />
      </g>
    </svg>
  );
}

export function BrandWordmark({
  size = 40,
  subtitle = 'Faculty of Computing · BUK',
  className,
  compact,
}: {
  size?: number;
  subtitle?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <BrandMark size={size} />
      {!compact && (
        <div className="leading-tight">
          <p className="font-display text-base font-bold tracking-tight text-charcoal-900">
            NACOS BUK
          </p>
          <p className="text-[11px] font-medium text-charcoal-500">{subtitle}</p>
        </div>
      )}
    </div>
  );
}
