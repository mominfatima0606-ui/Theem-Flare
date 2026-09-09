import React from 'react';
import { Flame, Award, Shield, Users, Target, Heart, Sparkles, MapPin } from 'lucide-react';

export const AboutView: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* Hero Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-400">
          <Flame className="w-3.5 h-3.5" />
          <span>Legacy of Innovation & Artistry</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white font-['Cabinet_Grotesk'] tracking-tight">
          About THEEM FLARE
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          The premier annual techno-cultural and athletic celebration of Theem College of Engineering, Boisar.
        </p>
      </div>

      {/* College Overview & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
          <h2 className="text-2xl font-bold text-white font-['Cabinet_Grotesk']">
            Our Festival Heritage
          </h2>
          <p>
            THEEM FLARE was conceived as a vibrant platform where technical innovation converges with boundless cultural 
            creativity. Organized annually by the Student Council under the patronage of H. J. Thim Trust, the festival 
            attracts thousands of passionate participants across Maharashtra.
          </p>
          <p>
            From autonomous robotics and hackathons to classical Indian dance battles, rock orchestra nights, and university 
            sports cups, THEEM FLARE is a transformative collegiate milestone designed to inspire future-ready engineers.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-amber-300 font-semibold">
              4 Exciting Arenas
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-cyan-300 font-semibold">
              20+ Competitions
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-emerald-300 font-semibold">
              Cash Prizes & Trophy Laurels
            </span>
          </div>
        </div>

        <div className="rounded-3xl overflow-hidden border border-slate-800 shadow-2xl relative">
          <img
            src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1000&auto=format&fit=crop&q=80"
            alt="Festival crowd celebration"
            className="w-full h-80 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white text-xs">
            <span className="font-bold block">Theem College Boisar Campus</span>
            <span className="text-slate-400 text-[11px]">Celebrating youth, engineering and sportsmanship</span>
          </div>
        </div>
      </div>

      {/* College Credentials */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6">
        <h3 className="text-xl font-bold text-white font-['Cabinet_Grotesk'] text-center">
          Institutional Affiliations & Recognition
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-2">
            <Award className="w-8 h-8 text-amber-400 mx-auto" />
            <h4 className="font-bold text-sm text-white">University of Mumbai</h4>
            <p className="text-xs text-slate-400">Permanently affiliated engineering curriculum and degree certifications.</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-2">
            <Shield className="w-8 h-8 text-sky-400 mx-auto" />
            <h4 className="font-bold text-sm text-white">AICTE & DTE Approved</h4>
            <p className="text-xs text-slate-400">Recognized by the Directorate of Technical Education, Govt. of Maharashtra.</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-2">
            <Target className="w-8 h-8 text-emerald-400 mx-auto" />
            <h4 className="font-bold text-sm text-white">NAAC Accredited</h4>
            <p className="text-xs text-slate-400">Recognized for institutional quality, research, and holistic student development.</p>
          </div>
        </div>
      </div>

      {/* Festival Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
          <span className="font-extrabold text-cyan-400 text-sm block">01. Technical Brilliance</span>
          <p className="text-slate-400 leading-relaxed">
            Hackathons, AI vision benchmarks, embedded circuits, web craft, and robotic gladiators.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
          <span className="font-extrabold text-fuchsia-400 text-sm block">02. Cultural Harmony</span>
          <p className="text-slate-400 leading-relaxed">
            Inter-college music battles, classical and western dance, theatre, fashion ramp walks.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
          <span className="font-extrabold text-amber-400 text-sm block">03. Creative Arts</span>
          <p className="text-slate-400 leading-relaxed">
            Fine arts, live sketching, sustainable innovation, henna design, digital illustrations.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
          <span className="font-extrabold text-emerald-400 text-sm block">04. Athletic Glory</span>
          <p className="text-slate-400 leading-relaxed">
            Night box cricket, 5v5 soccer cups, badminton smashes, and intense tactical chess clashes.
          </p>
        </div>
      </div>

    </div>
  );
};
