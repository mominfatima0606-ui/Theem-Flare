import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, Train, Navigation, Sparkles } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const ContactView: React.FC = () => {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      showToast('Please fill in all required fields', 'error');
      return;
    }
    setSubmitted(true);
    showToast('Your message has been received by the Theem Flare Student Council!', 'success');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* Title */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-400">
          <MapPin className="w-3.5 h-3.5" />
          <span>Campus Helpdesk & Committee Desk</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white font-['Cabinet_Grotesk'] tracking-tight">
          Contact & Directions
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Get in touch with festival coordinators, explore route guidance from Boisar Railway Station, or submit an inquiry.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Campus Information & How to Reach (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Info Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <h3 className="text-xl font-bold text-white font-['Cabinet_Grotesk']">
              Theem College of Engineering
            </h3>

            <div className="space-y-4 text-xs sm:text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-semibold">Campus Address:</strong>
                  <p className="text-slate-400 mt-0.5 leading-relaxed">
                    Village Betegaon, Boisar Chilhar Road, Boisar (East), Tal. & Dist. Palghar, Maharashtra - 401501
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-semibold">Festival Helplines:</strong>
                  <p className="text-slate-400 mt-0.5">
                    +91 (02525) 284909 / 284926 (College EPABX)<br />
                    +91 98231 45678 (Convener Mobile Desk)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-semibold">Official Email:</strong>
                  <p className="text-slate-400 mt-0.5">
                    theemflare2026@theemcoe.org • info@theemcoe.org
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Transit & Commute Guide */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-amber-400">
              <Train className="w-5 h-5" />
              <h3 className="text-base font-bold text-white font-['Cabinet_Grotesk']">
                How to Reach from Mumbai / Gujarat
              </h3>
            </div>

            <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <span>
                  <strong>By Western Railway:</strong> Take any Western Railway Dahanu Road local or express train from Churchgate/Dadar/Borivali and alight at <strong>Boisar Railway Station</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <span>
                  <strong>From Boisar Station:</strong> Shared/special auto-rickshaws are readily available from Boisar East to Theem College Betegaon campus (~3.5 km, ~8-10 minutes ride).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <span>
                  <strong>By Road (NH 48):</strong> Travel along Mumbai-Ahmedabad Highway (NH 48), turn at Chilhar Phata towards Boisar (16 km straight drive to campus).
                </span>
              </li>
            </ul>
          </div>

        </div>

        {/* Right Column: Contact Inquiry Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
            <div>
              <h3 className="text-xl font-bold text-white font-['Cabinet_Grotesk']">
                Send an Enquiry
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Have questions about rules, team registrations, or travel? The student council will respond within a few hours.
              </p>
            </div>

            {submitted ? (
              <div className="py-8 text-center space-y-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h4 className="font-bold text-white text-base">Inquiry Submitted!</h4>
                <p className="text-xs text-slate-300 max-w-xs mx-auto">
                  Thank you for reaching out. A coordinator will contact you via email or WhatsApp soon.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Aniket Sawant"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="student@college.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    placeholder="e.g. Query regarding RoboWars specifications"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Message *</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Type your message here..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 active:scale-95 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Message</span>
                </button>
              </form>
            )}

          </div>
        </div>

      </div>

    </div>
  );
};
