import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, Clock, MapPin, Download, Eye, CheckCircle2, AlertOctagon, XCircle, Flame } from 'lucide-react';
import { TicketRecord, TicketStatus } from '../../types';

interface TicketCardProps {
  ticket: TicketRecord;
  onView: (ticket: TicketRecord) => void;
  onDownload: (ticket: TicketRecord) => void;
}

export const TicketCard: React.FC<TicketCardProps> = ({ ticket, onView, onDownload }) => {
  const getStatusBadge = (status: TicketStatus) => {
    switch (status) {
      case 'VALID':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" /> VALID PASS
          </span>
        );
      case 'USED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-slate-400 border border-slate-700">
            <AlertOctagon className="w-3.5 h-3.5 text-slate-500" /> USED / CHECKED IN
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <XCircle className="w-3.5 h-3.5" /> CANCELLED
          </span>
        );
    }
  };

  return (
    <div className="group relative bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 hover:border-amber-500/40 rounded-2xl overflow-hidden shadow-xl transition-all duration-300 flex flex-col sm:flex-row">
      
      {/* Decorative Ticket Perforation / Side Header */}
      <div className="sm:w-3 bg-gradient-to-b from-amber-500 to-orange-600 hidden sm:block shrink-0" />

      {/* Main Ticket Info */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          {/* Header row */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider uppercase text-amber-400">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>THEEM FLARE 2026 PASS</span>
            </div>
            {getStatusBadge(ticket.status)}
          </div>

          <h3 className="text-lg font-bold text-white tracking-tight group-hover:text-amber-300 transition-colors">
            {ticket.eventName}
          </h3>

          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Ref: {ticket.registrationId} • Ticket: {ticket.id}
          </p>
        </div>

        {/* Participant & Venue */}
        <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-800/80">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Attendee</span>
            <span className="font-semibold text-slate-200 block truncate">{ticket.participantName}</span>
            <span className="text-slate-400 text-[11px] block">{ticket.studentId} • {ticket.department?.split(' ')[0]}</span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Schedule & Gate</span>
            <div className="flex items-center gap-1 text-slate-300 text-[11px] mt-0.5">
              <Calendar className="w-3 h-3 text-amber-400 shrink-0" />
              <span>{ticket.eventDate}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-400 text-[10px] mt-0.5 truncate">
              <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="truncate">{ticket.venue}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={() => onView(ticket)}
            className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700/80 text-white flex items-center justify-center gap-1.5 transition-colors border border-slate-700/60"
          >
            <Eye className="w-3.5 h-3.5 text-amber-400" />
            <span>View Pass</span>
          </button>
          <button
            onClick={() => onDownload(ticket)}
            className="py-2 px-3 rounded-xl text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 hover:text-amber-200 border border-amber-500/30 flex items-center justify-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* QR Code Section (Right side or bottom on mobile) */}
      <div className="sm:w-44 bg-slate-950/90 p-5 flex flex-col items-center justify-center border-t sm:border-t-0 sm:border-l border-slate-800/80 relative">
        {/* Ticket notch cutouts (visual effect) */}
        <div className="hidden sm:block absolute -top-3 -left-3 w-6 h-6 bg-slate-950 rounded-full border border-slate-800" />
        <div className="hidden sm:block absolute -bottom-3 -left-3 w-6 h-6 bg-slate-950 rounded-full border border-slate-800" />

        <div className="bg-white p-2.5 rounded-xl shadow-md">
          <QRCodeSVG
            value={ticket.qrCodeValue || ticket.id}
            size={100}
            level="M"
            includeMargin={false}
          />
        </div>

        <span className="font-mono text-[10px] text-slate-400 mt-2 font-medium tracking-wider">
          {ticket.id.slice(-8)}
        </span>
        <span className="text-[9px] text-slate-400 mt-0.5 uppercase tracking-wider">
          Gate Scanner QR
        </span>
      </div>

    </div>
  );
};
