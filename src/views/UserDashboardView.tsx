import React, { useState, useEffect } from 'react';
import { 
  User, 
  Calendar, 
  Ticket, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  ArrowRight, 
  Bell, 
  ShieldCheck, 
  ExternalLink,
  Flame,
  Award,
  Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EventItem, TicketRecord, RegistrationRecord, AppNotification } from '../types';
import { CountdownCard } from '../components/dashboard/CountdownCard';
import { TicketCard } from '../components/tickets/TicketCard';
import { TicketModal } from '../components/tickets/TicketModal';
import { fetchNotifications, markNotificationRead } from '../firebase/services';

interface UserDashboardViewProps {
  events: EventItem[];
  userTickets: TicketRecord[];
  userRegistrations: RegistrationRecord[];
  onNavigate: (view: string, extra?: any) => void;
  onSelectEvent: (event: EventItem) => void;
}

export const UserDashboardView: React.FC<UserDashboardViewProps> = ({
  events,
  userTickets,
  userRegistrations,
  onNavigate,
  onSelectEvent
}) => {
  const { currentUser, userProfile, openAuthModal } = useAuth();
  const [selectedTicket, setSelectedTicket] = useState<TicketRecord | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (currentUser) {
      fetchNotifications(currentUser.uid).then(n => setNotifications(n));
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white font-['Cabinet_Grotesk']">
          Student Dashboard
        </h2>
        <p className="text-xs text-slate-400">
          Sign in to view your registrations, statistics, and festival pass schedule.
        </p>
        <button
          onClick={() => openAuthModal('login')}
          className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs"
        >
          Sign In
        </button>
      </div>
    );
  }

  // Calculate statistics
  const totalRegistrations = userRegistrations.length;
  const validTickets = userTickets.filter(t => t.status === 'VALID').length;
  const usedTickets = userTickets.filter(t => t.status === 'USED').length;

  // Next event for countdown
  const nextEventId = userRegistrations[0]?.eventId;
  const nextRegisteredEvent = events.find(e => e.id === nextEventId) || null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome & Profile Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white font-black text-2xl font-['Cabinet_Grotesk'] shadow-lg shadow-orange-500/20 border-2 border-white/10">
            {userProfile?.displayName ? userProfile.displayName.charAt(0).toUpperCase() : 'S'}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Student Portal
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                {userProfile?.studentId || 'Theem COE'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-['Cabinet_Grotesk'] tracking-tight">
              Welcome, {userProfile?.displayName || 'Student'}!
            </h1>
            <p className="text-xs text-slate-400">
              {userProfile?.department || 'Theem College of Engineering'} • {userProfile?.year || 'TE'}
            </p>
          </div>
        </div>

        {/* Quick Actions Shortcuts */}
        <div className="flex flex-wrap items-center gap-2 relative z-10 w-full md:w-auto">
          <button
            onClick={() => onNavigate('events')}
            className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Quick Register</span>
          </button>
          <button
            onClick={() => onNavigate('tickets')}
            className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>My Passes</span>
          </button>
          <button
            onClick={() => onNavigate('profile')}
            className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-semibold"
            title="Edit Profile"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 Key Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Registered</span>
            <Layers className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{totalRegistrations}</p>
          <p className="text-[11px] text-slate-500">Across all 4 festival pillars</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Valid Tickets</span>
            <Ticket className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400 font-mono">{validTickets}</p>
          <p className="text-[11px] text-slate-500">Ready for gate verification</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Attended / Checked-In</span>
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{usedTickets}</p>
          <p className="text-[11px] text-slate-500">Official gate admissions</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Festival Status</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <p className="text-xl font-bold text-amber-300">Active Stage</p>
          <p className="text-[11px] text-slate-500">Theem Boisar Campus</p>
        </div>
      </div>

      {/* Next Event Countdown Card */}
      {nextRegisteredEvent ? (
        <CountdownCard
          targetEvent={nextRegisteredEvent}
          customTitle={`Your Next Event: ${nextRegisteredEvent.name}`}
          onAction={() => onSelectEvent(nextRegisteredEvent)}
          actionLabel="View Event Brief"
        />
      ) : (
        <CountdownCard
          targetEvent={events[0]}
          customTitle="THEEM FLARE 2026 Grand Celebration"
          onAction={() => onNavigate('events')}
          actionLabel="Explore All Events"
        />
      )}

      {/* Main Grid: My Tickets (Left 8 cols) & Notifications / Quick List (Right 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Active Tickets */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white font-['Cabinet_Grotesk'] flex items-center gap-2">
              <Ticket className="w-5 h-5 text-amber-400" />
              <span>My Active Tickets</span>
            </h3>
            <button
              onClick={() => onNavigate('tickets')}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold"
            >
              View All ({userTickets.length})
            </button>
          </div>

          {userTickets.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3">
              <Ticket className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">No active tickets generated yet.</p>
              <button
                onClick={() => onNavigate('events')}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs"
              >
                Find Events to Register
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {userTickets.slice(0, 3).map(ticket => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  onView={(t) => setSelectedTicket(t)}
                  onDownload={(t) => setSelectedTicket(t)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right: Notifications & Quick Updates */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Notifications Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <Bell className="w-3.5 h-3.5 text-amber-400" />
                <span>Festival Notifications</span>
              </h4>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                {notifications.length}
              </span>
            </div>

            {notifications.length === 0 ? (
              <p className="text-xs text-slate-500 py-3 text-center">No new notifications</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {notifications.map(n => (
                  <div
                    key={n.id}
                    onClick={() => markNotificationRead(n.id)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1 cursor-pointer hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">{n.title}</span>
                      <span className="text-[10px] text-slate-500">{new Date(n.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Help Card */}
          <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/25 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-400">
              <ShieldCheck className="w-4 h-4" />
              <h4 className="text-xs font-bold uppercase tracking-wider">Campus Entry Guidelines</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ensure you carry your College ID Card along with your digital QR Code Pass for verification at the security desk.
            </p>
            <div className="pt-1">
              <button
                onClick={() => onNavigate('contact')}
                className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
              >
                <span>Helpdesk Contacts</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

        </div>

      </div>

      <TicketModal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        ticket={selectedTicket}
      />

    </div>
  );
};
