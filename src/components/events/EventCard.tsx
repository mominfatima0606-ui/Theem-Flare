import React from 'react';
import { Calendar, Clock, MapPin, Users, ArrowRight, CheckCircle, Ticket, Sparkles } from 'lucide-react';
import { EventItem, EventCategory } from '../../types';

interface EventCardProps {
  event: EventItem;
  isRegistered?: boolean;
  onViewDetails: (event: EventItem) => void;
  onRegister: (event: EventItem) => void;
  onViewTicket?: (event: EventItem) => void;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  isRegistered = false,
  onViewDetails,
  onRegister,
  onViewTicket
}) => {
  const getCategoryTheme = (cat: EventCategory) => {
    switch (cat) {
      case 'technical':
        return {
          label: 'Technical',
          badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
          dot: 'bg-cyan-400'
        };
      case 'cultural':
        return {
          label: 'Cultural',
          badge: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30',
          dot: 'bg-fuchsia-400'
        };
      case 'creative':
        return {
          label: 'Creative',
          badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
          dot: 'bg-amber-400'
        };
      case 'sports':
        return {
          label: 'Sports',
          badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
          dot: 'bg-emerald-400'
        };
    }
  };

  const theme = getCategoryTheme(event.category);
  const seatsLeft = Math.max(0, event.availableSeats);
  const isFull = seatsLeft === 0 || event.status === 'closed';
  const percentageFilled = Math.min(100, Math.round(((event.capacity - seatsLeft) / (event.capacity || 1)) * 100));

  return (
    <div className="group bg-slate-900/90 border border-slate-800/90 hover:border-slate-700/80 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/5 hover:-translate-y-1">
      
      {/* Banner Image Container */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-950">
        <img
          src={event.image}
          alt={event.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
        
        {/* Category Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border backdrop-blur-md ${theme.badge}`}>
            {theme.label}
          </span>
          {event.featured && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-black flex items-center gap-1 shadow-md shadow-amber-500/30">
              <Sparkles className="w-3 h-3" /> Flagship
            </span>
          )}
        </div>

        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          {isRegistered ? (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/90 text-white flex items-center gap-1 shadow-md backdrop-blur-sm">
              <CheckCircle className="w-3.5 h-3.5" /> Registered
            </span>
          ) : isFull ? (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/90 text-white shadow-md">
              Full / Closed
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-900/80 text-emerald-400 border border-emerald-500/30 backdrop-blur-md">
              Open
            </span>
          )}
        </div>

        {/* Event Title over Image bottom */}
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-lg font-bold text-white tracking-tight leading-snug line-clamp-1 group-hover:text-amber-300 transition-colors">
            {event.name}
          </h3>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        
        {/* Description */}
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
          {event.shortDescription || event.description}
        </p>

        {/* Metadata Details */}
        <div className="space-y-2 py-1 text-xs text-slate-300 border-t border-slate-800/80 pt-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-medium text-slate-200">
              {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{event.time}</span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
        </div>

        {/* Seats and Capacity Meter */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400 flex items-center gap-1">
              <Users className="w-3 h-3 text-slate-500" />
              Seats availability:
            </span>
            <span className={`font-semibold ${seatsLeft <= 5 ? 'text-rose-400' : 'text-slate-300'}`}>
              {seatsLeft} / {event.capacity} left
            </span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                percentageFilled >= 90
                  ? 'bg-rose-500'
                  : percentageFilled >= 60
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${percentageFilled}%` }}
            />
          </div>
        </div>

        {/* Actions Bottom Bar */}
        <div className="pt-2 flex items-center gap-2">
          <button
            onClick={() => onViewDetails(event)}
            className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700/80 text-slate-200 hover:text-white transition-colors text-center border border-slate-700/50"
          >
            View Details
          </button>

          {isRegistered ? (
            <button
              onClick={() => onViewTicket ? onViewTicket(event) : onViewDetails(event)}
              className="py-2 px-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-500/20"
            >
              <Ticket className="w-3.5 h-3.5" />
              Ticket
            </button>
          ) : (
            <button
              onClick={() => onRegister(event)}
              disabled={isFull}
              className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                isFull
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-md shadow-orange-500/20 active:scale-95'
              }`}
            >
              <span>Register</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
