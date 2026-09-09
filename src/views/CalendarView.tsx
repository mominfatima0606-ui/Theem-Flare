import React, { useState, useMemo } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, Sparkles, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { EventItem, EventCategory } from '../types';

interface CalendarViewProps {
  events: EventItem[];
  userRegisteredEventIds: Set<string>;
  onSelectEvent: (event: EventItem) => void;
  onRegisterEvent: (event: EventItem) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  userRegisteredEventIds,
  onSelectEvent,
  onRegisterEvent
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Sort distinct festival dates
  const festivalDates = useMemo(() => {
    const dates = Array.from(new Set(events.map(e => e.date))).sort();
    return dates.length > 0 ? dates : ['2026-09-22', '2026-09-23', '2026-09-24', '2026-09-25'];
  }, [events]);

  const [selectedDate, setSelectedDate] = useState<string>(festivalDates[0] || '2026-09-22');

  const filteredEventsForDate = useMemo(() => {
    return events.filter(e => {
      if (e.date !== selectedDate) return false;
      if (selectedCategory !== 'all' && e.category !== selectedCategory) return false;
      return true;
    }).sort((a, b) => a.time.localeCompare(b.time));
  }, [events, selectedDate, selectedCategory]);

  const getCategoryColor = (cat: EventCategory) => {
    switch (cat) {
      case 'technical': return 'border-cyan-500/40 text-cyan-400 bg-cyan-500/10';
      case 'cultural': return 'border-fuchsia-500/40 text-fuchsia-400 bg-fuchsia-500/10';
      case 'creative': return 'border-amber-500/40 text-amber-400 bg-amber-500/10';
      case 'sports': return 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Title */}
      <div className="space-y-2 text-center max-w-xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-400">
          <CalendarIcon className="w-3.5 h-3.5" />
          <span>Festival Schedule & Chronology</span>
        </div>
        <h1 className="text-3xl font-black text-white font-['Cabinet_Grotesk'] tracking-tight">
          THEEM FLARE Calendar
        </h1>
        <p className="text-xs text-slate-400">
          Plan your 4-day festival itinerary across technical arenas, main stage, and sports grounds.
        </p>
      </div>

      {/* Date Selector Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-3 flex items-center justify-center gap-2 overflow-x-auto shadow-xl">
        {festivalDates.map((dateStr, idx) => {
          const dateObj = new Date(dateStr);
          const isSelected = selectedDate === dateStr;
          const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
          const monthDay = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          const eventCount = events.filter(e => e.date === dateStr).length;

          return (
            <button
              key={dateStr}
              onClick={() => setSelectedDate(dateStr)}
              className={`flex-1 min-w-[120px] py-3 px-4 rounded-2xl flex flex-col items-center transition-all ${
                isSelected
                  ? 'bg-gradient-to-b from-amber-500 to-orange-600 text-white shadow-lg shadow-orange-500/20'
                  : 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/80'
              }`}
            >
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-90">
                Day {idx + 1} • {dayName}
              </span>
              <span className="text-sm font-extrabold mt-0.5">{monthDay}</span>
              <span className={`text-[10px] mt-1 px-2 py-0.5 rounded-full ${
                isSelected ? 'bg-black/20 text-amber-100 font-semibold' : 'bg-slate-900 text-slate-500'
              }`}>
                {eventCount} events
              </span>
            </button>
          );
        })}
      </div>

      {/* Category Pills */}
      <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'All Categories' },
          { id: 'technical', label: 'Technical' },
          { id: 'cultural', label: 'Cultural' },
          { id: 'creative', label: 'Creative' },
          { id: 'sports', label: 'Sports' }
        ].map(c => (
          <button
            key={c.id}
            onClick={() => setSelectedCategory(c.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedCategory === c.id
                ? 'bg-slate-200 text-slate-950 font-extrabold shadow-sm'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Timeline Schedule Cards */}
      <div className="space-y-4">
        {filteredEventsForDate.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-500 space-y-2">
            <CalendarIcon className="w-8 h-8 mx-auto text-slate-600" />
            <p className="text-sm font-semibold text-slate-300">No events scheduled for this filter</p>
            <p className="text-xs">Try selecting another category or festival day above.</p>
          </div>
        ) : (
          filteredEventsForDate.map(event => {
            const isReg = userRegisteredEventIds.has(event.id);
            return (
              <div
                key={event.id}
                className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 transition-all shadow-md hover:shadow-xl"
              >
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-950 shrink-0 border border-slate-800">
                    <img src={event.image} alt={event.name} className="w-full h-full object-cover" />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getCategoryColor(event.category)}`}>
                        {event.category}
                      </span>
                      {isReg && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          Registered
                        </span>
                      )}
                    </div>

                    <h3
                      onClick={() => onSelectEvent(event)}
                      className="text-base font-bold text-white hover:text-amber-400 cursor-pointer transition-colors"
                    >
                      {event.name}
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        {event.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-400" />
                        {event.venue}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <button
                    onClick={() => onSelectEvent(event)}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                  >
                    Details
                  </button>
                  {!isReg && (
                    <button
                      onClick={() => onRegisterEvent(event)}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xs shadow-md shadow-orange-500/20"
                    >
                      Register
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
