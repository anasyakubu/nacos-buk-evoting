import { ReactNode } from 'react';
import { Thumbprint } from './Thumbprint';
import Logo from '@/assets/nacos-logo.png';

/**
 * Split layout for voter sign-in and registration: a forest-green panel that
 * explains what happens next, and the form on paper.
 */
export function AuthShell({
  title,
  intro,
  panelTitle,
  panelPoints,
  children,
  footer,
}: {
  title: string;
  intro: ReactNode;
  panelTitle: string;
  panelPoints: string[];
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-7xl gap-0 px-4 py-10 lg:grid-cols-[0.9fr_1fr] lg:py-14">
      <aside className="relative hidden overflow-hidden rounded-[32px] bg-green-950 p-10 text-white lg:flex lg:flex-col">
        <div className="flag-stripes absolute -right-16 -top-10 h-64 w-64 rotate-12 rounded-3xl opacity-15" aria-hidden="true" />
        <Thumbprint size={260} className="absolute -bottom-20 -left-12 text-green-800/60" />
        <img src={Logo} alt="NACOS" className="relative h-16 w-16 rounded-full bg-white p-0.5" />
        <h2 className="display relative mt-auto pt-24 text-5xl">{panelTitle}</h2>
        <ul className="relative mt-8 space-y-4">
          {panelPoints.map((p, i) => (
            <li
              key={p}
              className="fade-up flex gap-3 text-green-100"
              style={{ ['--d' as string]: `${200 + i * 120}ms` }}
            >
              <span className="mt-2 h-1.5 w-3 shrink-0 rounded-full bg-green-400" />
              {p}
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex flex-col justify-center lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <img src={Logo} alt="NACOS BUK" className="h-14 w-14 lg:hidden" />
          <h1 className="display fade-up mt-6 text-4xl text-charcoal-900 sm:text-5xl lg:mt-0">
            {title}
          </h1>
          <div className="fade-up mt-3 text-charcoal-600" style={{ ['--d' as string]: '100ms' }}>
            {intro}
          </div>
          <div className="fade-up mt-8" style={{ ['--d' as string]: '180ms' }}>
            {children}
          </div>
          {footer && <div className="mt-8 text-sm text-charcoal-600">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
