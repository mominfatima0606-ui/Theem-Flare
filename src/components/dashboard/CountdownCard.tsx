import React, { useState, useEffect } from 'react';
import { Clock, Calendar, MapPin, Sparkles } from 'lucide-react';
import { EventItem } from '../../types';

interface CountdownCardProps {
  targetEvent?: EventItem | null;
  customTargetDate?: string;
  customTitle?: string;
  onAction?: () => void;
  actionLabel?: string;
}

export const CountdownCard: React.FC<CountdownCardProps> = ({
  targetEvent,
  customTargetDate,
  customTitle,
  onAction,
  actionLabel = 'Explore & Register'
}) => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const targetDateStr = targetEvent?.date || customTargetDate || '2026-09-22T09:00:00';

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(targetDateStr) - +new Date();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDateStr]);

  return (
    <div className="relative bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-rose-600/15 border border-amber-500/30 rounded-3xl p-6 sm:p-8 overflow-hidden shadow-2xl backdrop-blur-md">
      {/* Decorative Glow Elements */}
      <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -left-10 -top-10 w-48 h-48 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
        
        {/* Left Information */}
        <div className="space-y-2 text-center lg:text-left max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>Next Major Festival Milestone</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight font-['Cabinet_Grotesk']">
            {customTitle || targetEvent?.name || 'THEEM FLARE 2026 Grand Opening Ceremony'}
          </h3>

          {targetEvent && (
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-slate-300 pt-1">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-400" />
                {targetEvent.date} ({targetEvent.time})
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-400" />
                {targetEvent.venue}
              </span>
            </div>
          )}
        </div>

        {/* Center/Right: Digital Countdown Blocks */}
        <div className="flex items-center gap-2 sm:gap-3">
          {[
            { label: 'Days', value: timeLeft.days },
            { label: 'Hours', value: timeLeft.hours },
            { label: 'Mins', value: timeLeft.minutes },
            { label: 'Secs', value: timeLeft.seconds }
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center bg-slate-950/80 border border-slate-800/90 rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 min-w-[64px] sm:min-w-[76px] shadow-lg"
            >
              <span className="font-mono text-xl sm:text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-amber-200">
                {String(item.value).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Action Button */}
        {onAction && (
          <div className="shrink-0">
            <button
              onClick={onAction}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white text-xs sm:text-sm font-bold uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all active:scale-95"
            >
              {actionLabel}
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
