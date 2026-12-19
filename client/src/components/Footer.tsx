import { Link } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import Logo from '@/assets/nacos-logo.png';
import { CONTACT } from '@/data/committee';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-24 overflow-hidden bg-green-950 text-green-100">
      <div className="flag-stripes h-2 w-full opacity-90" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-14">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <img src={Logo} alt="NACOS" className="h-14 w-14 rounded-full bg-white p-0.5" />
              <div className="leading-tight">
                <p className="display-md text-lg text-white">NACOS BUK</p>
                <p className="text-sm text-green-200">E-Voting Portal</p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-green-200">
              The official election portal of the National Association of Computing Students,
              Faculty of Computing, Bayero University Kano. Run by NACOSIECO.
            </p>
          </div>

          <FooterCol title="Vote">
            <FooterLink to="/elections">All elections</FooterLink>
            <FooterLink to="/register">Register to vote</FooterLink>
            <FooterLink to="/login">Voter sign in</FooterLink>
          </FooterCol>

          <FooterCol title="Learn">
            <FooterLink to="/guidelines">Election guidelines</FooterLink>
            <FooterLink to="/guidelines#faq">Common questions</FooterLink>
            <FooterLink to="/committee">The committee</FooterLink>
          </FooterCol>

          <FooterCol title="Reach the committee">
            <li className="flex items-start gap-2">
              <Mail size={15} className="mt-0.5 shrink-0 text-green-400" />
              <a href={`mailto:${CONTACT.email}`} className="hover:text-white">
                {CONTACT.email}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin size={15} className="mt-0.5 shrink-0 text-green-400" />
              <span>{CONTACT.office}</span>
            </li>
          </FooterCol>
        </div>

        <p
          className="display mt-16 select-none text-[16vw] leading-[0.8] text-white/[0.06] lg:text-[11rem]"
          aria-hidden="true"
        >
          NACOS BUK
        </p>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-sm text-green-300 sm:flex-row sm:items-center">
          <p>
            © {year} NACOSIECO. Built by{' '}
            <a
              href="https://anasyakubu.netlify.app"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-white hover:underline"
            >
              Anas Yakubu
            </a>
            .
          </p>
          <Link to="/admin/login" className="hover:text-white">
            Committee sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-white">{title}</h4>
      <ul className="mt-4 space-y-2.5 text-sm text-green-200">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="transition-colors hover:text-white">
        {children}
      </Link>
    </li>
  );
}
