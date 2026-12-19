import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Shared header for inner pages: back link, poster title, intro, optional aside. */
export function PageHeader({
  back,
  title,
  intro,
  aside,
  children,
  tone = 'paper',
}: {
  back?: { to: string; label: string };
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
  tone?: 'paper' | 'forest';
}) {
  const forest = tone === 'forest';
  return (
    <section
      className={cn(
        'relative overflow-hidden border-b',
        forest ? 'border-green-900 bg-green-950 text-white' : 'border-charcoal-200 bg-paper',
      )}
    >
      {forest && (
        <div
          className="flag-stripes absolute -right-20 top-0 h-full w-64 -skew-x-12 opacity-10"
          aria-hidden="true"
        />
      )}
      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 sm:pb-16">
        {back && (
          <Link
            to={back.to}
            className={cn(
              'fade-up inline-flex items-center gap-1.5 text-sm font-medium',
              forest ? 'text-green-200 hover:text-white' : 'text-charcoal-600 hover:text-charcoal-900',
            )}
          >
            <ArrowLeft size={16} /> {back.label}
          </Link>
        )}
        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-3xl">
            <h1
              className="display fade-up text-[clamp(2.4rem,6vw,4.5rem)]"
              style={{ ['--d' as string]: '60ms' }}
            >
              {title}
            </h1>
            {intro && (
              <div
                className={cn(
                  'fade-up mt-5 max-w-2xl text-lg leading-relaxed',
                  forest ? 'text-green-100' : 'text-charcoal-600',
                )}
                style={{ ['--d' as string]: '160ms' }}
              >
                {intro}
              </div>
            )}
            {children && (
              <div className="fade-up mt-7" style={{ ['--d' as string]: '240ms' }}>
                {children}
              </div>
            )}
          </div>
          {aside && (
            <div className="fade-up shrink-0" style={{ ['--d' as string]: '300ms' }}>
              {aside}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
