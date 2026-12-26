import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';
import { FixMateLogo } from './FixMateLogo';

export function Footer() {
  return (
    <footer className="bg-[#0A0A0A] border-t border-[#222222] mt-20 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <FixMateLogo size="md" showTagline={true} />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Smart local home service booking built for households across Tamil Nadu.
              Fast scheduling, transparent pricing, and real-time booking tracking.
            </p>
            <p className="text-[11px] text-amber-300/80 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 inline-block">
              Demo Platform: Technician profiles & payments run in clearly labelled demo mode.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/categories" className="hover:text-[#FF6B00] transition">All Services</Link></li>
              <li><Link to="/technicians" className="hover:text-[#FF6B00] transition">Find Technicians</Link></li>
              <li><Link to="/book" className="hover:text-[#FF6B00] transition">Book a Service</Link></li>
              <li><Link to="/technician/register" className="hover:text-[#FF6B00] transition">Become a Technician</Link></li>
              <li><Link to="/technician/login" className="hover:text-[#FF6B00] transition">Technician Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/about" className="hover:text-[#FF6B00] transition">About FixMate</Link></li>
              <li><Link to="/contact" className="hover:text-[#FF6B00] transition">Contact Us</Link></li>
              <li><Link to="/terms" className="hover:text-[#FF6B00] transition">Terms of Service</Link></li>
              <li><Link to="/privacy" className="hover:text-[#FF6B00] transition">Privacy Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Contact
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <span>Karur, Tamil Nadu • Serving 16+ cities statewide</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#FF6B00] shrink-0" />
                <span>+91 98400 00000 (Demo)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FF6B00] shrink-0" />
                <a href="mailto:support@fixmate.in" className="hover:text-white transition">
                  support@fixmate.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#222222] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} FixMate — Because You Deserve Solutions!</p>
          <p>Built for Karur & Tamil Nadu • React • Express • Prisma</p>
        </div>
      </div>
    </footer>
  );
}

