import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '@/store/AuthContext';
import { useToast } from '@/store/ToastContext';
import { cn, initials } from '@/lib/utils';
import Logo from '@/assets/nacos-logo.png';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/elections', label: 'Elections' },
  { to: '/committee', label: 'Committee' },
  { to: '/guidelines', label: 'Guidelines' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { student, logoutStudent } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logoutStudent();
    toast.success('Signed out');
    navigate('/');
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative px-3 py-2 text-sm font-medium transition-colors',
      'after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-green-600 after:transition-transform after:duration-300',
      isActive
        ? 'text-charcoal-900 after:scale-x-100'
        : 'text-charcoal-600 hover:text-charcoal-900 after:scale-x-0 hover:after:scale-x-100',
    );

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-[background-color,box-shadow] duration-300',
        scrolled ? 'bg-white/90 shadow-[0_1px_0_0_#d3dbd1] backdrop-blur-md' : 'bg-paper',
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4">
        <Link to="/" aria-label="NACOS BUK home" className="flex items-center gap-3">
          <img src={Logo} alt="" className="h-11 w-11" />
          <span className="hidden leading-none sm:block">
            <span className="display-md block text-[15px] text-charcoal-900">NACOS BUK</span>
            <span className="mt-1 block text-xs text-charcoal-500">Electoral Committee</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={navClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {student ? (
            <>
              <span className="flex items-center gap-2 rounded-full border border-charcoal-200 bg-white py-1 pl-1 pr-3 text-sm text-charcoal-700">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-600 text-[11px] font-semibold text-white">
                  {initials(student.fullName)}
                </span>
                {student.fullName.split(' ')[0]}
              </span>
              <button onClick={handleLogout} className="btn-ghost px-3" aria-label="Sign out">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">
                Sign in
              </Link>
              <Link to="/register" className="btn-dark">
                Register to vote
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-full p-2 text-charcoal-800 hover:bg-charcoal-100 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="animate-slide-up border-t border-charcoal-200 bg-white px-4 pb-5 pt-2 md:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  cn(
                    'display-md border-b border-charcoal-100 py-3 text-2xl',
                    isActive ? 'text-green-700' : 'text-charcoal-900',
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            {student ? (
              <button onClick={handleLogout} className="btn-secondary w-full">
                <LogOut size={16} /> Sign out
              </button>
            ) : (
              <>
                <Link to="/register" className="btn-dark w-full">
                  Register to vote
                </Link>
                <Link to="/login" className="btn-secondary w-full">
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
