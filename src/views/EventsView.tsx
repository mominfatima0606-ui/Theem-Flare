import React, { useState, useMemo } from 'react';
import { Search, Filter, Calendar, MapPin, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { EventItem, EventCategory, EventStatus } from '../types';
import { EventCard } from '../components/events/EventCard';

interface EventsViewProps {
  events: EventItem[];
  userRegisteredEventIds: Set<string>;
  initialCategory?: EventCategory | 'all';
  onSelectEvent: (event: EventItem) => void;
  onRegisterEvent: (event: EventItem) => void;
  onViewTicketForEvent: (event: EventItem) => void;
}

export const EventsView: React.FC<EventsViewProps> = ({
  events,
  userRegisteredEventIds,
  initialCategory = 'all',
  onSelectEvent,
  onRegisterEvent,
  onViewTicketForEvent
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'registered'>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Arenas' },
    { id: 'technical', label: 'Technical' },
    { id: 'cultural', label: 'Cultural' },
    { id: 'creative', label: 'Creative Arts' },
    { id: 'sports', label: 'Sports Tournaments' }
  ];

  // Distinct dates for quick filter
  const distinctDates = useMemo(() => {
    const dates = Array.from(new Set(events.map(e => e.date))).sort();
    return dates;
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter(e => {
      // 1. Search Query (name, venue, category, description)
      const q = searchQuery.toLowerCase().trim();
      if (q) {
        const matchesName = e.name.toLowerCase().includes(q);
        const matchesVenue = e.venue.toLowerCase().includes(q);
        const matchesCategory = e.category.toLowerCase().includes(q);
        const matchesDesc = e.description.toLowerCase().includes(q);
        if (!matchesName && !matchesVenue && !matchesCategory && !matchesDesc) {
          return false;
        }
      }

      // 2. Category
      if (selectedCategory !== 'all' && e.category !== selectedCategory) {
        return false;
      }

      // 3. Date
      if (dateFilter !== 'all' && e.date !== dateFilter) {
        return false;
      }

      // 4. Availability / Registration
      const isReg = userRegisteredEventIds.has(e.id);
      if (availabilityFilter === 'available' && (e.availableSeats <= 0 || e.status === 'closed')) {
        return false;
      }
      if (availabilityFilter === 'registered' && !isReg) {
        return false;
      }

      return true;
    });
  }, [events, searchQuery, selectedCategory, dateFilter, availabilityFilter, userRegisteredEventIds]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Page Title Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Festival Schedule & Arena Catalog</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white font-['Cabinet_Grotesk'] tracking-tight">
          Explore Festival Events
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
          Browse competitions, workshops, spectacles, and matches across Technical, Cultural, Creative, and Sports categories.
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
        
        {/* Row 1: Search input + Availability filter */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by event title, keyword, or venue..."
              className="w-full pl-10 pr-9 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={availabilityFilter}
              onChange={e => setAvailabilityFilter(e.target.value as any)}
              className="w-full sm:w-auto px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-medium text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Seats / Status</option>
              <option value="available">Seats Available Only</option>
              <option value="registered">My Registered Events</option>
            </select>

            <select
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-medium text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Dates</option>
              {distinctDates.map(d => (
                <option key={d} value={d}>
                  {new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2: Category Pill Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                    : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

      </div>

      {/* Events Result Summary & Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-400 px-1">
          <span>Showing <strong className="text-white">{filteredEvents.length}</strong> events</span>
          {(searchQuery || selectedCategory !== 'all' || availabilityFilter !== 'all' || dateFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setAvailabilityFilter('all');
                setDateFilter('all');
              }}
              className="text-amber-400 hover:underline font-semibold"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filteredEvents.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
              <Search className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-200">No events matched your criteria</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try clearing your search query or changing category and date filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map(event => (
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
        )}
      </div>

    </div>
  );
};
