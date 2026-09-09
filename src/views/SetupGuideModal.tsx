import React from 'react';
import { Sparkles, CheckCircle2, Shield, Database, Lock, Key, Copy, Check } from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { useToast } from '../context/ToastContext';

interface SetupGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SetupGuideModal: React.FC<SetupGuideModalProps> = ({ isOpen, onClose }) => {
  const { showToast } = useToast();
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);

  const steps = [
    {
      step: 1,
      title: "Create Firebase Project",
      desc: "Go to console.firebase.google.com and create a new project named 'Theem-Flare-2026' or use an existing GCP project."
    },
    {
      step: 2,
      title: "Enable Firebase Authentication",
      desc: "In Firebase Console, navigate to Build > Authentication, click 'Get Started'."
    },
    {
      step: 3,
      title: "Enable Email / Password Sign-In",
      desc: "Under Sign-in method tab, enable Email/Password provider to allow student logins and signups."
    },
    {
      step: 4,
      title: "Enable Google Authentication (Optional)",
      desc: "Enable Google provider under Sign-in method if you want single-click Google Sign-In on campus domains."
    },
    {
      step: 5,
      title: "Create Cloud Firestore Database",
      desc: "Navigate to Build > Firestore Database, create a database in production or test mode in your closest region (e.g. asia-south1 Mumbai)."
    },
    {
      step: 6,
      title: "Configure Firebase Storage",
      desc: "Navigate to Build > Storage and click Get Started for user profile photos and event assets."
    },
    {
      step: 7,
      title: "Add Firebase Environment Variables",
      desc: "Add your Web App credentials to .env or .env.local as documented in .env.example (VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, etc.)."
    },
    {
      step: 8,
      title: "Deploy Firestore Security Rules",
      desc: "Copy the provided firestore.rules into your Firebase console or run 'firebase deploy --only firestore:rules'."
    },
    {
      step: 9,
      title: "Create First Admin Account",
      desc: "Sign up with email 'admin@theemflare.com' or 'admin@theemcoe.org'. The system automatically grants Admin Panel & Gate Scanner privileges!"
    },
    {
      step: 10,
      title: "Run The Application",
      desc: "Execute 'npm run dev'. THEEM FLARE will automatically seed the 21+ initial events and connect real-time Firestore synchronization!"
    }
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="2xl" title={
      <div className="flex items-center gap-2 text-white">
        <Sparkles className="w-5 h-5 text-amber-400" />
        <span>THEEM FLARE — Firebase Production Setup Guide</span>
      </div>
    }>
      <div className="space-y-6">
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs leading-relaxed">
          <strong>Backend Status: Active!</strong> This workspace is currently provisioned and connected to Google Cloud Firebase Firestore database. The 10-step instructions below guide standalone deployment or production exports.
        </div>

        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          {steps.map(s => (
            <div key={s.step} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                {s.step}
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-white">{s.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
          >
            Got it, Close
          </button>
        </div>
      </div>
    </Modal>
  );
};
