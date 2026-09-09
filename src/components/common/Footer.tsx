import React from 'react';
import { Flame, MapPin, Mail, Phone, ExternalLink, Heart, Shield, Award, Calendar } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 text-slate-400 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-600 to-rose-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Flame className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="font-extrabold text-xl text-white font-['Cabinet_Grotesk']">
                  THEEM <span className="text-amber-400">FLARE</span>
                </span>
                <p className="text-xs text-slate-400">Annual College Festival 2026</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              The flagship annual techno-cultural and sports extravaganza of Theem College of Engineering. 
              Celebrating engineering brilliance, creative artistry, athletic spirit, and youth culture.
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-amber-300">
                <Award className="w-3.5 h-3.5" /> NAAC Accredited
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-sky-300">
                <Shield className="w-3.5 h-3.5" /> AICTE & DTE Approved
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Festival Hub</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => onNavigate('events')} className="hover:text-amber-400 transition-colors">
                  Explore Events
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('calendar')} className="hover:text-amber-400 transition-colors">
                  Festival Schedule
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('tickets')} className="hover:text-amber-400 transition-colors">
                  Download My Tickets
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-amber-400 transition-colors">
                  Student Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="hover:text-rose-400 text-rose-400/80 transition-colors">
                  Admin & Scanner
                </button>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Categories</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => onNavigate('events')} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" /> Technical Events
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('events')} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400" /> Cultural Events
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('events')} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Creative Arts
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('events')} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Sports Tournaments
                </button>
              </li>
            </ul>
          </div>

          {/* Campus Location & Contacts */}
          <div className="space-y-3 text-sm">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Theem Campus</h4>
            <div className="flex items-start gap-2.5 text-xs text-slate-400 leading-relaxed">
              <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>
                Betegaon, Boisar Chilhar Road, Boisar (E), Dist. Palghar, Maharashtra 401501
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <Phone className="w-4 h-4 text-amber-500 shrink-0" />
              <span>+91 (02525) 284909 / 284926</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <Mail className="w-4 h-4 text-amber-500 shrink-0" />
              <span>theemflare2026@theemcoe.org</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 Theem College of Engineering, Boisar. All rights reserved.</p>
          <div className="flex items-center gap-2 text-slate-400">
            <span>Powered by</span>
            <span className="text-amber-400 font-semibold">Firebase Cloud Firestore & Authentication</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
