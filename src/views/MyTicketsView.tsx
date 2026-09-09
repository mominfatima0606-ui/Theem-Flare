import React, { useState, useMemo } from 'react';
import { Ticket, Filter, Sparkles, ArrowRight, Download, Calendar, Search } from 'lucide-react';
import { TicketRecord, TicketStatus } from '../types';
import { TicketCard } from '../components/tickets/TicketCard';
import { TicketModal } from '../components/tickets/TicketModal';
import { useAuth } from '../context/AuthContext';

interface MyTicketsViewProps {
  tickets: TicketRecord[];
  onNavigate: (view: string) => void;
}

export const MyTicketsView: React.FC<MyTicketsViewProps> = ({ tickets, onNavigate }) => {
  const { currentUser, openAuthModal } = useAuth();

  const [statusFilter, setStatusFilter] = useState<'ALL' | TicketStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<TicketRecord | null>(null);

  const filteredTickets = useMemo(() => {
    return tickets.filter(t => {
      // Filter status
      if (statusFilter !== 'ALL' && t.status !== statusFilter) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = t.eventName?.toLowerCase().includes(q);
        const matchId = t.id?.toLowerCase().includes(q) || t.registrationId?.toLowerCase().includes(q);
        const matchVenue = t.venue?.toLowerCase().includes(q);
        if (!matchName && !matchId && !matchVenue) return false;
      }
      return true;
    });
  }, [tickets, statusFilter, searchQuery]);

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mx-auto">
          <Ticket className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white font-['Cabinet_Grotesk']">
            Sign In to View Your Passes
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Please log in with your student email to access your registered event tickets and digital entry QR passes.
          </p>
        </div>
        <button
          onClick={() => openAuthModal('login')}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-sm shadow-lg shadow-orange-500/20"
        >
          Login to Access Passes
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Digital Entry Passes</span>
          </div>
          <h1 className="text-3xl font-black text-white font-['Cabinet_Grotesk'] tracking-tight">
            My Event Tickets
          </h1>
          <p className="text-xs text-slate-400">
            Present these QR codes at the gate or check-in counters for verification.
          </p>
        </div>

        <button
          onClick={() => onNavigate('events')}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-amber-400 flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <span>Register for More Events</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Status filters */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {[
            { id: 'ALL', label: `All Tickets (${tickets.length})` },
            { id: 'VALID', label: `Upcoming / Valid (${tickets.filter(t => t.status === 'VALID').length})` },
            { id: 'USED', label: `Checked In (${tickets.filter(t => t.status === 'USED').length})` },
            { id: 'CANCELLED', label: `Cancelled (${tickets.filter(t => t.status === 'CANCELLED').length})` }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                statusFilter === f.id
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                  : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search tickets..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Tickets Grid */}
      {filteredTickets.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
            <Ticket className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-200">No tickets found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {tickets.length === 0
                ? "You haven't registered for any events yet. Explore the festival lineup to get started!"
                : "No tickets matched the current filter criteria."}
            </p>
          </div>
          {tickets.length === 0 && (
            <button
              onClick={() => onNavigate('events')}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-md shadow-amber-500/20"
            >
              Browse Festival Events
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredTickets.map(ticket => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onView={(t) => setSelectedTicket(t)}
              onDownload={(t) => setSelectedTicket(t)}
            />
          ))}
        </div>
      )}

      {/* View/Print Modal */}
      <TicketModal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        ticket={selectedTicket}
      />

    </div>
  );
};
