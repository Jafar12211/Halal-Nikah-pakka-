import React from 'react';
import { ShieldCheck, Mail, Phone, MessageCircle, MapPin } from 'lucide-react';

interface FooterProps {
  onOpenRegister: () => void;
  onOpenShare: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenRegister, onOpenShare }) => {
  return (
    <footer className="bg-stone-950 text-stone-300 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-stone-800">
          {/* Brand Info */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <img src="/brand-mark.svg" alt="" className="w-12 h-12" />
              <div>
                <div className="text-xl font-bold font-serif tracking-wide text-white">NIKAH PAKKA</div>
                <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-amber-300">Where Faith Meets Forever</div>
              </div>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed max-w-sm">
              Your Community. Your Connection. Your Nikah. Built to help Muslim brothers and sisters find their life partners with dignity, affordability, and family involvement.
            </p>
            <p className="text-xs text-amber-300 font-medium">
              May Allah bless every genuine search with a beautiful outcome. Ameen! 🤲
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Community Links</h4>
            <ul className="space-y-1.5 text-xs text-stone-400">
              <li>
                <a href="#home" className="hover:text-white transition-colors">Home</a>
              </li>
              <li>
                <a href="#matches-section" className="hover:text-white transition-colors">Browse Approved Profiles</a>
              </li>
              <li>
                <a href="#mission-section" className="hover:text-white transition-colors">Why Nikah Pakka</a>
              </li>
              <li>
                <a href="#duas-section" className="hover:text-white transition-colors">Du'as for Marriage</a>
              </li>
            </ul>
          </div>

          {/* Quick Actions & Official Link */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Direct Registration</h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              Register yourself or help your unmarried sibling/relative register with their consent.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={onOpenRegister}
                className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Register Candidate
              </button>
              <button
                onClick={onOpenShare}
                className="px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-medium rounded-lg transition-colors"
              >
                Share with Friends
              </button>
            </div>

          </div>
        </div>

        {/* Public administrator contact details */}
        <section aria-labelledby="contact-us-heading" className="py-8 border-b border-stone-800">
          <h3 id="contact-us-heading" className="text-sm font-bold uppercase tracking-wider text-white mb-5">
            Contact Us – Nikah Pakka Administration
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-300 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-stone-400">Administrator</p>
                <p className="text-sm font-semibold text-white">Mohammed Imam Jafar</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-amber-300 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-stone-400">Email</p>
                <a href="mailto:jafarmd0007@gmail.com" className="text-sm text-white hover:text-amber-300 underline underline-offset-4 break-all">
                  jafarmd0007@gmail.com
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-amber-300 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-stone-400">Mobile</p>
                <a href="tel:+917036368857" className="text-sm text-white hover:text-amber-300 underline underline-offset-4">
                  +91 70363 68857
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageCircle className="w-5 h-5 text-amber-300 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-stone-400">WhatsApp</p>
                <a href="https://wa.me/917036368857" target="_blank" rel="noopener noreferrer" className="text-sm text-white hover:text-amber-300 underline underline-offset-4">
                  Chat with the administrator
                </a>
              </div>
            </div>
          </div>
          <p className="mt-5 flex items-center gap-2 text-xs text-stone-400">
            <MapPin className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            Serving Yanam and the Godavari region
          </p>
        </section>

        {/* Quiet Bottom Strip */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} Nikah Pakka. Community-driven Muslim Matrimony.</p>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Honest intentions · Respect for modesty · No exploitative fees</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
