import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Award, 
  ShieldCheck, 
  Phone, 
  Mail, 
  Share2, 
  Ticket, 
  CheckCircle2, 
  Sparkles, 
  FileText,
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';
import { EventItem } from '../types';
import { useToast } from '../context/ToastContext';

interface EventDetailsViewProps {
  event: EventItem;
  isRegistered: boolean;
  onBack: () => void;
  onRegister: (event: EventItem) => void;
  onViewTicket: (event: EventItem) => void;
}

export const EventDetailsView: React.FC<EventDetailsViewProps> = ({
  event,
  isRegistered,
  onBack,
  onRegister,
  onViewTicket
}) => {
  const { showToast } = useToast();
  const [copiedShare, setCopiedShare] = useState(false);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}#events?id=${event.id}`);
      setCopiedShare(true);
      showToast('Event link copied to clipboard!', 'success');
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const handleAddToSchedule = () => {
    // Generate .ics calendar format
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Theem College of Engineering//THEEM FLARE 2026//EN
BEGIN:VEVENT
SUMMARY:${event.name} - THEEM FLARE
DESCRIPTION:${event.shortDescription || event.description}
LOCATION:${event.venue}
DTSTART:${event.date.replace(/-/g, '')}T090000Z
DTEND:${event.date.replace(/-/g, '')}T170000Z
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${event.name.replace(/\s+/g, '_')}_TheemFlare.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Event calendar file downloaded!', 'success');
  };

  const seatsLeft = Math.max(0, event.availableSeats);
  const isFull = seatsLeft === 0 || event.status === 'closed';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top back button navigation */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Events Catalog</span>
      </button>

      {/* Main Banner Hero */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl">
        <div className="relative h-64 sm:h-96 w-full">
          <img
            src={event.image}
            alt={event.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
          
          {/* Top badges */}
          <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-900/90 text-amber-400 border border-amber-500/30 backdrop-blur-md">
              {event.category}
            </span>
            {event.featured && (
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500 text-black flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Flagship Event
              </span>
            )}
          </div>

          {/* Bottom Title Info */}
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <h1 className="text-2xl sm:text-4xl font-black text-white font-['Cabinet_Grotesk'] tracking-tight">
                {event.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300">
                Organized by <span className="font-semibold text-amber-400">{event.department || 'Theem Student Council'}</span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleShare}
                className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 backdrop-blur-md transition-colors"
                title="Share Event"
              >
                {copiedShare ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              </button>

              <button
                onClick={handleAddToSchedule}
                className="px-3.5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Calendar className="w-4 h-4 text-amber-400" />
                <span>Add to Calendar</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Details (Left 8 cols) and Registration Card (Right 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Event Body */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Key Quick Metadata Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500">Date</span>
              <p className="font-bold text-slate-200 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                {event.date}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500">Time</span>
              <p className="font-bold text-slate-200 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                {event.time}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500">Venue</span>
              <p className="font-bold text-slate-200 flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{event.venue}</span>
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500">Entry Fee</span>
              <p className="font-bold text-emerald-400">
                {event.entryFee || 'Free Campus Entry'}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-white font-['Cabinet_Grotesk'] flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Event Overview & Objective</span>
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* Rules & Guidelines */}
          {event.rules && event.rules.length > 0 && (
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white font-['Cabinet_Grotesk'] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Rules & Regulations</span>
              </h3>
              <ul className="space-y-2.5">
                {event.rules.map((rule, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-slate-300 flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-amber-500/10 text-amber-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Eligibility & Prizes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Eligibility</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {event.eligibility || 'Open to all bona fide engineering and polytechnic students with valid college ID.'}
              </p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>Prizes & Accolades</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {event.prizes || 'Cash awards for Winner & Runner-up, plus official University-level participation certificates.'}
              </p>
            </div>
          </div>

          {/* Coordinator Contacts */}
          {event.coordinators && event.coordinators.length > 0 && (
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Student Coordinators
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {event.coordinators.map((c, idx) => (
                  <div key={idx} className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1">
                    <p className="text-xs font-bold text-white">{c.name}</p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-amber-400" />
                      <span>{c.phone}</span>
                    </p>
                    {c.email && (
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <Mail className="w-3 h-3 text-amber-400" />
                        <span>{c.email}</span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Registration Box */}
        <div className="lg:col-span-4 sticky top-24 space-y-5">
          
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
            
            {/* Registered Status Banner */}
            {isRegistered ? (
              <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-sm text-white">You Are Registered!</h4>
                <p className="text-xs text-emerald-300">
                  Your seat is reserved in Cloud Firestore. Present your digital ticket QR code at the entrance.
                </p>
                <button
                  onClick={() => onViewTicket(event)}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Open Digital Ticket Pass</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <span className="text-[11px] uppercase font-bold text-amber-400 tracking-wider">
                    Registration Desk
                  </span>
                  <h3 className="text-xl font-bold text-white font-['Cabinet_Grotesk'] mt-0.5">
                    Secure Your Spot
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Free student entry. Instant QR code ticket generated in your dashboard.
                  </p>
                </div>

                {/* Seats left tracker */}
                <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Available Slots:</span>
                    <span className={`font-bold ${seatsLeft <= 5 ? 'text-rose-400' : 'text-slate-200'}`}>
                      {seatsLeft} of {event.capacity} left
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.round(((event.capacity - seatsLeft) / (event.capacity || 1)) * 100))}%`
                      }}
                    />
                  </div>
                </div>

                {/* Team Requirements Note */}
                <div className="text-xs text-slate-400 space-y-1">
                  <div className="flex justify-between">
                    <span>Format:</span>
                    <span className="font-semibold text-slate-200">
                      {event.isTeamEvent ? `Team (${event.minTeamSize}-${event.maxTeamSize} Members)` : 'Individual Participant'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <span className="font-semibold text-emerald-400 uppercase">
                      {event.status}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onRegister(event)}
                  disabled={isFull}
                  className={`w-full py-3.5 px-4 rounded-xl font-extrabold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                    isFull
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-xl shadow-orange-500/25 active:scale-95'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isFull ? 'Event Full / Closed' : 'Register Now'}</span>
                </button>
              </div>
            )}

            <div className="border-t border-slate-800/80 pt-4 text-center">
              <p className="text-[11px] text-slate-500">
                Questions? Contact coordinator or visit the Cultural Committee office at Boisar campus.
              </p>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
