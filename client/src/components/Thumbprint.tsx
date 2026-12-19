import { useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * An inked thumbprint — the mark a Nigerian voter leaves on the ballot paper.
 * Drawn as broken concentric ridges, roughened by an SVG displacement filter
 * so it reads as ink on paper rather than a vector icon.
 */
export function Thumbprint({
  size = 64,
  className,
  color = 'currentColor',
  animate = false,
}: {
  size?: number;
  className?: string;
  color?: string;
  animate?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const ridges = Array.from({ length: 9 }, (_, i) => i);

  return (
    <svg
      width={size}
      height={size * 1.22}
      viewBox="0 0 100 122"
      className={cn(animate && 'stamp-in', className)}
      aria-hidden="true"
    >
      <defs>
        <filter id={`rough-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="3.2" />
        </filter>
        <clipPath id={`clip-${id}`}>
          <ellipse cx="50" cy="61" rx="44" ry="57" />
        </clipPath>
      </defs>
      <g
        filter={`url(#rough-${id})`}
        clipPath={`url(#clip-${id})`}
        fill="none"
        stroke={color}
        strokeLinecap="round"
      >
        {ridges.map((i) => {
          const rx = 6 + i * 5.2;
          const ry = 9 + i * 6.6;
          // Each ridge breaks somewhere different, like a real print.
          const gap = 14 + ((i * 37) % 40);
          const dash = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
          return (
            <ellipse
              key={i}
              cx={50 + (i % 2 ? 1.2 : -0.8)}
              cy={66 - i * 0.9}
              rx={rx}
              ry={ry}
              strokeWidth={3.1}
              strokeDasharray={`${dash - gap} ${gap}`}
              strokeDashoffset={i * 23}
              opacity={0.92 - i * 0.03}
            />
          );
        })}
        <path d="M30 30 C 45 18, 62 20, 74 34" strokeWidth="3" opacity="0.8" />
        <path d="M24 96 C 40 110, 64 110, 78 94" strokeWidth="3" opacity="0.7" />
      </g>
    </svg>
  );
}
