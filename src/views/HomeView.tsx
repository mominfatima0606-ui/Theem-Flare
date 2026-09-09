import React from 'react';
import { 
  Flame, 
  Sparkles, 
  ArrowRight, 
  Calendar, 
  Trophy, 
  Cpu, 
  Palette, 
  Music, 
  Activity, 
  CheckCircle2, 
  Users, 
  Award, 
  MapPin, 
  ShieldCheck 
} from 'lucide-react';
import { EventItem, EventCategory } from '../types';
import { CountdownCard } from '../components/dashboard/CountdownCard';
import { EventCard } from '../components/events/EventCard';
import { useAuth } from '../context/AuthContext';

interface HomeViewProps {
  events: EventItem[];
  userRegisteredEventIds: Set<string>;
  onNavigate: (view: string, extraData?: any) => void;
  onSelectEvent: (event: EventItem) => void;
  onRegisterEvent: (event: EventItem) => void;
  onViewTicketForEvent: (event: EventItem) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  events,
  userRegisteredEventIds,
  onNavigate,
  onSelectEvent,
  onRegisterEvent,
  onViewTicketForEvent
}) => {
  const { currentUser, openAuthModal } = useAuth();

  // Pick next major event or first featured event for countdown
  const featuredEvents = events.filter(e => e.featured).slice(0, 3);
  const upcomingEvents = events.slice(0, 6);
  const nextMajorEvent = events.find(e => e.featured) || events[0];

  const categories: {
    id: EventCategory;
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
    border: string;
    count: number;
  }[] = [
    {
      id: 'technical',
      name: 'Technical Events',
      description: 'Coding, Debugging, Project Expo, AI/ML Benchmarks, Webcraft',
      icon: <Cpu className="w-6 h-6 text-cyan-400" />,
      color: 'from-cyan-500/20 to-blue-600/10',
      border: 'border-cyan-500/30 hover:border-cyan-400',
      count: events.filter(e => e.category === 'technical').length
    },
    {
      id: 'cultural',
      name: 'Cultural Events',
      description: 'Fashion Walk, BeatDrop Dance, Singing, Traditional Day, Fresher Bash',
      icon: <Music className="w-6 h-6 text-fuchsia-400" />,
      color: 'from-fuchsia-500/20 to-pink-600/10',
      border: 'border-fuchsia-500/30 hover:border-fuchsia-400',
      count: events.filter(e => e.category === 'cultural').length
    },
    {
      id: 'creative',
      name: 'Creative Arts',
      description: 'Rangoli, Henna Mehndi, Best Out of Waste, Live Sketching',
      icon: <Palette className="w-6 h-6 text-amber-400" />,
      color: 'from-amber-500/20 to-orange-600/10',
      border: 'border-amber-500/30 hover:border-amber-400',
      count: events.filter(e => e.category === 'creative').length
    },
    {
      id: 'sports',
      name: 'Sports Tournaments',
      description: 'Box Cricket Cup, 5v5 Football, Badminton Open, Rapid Chess',
      icon: <Activity className="w-6 h-6 text-emerald-400" />,
      color: 'from-emerald-500/20 to-teal-600/10',
      border: 'border-emerald-500/30 hover:border-emerald-400',
      count: events.filter(e => e.category === 'sports').length
    }
  ];

  return (
    <div className="space-y-20">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-10 sm:pt-16 pb-12 overflow-hidden">
        {/* Glow ambient backdrops */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-amber-500/20 via-orange-600/15 to-rose-600/15 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-6 px-4">
          
          {/* Top Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/30 text-xs font-semibold text-amber-300 shadow-xl shadow-amber-500/10 animate-in fade-in zoom-in-95">
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>The Official College Event Management Platform</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span className="text-slate-400 font-normal">Theem College of Engineering</span>
          </div>

          {/* Big Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight font-['Cabinet_Grotesk'] leading-[1.08]">
            IGNITE YOUR PASSION AT{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500">
              THEEM FLARE
            </span>
          </h1>

          {/* Tagline */}
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Unleash your genius across 20+ cutting-edge technical battles, pulsating cultural spectacles, 
            creative wonders, and adrenaline-charged sports championships.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <button
              onClick={() => onNavigate('events')}
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 hover:from-amber-400 hover:to-orange-500 text-white font-extrabold text-sm tracking-wide shadow-xl shadow-orange-500/25 flex items-center gap-2 active:scale-95 transition-all"
            >
              <span>Explore Events</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {currentUser ? (
              <button
                onClick={() => onNavigate('dashboard')}
                className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700 font-bold text-sm transition-all"
              >
                Go to My Dashboard
              </button>
            ) : (
              <button
                onClick={() => openAuthModal('signup')}
                className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700 font-bold text-sm transition-all"
              >
                Register Now
              </button>
            )}
          </div>

          {/* Quick trust metrics */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-xs text-slate-400 font-medium">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Instant QR Code Passes</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Real-Time Firebase Firestore</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-orange-400" />
              <span>Official Certificates & Prizes</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LIVE FESTIVAL COUNTDOWN */}
      <section className="max-w-6xl mx-auto px-4">
        <CountdownCard
          targetEvent={nextMajorEvent}
          onAction={() => nextMajorEvent ? onSelectEvent(nextMajorEvent) : onNavigate('events')}
          actionLabel="View Milestone Event"
        />
      </section>

      {/* 3. EVENT CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Four Pillars of Excellence
          </h2>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-['Cabinet_Grotesk']">
            Event Categories
          </h3>
          <p className="text-xs text-slate-400">
            Choose your arena and showcase your talent to the entire university community.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map(cat => (
            <div
              key={cat.id}
              onClick={() => onNavigate('events', { category: cat.id })}
              className={`p-6 rounded-2xl bg-gradient-to-br ${cat.color} bg-slate-900/80 border ${cat.border} transition-all duration-300 hover:-translate-y-1 cursor-pointer group flex flex-col justify-between space-y-4`}
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                  {cat.icon}
                </div>
                <div>
                  <h4 className="font-bold text-lg text-white group-hover:text-amber-300 transition-colors">
                    {cat.name}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs font-semibold text-slate-300">
                <span>{cat.count} Events Scheduled</span>
                <ArrowRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FEATURED FLAGSHIP EVENTS */}
      {featuredEvents.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Don't Miss
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-['Cabinet_Grotesk'] mt-0.5">
                Flagship Festival Highlights
              </h3>
            </div>
            <button
              onClick={() => onNavigate('events')}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1.5"
            >
              <span>View Full Lineup ({events.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredEvents.map(event => (
              <EventCard
                key={event.id}
                event={event}
                isRegistered={userRegisteredEventIds.has(event.id)}
                onViewDetails={onSelectEvent}
                onRegister={onRegisterEvent}
                onViewTicket={onViewTicketForEvent}
              />
            ))}
          </div>
        </section>
      )}

      {/* 5. UPCOMING EVENTS GRID */}
      <section className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Complete Calendar
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-['Cabinet_Grotesk'] mt-0.5">
              Upcoming Competitions
            </h3>
          </div>
          <button
            onClick={() => onNavigate('events')}
            className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1.5"
          >
            <span>Browse All Competitions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {upcomingEvents.map(event => (
            <EventCard
              key={event.id}
              event={event}
              isRegistered={userRegisteredEventIds.has(event.id)}
              onViewDetails={onSelectEvent}
              onRegister={onRegisterEvent}
              onViewTicket={onViewTicketForEvent}
            />
          ))}
        </div>
      </section>

      {/* 6. ABOUT THEEM COLLEGE SECTION */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-12 overflow-hidden relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-xs text-amber-400 font-semibold">
                <Award className="w-3.5 h-3.5" />
                <span>Premier Engineering Institute in Palghar District</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white font-['Cabinet_Grotesk']">
                About Theem College of Engineering
              </h2>

              <p className="text-sm text-slate-300 leading-relaxed">
                Established under the aegis of H. J. Thim Trust, Theem College of Engineering is committed to 
                nurturing technical excellence, ethical leadership, and innovation. Affiliated with the University of Mumbai, 
                approved by AICTE (New Delhi) and recognized by DTE (Govt. of Maharashtra), our sprawling Boisar campus 
                serves as a hub for future-ready engineers.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                  <span className="font-extrabold text-xl text-amber-400 font-mono">NAAC</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">Accredited Quality</p>
                </div>
                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                  <span className="font-extrabold text-xl text-white font-mono">8+</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">B.Tech Specializations</p>
                </div>
                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                  <span className="font-extrabold text-xl text-white font-mono">3,000+</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">Active Campus Community</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div className="rounded-2xl overflow-hidden border border-slate-700 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1000&auto=format&fit=crop&q=80"
                  alt="Theem College Campus"
                  className="w-full h-64 object-cover"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};
