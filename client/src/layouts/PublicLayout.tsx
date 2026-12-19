import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { LiveRibbon } from '@/components/LiveRibbon';
import { cn } from '@/lib/utils';

export function PublicLayout() {
  const { pathname, hash } = useLocation();
  const [showTop, setShowTop] = useState(false);

  // New page starts at the top; hash links scroll to their section.
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 900);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow-elevated"
      >
        Skip to content
      </a>
      <div className="no-print">
        <LiveRibbon />
      </div>
      <Navbar />
      <main id="main" className="flex-1">
        <div key={pathname} className="animate-fade-in">
          <Outlet />
        </div>
      </main>
      <Footer />
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className={cn(
          'no-print fixed bottom-5 right-5 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-green-950 text-white shadow-elevated transition-all duration-300 hover:bg-green-800',
          showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
        )}
      >
        <ArrowUp size={18} />
      </button>
    </div>
  );
}
