import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Flame, Calendar, Clock, MapPin, Download, Printer, CheckCircle2, AlertOctagon, XCircle, ShieldCheck } from 'lucide-react';
import { TicketRecord } from '../../types';
import { Modal } from '../common/Modal';
import { useToast } from '../../context/ToastContext';

interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: TicketRecord | null;
}

export const TicketModal: React.FC<TicketModalProps> = ({ isOpen, onClose, ticket }) => {
  const ticketRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  if (!ticket) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadImage = () => {
    // Standard quick print or alert
    window.print();
    showToast('Print dialog triggered. You can select "Save as PDF" to download.', 'info');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="xl">
      <div className="space-y-6">
        
        {/* Printable Pass Container */}
        <div 
          ref={ticketRef} 
          className="bg-slate-950 border-2 border-amber-500/40 rounded-3xl overflow-hidden shadow-2xl relative"
        >
          {/* Festival Brand Header */}
          <div className="bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 p-6 text-white relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-black/20 backdrop-blur-md flex items-center justify-center border border-white/20">
                  <Flame className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="font-extrabold text-2xl tracking-tight font-['Cabinet_Grotesk'] leading-none">
                    THEEM FLARE 2026
                  </h1>
                  <p className="text-xs text-white/80 font-medium tracking-wide mt-1">
                    Theem College of Engineering • Boisar
                  </p>
                </div>
              </div>

              {/* Status Pill */}
              <div className="bg-black/30 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                {ticket.status === 'VALID' ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>VALID ENTRY PASS</span>
                  </>
                ) : ticket.status === 'USED' ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                    <span>USED / CHECKED IN</span>
                  </>
                ) : (
                  <>
                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                    <span>CANCELLED</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Ticket Body */}
          <div className="p-6 space-y-6">
            {/* Event Name */}
            <div>
              <span className="text-[11px] uppercase font-bold text-amber-400 tracking-wider">
                Confirmed Registration For
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5 font-['Cabinet_Grotesk']">
                {ticket.eventName}
              </h2>
            </div>

            {/* Grid details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Participant Name</span>
                <p className="font-bold text-sm text-slate-100">{ticket.participantName}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Student ID / Roll No</span>
                <p className="font-mono font-bold text-sm text-amber-400">{ticket.studentId}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Department & Year</span>
                <p className="font-medium text-slate-200">{ticket.department} ({ticket.year})</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Registration ID</span>
                <p className="font-mono font-medium text-slate-300">{ticket.registrationId}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Festival Date & Time</span>
                <p className="font-medium text-slate-200 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" /> {ticket.eventDate} • {ticket.eventTime}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Designated Venue</span>
                <p className="font-medium text-slate-200 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" /> {ticket.venue}
                </p>
              </div>
            </div>

            {/* Center QR Code Container */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
              <div className="bg-white p-4 rounded-2xl shadow-xl border-4 border-slate-800">
                <QRCodeSVG
                  value={ticket.qrCodeValue || ticket.id}
                  size={160}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <div className="mt-4 space-y-1">
                <span className="font-mono text-sm font-bold text-amber-400 tracking-wider">
                  TICKET ID: {ticket.id}
                </span>
                <p className="text-[11px] text-slate-400 max-w-xs">
                  Scan this QR at the venue entrance. The gate official will verify your ticket using the official THEEM FLARE scanner.
                </p>
              </div>

              {ticket.checkedIn && (
                <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Checked In on {ticket.checkedInAt ? new Date(ticket.checkedInAt).toLocaleString() : ''}</span>
                </div>
              )}
            </div>
          </div>

          {/* Footer note */}
          <div className="px-6 py-3 bg-slate-900 border-t border-slate-800 text-center text-[11px] text-slate-400">
            Official pass issued by Theem College of Engineering Student Council & Cultural Committee.
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-orange-500/20"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save as PDF</span>
          </button>
        </div>

      </div>
    </Modal>
  );
};
