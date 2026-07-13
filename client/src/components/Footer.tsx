import { Link } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import { BrandMark } from './Brand';
import Logo from "@/assets/nacos-logo.png"

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 border-t border-charcoal-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              {/* <BrandMark size={36} /> */}
              <img src={Logo} alt='NACOS BUK' className='w-16' />
              <div className="leading-tight">
                <p className="font-display font-bold text-charcoal-900">NACOS BUK</p>
                <p className="text-xs text-charcoal-500">E-Voting Platform</p>
              </div>
            </div>
            <p className="mt-3 max-w-xs text-sm text-charcoal-500">
              The official secure online election portal of the National Association of Computing
              Students, Bayero University Kano — administered by NACOSIECO.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-charcoal-800">Portal</h4>
            <ul className="mt-3 space-y-2 text-sm text-charcoal-500">
              <li><Link to="/elections" className="hover:text-charcoal-900">Elections</Link></li>
              <li><Link to="/guidelines" className="hover:text-charcoal-900">Election guidelines</Link></li>
              <li><Link to="/register" className="hover:text-charcoal-900">Register to vote</Link></li>
              <li><Link to="/login" className="hover:text-charcoal-900">Voter sign in</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-charcoal-800">Your vote is protected</h4>
            <ul className="mt-3 space-y-2 text-sm text-charcoal-500">
              <li className="flex items-start gap-2">
                <Lock size={15} className="mt-0.5 text-green-600" /> Ballots are stored separately from your identity.
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck size={15} className="mt-0.5 text-green-600" /> One secure vote per student, enforced at the database.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-charcoal-100 pt-6 text-xs text-charcoal-400 sm:flex-row">
          <p>© {year} NACOSIECO — <Link className='font-bold text-black' to={"https://anasyakubu.netlify.app"}>Build by Anas Yakubu</Link>.</p>
          <Link to="/admin/login" className="hover:text-charcoal-700">Committee sign in</Link>
        </div>
      </div>
    </footer>
  );
}
