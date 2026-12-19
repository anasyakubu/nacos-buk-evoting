import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Vote,
  Users,
  ShieldCheck,
  Upload,
  ScrollText,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '@/store/AuthContext';
import { cn } from '@/lib/utils';
import Logo from "@/assets/nacos-logo.png"

const nav = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/elections', label: 'Elections', icon: Vote },
  { to: '/admin/student-import', label: 'Student import', icon: Upload, superOnly: true },
  { to: '/admin/admins', label: 'Administrators', icon: ShieldCheck, superOnly: true },
  { to: '/admin/audit-logs', label: 'Audit logs', icon: ScrollText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { admin } = useAuth();
  const isSuper = admin?.role === 'super_admin';

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-200',
      isActive
        ? 'bg-white text-green-950'
        : 'text-green-100/80 hover:bg-white/5 hover:text-white',
    );

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-charcoal-950/50 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-hidden bg-green-950 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-2.5">
            <div className="rounded-full bg-white p-0.5">
              {/* <BrandMark size={26} /> */}
              <img src={Logo} alt='NACOS BUK' className='h-9 w-9' />
            </div>
            <div className="leading-tight">
              <p className="display-md text-sm text-white">NACOSIECO</p>
              <p className="text-[10px] text-green-200">Election Committee</p>
            </div>
          </div>
          <button className="text-green-100 lg:hidden" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {nav
            .filter((n) => !n.superOnly || isSuper)
            .map((n) => (
              <NavLink key={n.to} to={n.to} className={linkClass} onClick={onClose}>
                <n.icon size={18} />
                {n.label}
              </NavLink>
            ))}
        </nav>

        <div className="flag-stripes h-1.5 w-full opacity-60" aria-hidden="true" />
        <div className="p-4">
          <p className="text-xs text-green-200">
            Signed in as <span className="font-medium text-white">{admin?.username}</span>
          </p>
          <p className="mt-0.5 text-xs text-green-300">
            {isSuper ? 'Super Admin' : 'Election Admin'}
          </p>
        </div>
      </aside>
    </>
  );
}
