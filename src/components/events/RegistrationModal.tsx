import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Users, 
  Calendar, 
  MapPin, 
  ArrowRight, 
  Ticket, 
  Loader2, 
  Plus, 
  Trash2,
  Lock,
  Mail,
  User,
  Phone,
  BookOpen,
  LogIn,
  UserPlus
} from 'lucide-react';
import { EventItem, RegistrationRecord, TicketRecord } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { registerForEvent, checkUserRegistration } from '../../firebase/services';
import { Modal } from '../common/Modal';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: EventItem | null;
  onSuccess: (ticket: TicketRecord) => void;
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  event,
  onSuccess
}) => {
  const { 
    currentUser, 
    userProfile, 
    loginWithEmail, 
    signUpWithEmail, 
    loginWithGoogle, 
    quickLoginAsDemoStudent,
    updateProfileData 
  } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');

  // Auth Form Fields
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authStudentId, setAuthStudentId] = useState('');
  const [authDepartment, setAuthDepartment] = useState('Computer Engineering');
  const [authYear, setAuthYear] = useState('TE');
  const [authPhone, setAuthPhone] = useState('');

  const [checkingExisting, setCheckingExisting] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);

  // Registration Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('Computer Engineering');
  const [year, setYear] = useState('TE');
  const [additionalInfo, setAdditionalInfo] = useState('');

  // Team fields
  const [teamName, setTeamName] = useState('');
  const [teamLeader, setTeamLeader] = useState('');
  const [teamMembers, setTeamMembers] = useState<string[]>(['']);

  // Success state
  const [registeredTicket, setRegisteredTicket] = useState<TicketRecord | null>(null);

  // Departments in Theem College of Engineering
  const departments = [
    'Computer Engineering',
    'Information Technology',
    'Artificial Intelligence & Data Science',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electrical Engineering',
    'Electronics & Telecommunication',
    'Automobile Engineering'
  ];

  const years = ['FE', 'SE', 'TE', 'BE'];

  // Reset states on open/close
  useEffect(() => {
    if (!isOpen) {
      setRegisteredTicket(null);
      setAlreadyRegistered(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && userProfile) {
      setFullName(userProfile.displayName || '');
      setEmail(userProfile.email || '');
      setPhone(userProfile.phone || '');
      setStudentId(userProfile.studentId || '');
      if (userProfile.department) setDepartment(userProfile.department);
      if (userProfile.year) setYear(userProfile.year);
      setTeamLeader(userProfile.displayName || '');
    }
  }, [isOpen, userProfile]);

  useEffect(() => {
    if (isOpen && event && currentUser) {
      setCheckingExisting(true);
      checkUserRegistration(currentUser.uid, event.id)
        .then(existing => {
          setAlreadyRegistered(!!existing);
        })
        .finally(() => setCheckingExisting(false));
    }
  }, [isOpen, event, currentUser]);

  // Handle embedded Sign In
  const handleAuthSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      await loginWithEmail(authEmail.trim(), authPassword);
      showToast('Signed in successfully! Please review your registration details.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to sign in. Check email and password.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle embedded Sign Up
  const handleAuthSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    setAuthLoading(true);
    try {
      await signUpWithEmail({
        name: authName.trim(),
        email: authEmail.trim(),
        pass: authPassword,
        studentId: authStudentId.trim(),
        department: authDepartment,
        year: authYear,
        phone: authPhone.trim()
      });
      showToast('Account created and saved to Firebase! Continue your event registration below.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Sign up failed. Please check your credentials.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAddMember = () => {
    if (event?.maxTeamSize && teamMembers.length >= (event.maxTeamSize - 1)) {
      showToast(`Maximum team size is ${event.maxTeamSize}`, 'warning');
      return;
    }
    setTeamMembers([...teamMembers, '']);
  };

  const handleMemberChange = (index: number, val: string) => {
    const updated = [...teamMembers];
    updated[index] = val;
    setTeamMembers(updated);
  };

  const handleRemoveMember = (index: number) => {
    setTeamMembers(teamMembers.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      showToast('Please sign in or create an account first', 'warning');
      return;
    }

    if (!event) return;

    // Validation
    if (!fullName.trim() || !email.trim() || !phone.trim() || !studentId.trim()) {
      showToast('Please fill in all participant details', 'error');
      return;
    }

    if (event.isTeamEvent) {
      if (!teamName.trim()) {
        showToast('Team name is required for team competitions', 'error');
        return;
      }
      const validMembers = teamMembers.filter(m => m.trim().length > 0);
      const minRequired = (event.minTeamSize || 2) - 1;
      if (validMembers.length < minRequired) {
        showToast(`Please enter at least ${minRequired} team member(s)`, 'error');
        return;
      }
    }

    setLoading(true);
    try {
      const validMembers = teamMembers.filter(m => m.trim().length > 0);

      // 1. Store Registration & Issue Ticket in Cloud Firestore
      const res = await registerForEvent({
        userId: currentUser.uid,
        event,
        participantName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        studentId: studentId.trim(),
        department,
        year,
        isTeamEvent: event.isTeamEvent,
        teamName: teamName.trim(),
        teamLeader: teamLeader.trim() || fullName.trim(),
        teamMembers: validMembers,
        additionalInfo: additionalInfo.trim()
      });

      // 2. Also update User profile in Cloud Firestore so their profile stays synced
      try {
        await updateProfileData({
          displayName: fullName.trim(),
          phone: phone.trim(),
          studentId: studentId.trim(),
          department,
          year
        });
      } catch (err) {
        console.warn('Could not update user profile metadata:', err);
      }

      // Confetti celebration
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      setRegisteredTicket(res.ticket);
      showToast(`Registration confirmed for ${event.name}!`, 'success');
      onSuccess(res.ticket);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Registration failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!event) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      title={
        <div className="flex items-center gap-2 text-white">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <span>
            {registeredTicket 
              ? 'Registration Confirmed!' 
              : !currentUser 
              ? `Sign In to Register: ${event.name}` 
              : `Register: ${event.name}`}
          </span>
        </div>
      }
    >
      {registeredTicket ? (
        // SUCCESS STATE VIEW
        <div className="py-6 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/10 animate-bounce">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-white font-['Cabinet_Grotesk']">
              You're In! See you at THEEM FLARE
            </h2>
            <p className="text-sm text-slate-300 mt-1.5 max-w-md mx-auto">
              Your registration has been securely stored on Cloud Firestore. A digital QR pass has been generated.
            </p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 text-left max-w-md mx-auto space-y-3">
            <div className="flex justify-between items-center text-xs border-b border-slate-800/80 pb-2">
              <span className="text-slate-400">Registration ID:</span>
              <span className="font-mono font-bold text-amber-400">{registeredTicket.registrationId}</span>
            </div>
            <div className="flex justify-between items-center text-xs border-b border-slate-800/80 pb-2">
              <span className="text-slate-400">Ticket Pass ID:</span>
              <span className="font-mono font-bold text-white">{registeredTicket.id}</span>
            </div>
            <div className="flex justify-between items-center text-xs border-b border-slate-800/80 pb-2">
              <span className="text-slate-400">Participant:</span>
              <span className="font-semibold text-slate-200">{registeredTicket.participantName} ({registeredTicket.studentId})</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Venue & Date:</span>
              <span className="font-medium text-slate-300">{event.venue} • {event.date}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                onClose();
                onSuccess(registeredTicket);
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 hover:opacity-95"
            >
              <Ticket className="w-4 h-4" />
              <span>View & Download Ticket</span>
            </button>
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      ) : !currentUser ? (
        // ================= AUTHENTICATION REQUIRED STEP =================
        <div className="space-y-6">
          
          {/* Banner */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
            <img src={event.image} alt={event.name} className="w-14 h-14 rounded-xl object-cover border border-slate-800" />
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">Step 1 of 2</span>
              <h4 className="font-bold text-sm text-white">Sign In to Register for {event.name}</h4>
              <p className="text-xs text-slate-400">
                Please sign in or create a student account. Your registrations and QR tickets will be linked to your account.
              </p>
            </div>
          </div>

          {/* Tabs: Sign In vs Sign Up */}
          <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => setAuthTab('signin')}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                authTab === 'signin'
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('signup')}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                authTab === 'signup'
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account (Sign Up)</span>
            </button>
          </div>

          {authTab === 'signin' ? (
            // SIGN IN FORM
            <form onSubmit={handleAuthSignIn} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={e => setAuthEmail(e.target.value)}
                    placeholder="student@theemcoe.org"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={e => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 disabled:opacity-50"
              >
                {authLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                <span>Sign In & Continue Registration</span>
              </button>

              <div className="relative py-2 text-center text-xs text-slate-500">
                <span className="bg-slate-900 px-2 relative z-10">or quick testing</span>
                <div className="absolute inset-0 top-1/2 border-t border-slate-800" />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={quickLoginAsDemoStudent}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-amber-300 font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>1-Click Student Login</span>
                </button>
                <button
                  type="button"
                  onClick={loginWithGoogle}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Google Sign-In</span>
                </button>
              </div>
            </form>
          ) : (
            // SIGN UP FORM
            <form onSubmit={handleAuthSignUp} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={e => setAuthName(e.target.value)}
                    placeholder="e.g. Sahil Khan"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Student ID / Roll No *</label>
                  <input
                    type="text"
                    required
                    value={authStudentId}
                    onChange={e => setAuthStudentId(e.target.value)}
                    placeholder="e.g. TF-2024-CS-042"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={e => setAuthEmail(e.target.value)}
                    placeholder="sahil@theemcoe.org"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Create Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={e => setAuthPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={authPhone}
                    onChange={e => setAuthPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Department *</label>
                  <select
                    value={authDepartment}
                    onChange={e => setAuthDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    {departments.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 disabled:opacity-50"
              >
                {authLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                <span>Create Student Account & Continue</span>
              </button>
            </form>
          )}

        </div>
      ) : alreadyRegistered ? (
        // ALREADY REGISTERED NOTICE
        <div className="py-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white">Already Registered!</h3>
          <p className="text-sm text-slate-300 max-w-sm mx-auto">
            You have already registered for <span className="text-amber-400 font-semibold">{event.name}</span>. Duplicate registrations are disallowed.
          </p>
          <div className="pt-3">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      ) : (
        // ================= REGISTRATION FORM (AUTHENTICATED) =================
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Event Quick Summary banner */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 flex items-center gap-3">
            <img src={event.image} alt={event.name} className="w-14 h-14 rounded-lg object-cover" />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-sm text-white truncate">{event.name}</h4>
              <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-amber-400" /> {event.date}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-amber-400" /> {event.venue}</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Available</span>
              <span className="text-sm font-bold text-amber-400">{event.availableSeats} seats</span>
            </div>
          </div>

          {checkingExisting && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
              <span>Verifying your registration eligibility...</span>
            </div>
          )}

          {/* Section 1: Participant details */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-bold uppercase tracking-wider text-amber-400">1. Student Details</h5>
              <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                <span>Account Verified ({currentUser.email})</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Student Roll / ID *</label>
                <input
                  type="text"
                  required
                  value={studentId}
                  onChange={e => setStudentId(e.target.value)}
                  placeholder="TF-2024-CS-042"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Department *</label>
                <select
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {departments.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Academic Year *</label>
                <select
                  value={year}
                  onChange={e => setYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {years.map(y => (
                    <option key={y} value={y}>{y} (Year)</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Team Details (if team event) */}
          {event.isTeamEvent && (
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  2. Team Information (Size: {event.minTeamSize || 2} - {event.maxTeamSize || 4})
                </h5>
                <span className="text-[10px] text-slate-400">Leader: {fullName || 'You'}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Team Name *</label>
                  <input
                    type="text"
                    required
                    value={teamName}
                    onChange={e => setTeamName(e.target.value)}
                    placeholder="e.g. Byte Busters"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Team Leader Name</label>
                  <input
                    type="text"
                    value={teamLeader || fullName}
                    onChange={e => setTeamLeader(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none"
                  />
                </div>
              </div>

              {/* Members List */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-semibold text-slate-300">
                  Additional Team Member Names
                </label>
                {teamMembers.map((member, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={member}
                      onChange={e => handleMemberChange(idx, e.target.value)}
                      placeholder={`Member ${idx + 2} Name (Student ID)`}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                    {teamMembers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(idx)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}

                {(!event.maxTeamSize || teamMembers.length < (event.maxTeamSize - 1)) && (
                  <button
                    type="button"
                    onClick={handleAddMember}
                    className="mt-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Another Member</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Additional Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Special Requirements / Notes (Optional)</label>
            <input
              type="text"
              value={additionalInfo}
              onChange={e => setAdditionalInfo(e.target.value)}
              placeholder="e.g. Bringing own laptop / equipment"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-orange-500/20 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Ticket className="w-4 h-4" />}
              <span>Confirm Registration & Get Pass</span>
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
