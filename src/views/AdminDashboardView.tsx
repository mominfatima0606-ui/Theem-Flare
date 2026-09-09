import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Calendar, 
  Ticket, 
  CheckCircle2, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Download, 
  Filter, 
  BarChart3, 
  QrCode, 
  Layers, 
  Clock, 
  MapPin, 
  XCircle, 
  AlertCircle,
  Sparkles,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { 
  EventItem, 
  RegistrationRecord, 
  TicketRecord, 
  EventCategory, 
  EventStatus,
  AdminStats 
} from '../types';
import { 
  fetchAdminStats, 
  fetchAllRegistrations, 
  createEventInFirestore, 
  updateEventInFirestore, 
  deleteEventFromFirestore,
  cancelRegistrationInFirestore,
  exportRegistrationsToCSV
} from '../firebase/services';
import { QRScannerView } from '../components/scanner/QRScannerView';
import { Modal } from '../components/common/Modal';

interface AdminDashboardViewProps {
  events: EventItem[];
  onRefreshEvents: () => void;
  onNavigate: (view: string) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  events,
  onRefreshEvents,
  onNavigate
}) => {
  const { currentUser, isAdmin, openAuthModal, quickLoginAsAdmin } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'analytics' | 'events' | 'registrations' | 'scanner'>('analytics');
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalEvents: events.length,
    totalRegistrations: 0,
    totalTickets: 0,
    totalCheckIns: 0
  });

  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [loadingRegs, setLoadingRegs] = useState(false);

  // Event modal state (Create / Edit)
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [savingEvent, setSavingEvent] = useState(false);

  // Event Form State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<EventCategory>('technical');
  const [formDate, setFormDate] = useState('2026-09-22');
  const [formTime, setFormTime] = useState('10:00 AM - 01:00 PM');
  const [formVenue, setFormVenue] = useState('Seminar Hall, Ground Floor');
  const [formDesc, setFormDesc] = useState('');
  const [formCapacity, setFormCapacity] = useState(50);
  const [formStatus, setFormStatus] = useState<EventStatus>('open');
  const [formRules, setFormRules] = useState('Valid college ID is mandatory.\nReport 15 minutes before the round starts.');
  const [formDepartment, setFormDepartment] = useState('Computer Engineering');
  const [formImage, setFormImage] = useState('https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1000&auto=format&fit=crop&q=80');
  const [formIsTeam, setFormIsTeam] = useState(false);
  const [formMinTeam, setFormMinTeam] = useState(2);
  const [formMaxTeam, setFormMaxTeam] = useState(4);
  const [formCoordName, setFormCoordName] = useState('Prof. A. R. Patil / Student Lead');
  const [formCoordPhone, setFormCoordPhone] = useState('+91 9876543210');

  // Registrations Filter State
  const [regSearch, setRegSearch] = useState('');
  const [regEventFilter, setRegEventFilter] = useState('all');
  const [regDeptFilter, setRegDeptFilter] = useState('all');
  const [regYearFilter, setRegYearFilter] = useState('all');
  const [regStatusFilter, setRegStatusFilter] = useState('all');

  // Load Admin Data
  const loadAdminData = async () => {
    try {
      const s = await fetchAdminStats();
      setStats(s);
      setLoadingRegs(true);
      const regs = await fetchAllRegistrations();
      setRegistrations(regs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRegs(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, events.length]);

  const handleOpenCreateModal = () => {
    setEditingEvent(null);
    setFormName('');
    setFormCategory('technical');
    setFormDate('2026-09-22');
    setFormTime('10:00 AM - 01:00 PM');
    setFormVenue('Main Seminar Hall, Theem Campus');
    setFormDesc('');
    setFormCapacity(60);
    setFormStatus('open');
    setFormRules('College ID card required.\nArrive 15 minutes prior to start.');
    setFormDepartment('Computer Engineering');
    setFormImage('https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1000&auto=format&fit=crop&q=80');
    setFormIsTeam(false);
    setIsEventModalOpen(true);
  };

  const handleOpenEditModal = (event: EventItem) => {
    setEditingEvent(event);
    setFormName(event.name);
    setFormCategory(event.category);
    setFormDate(event.date);
    setFormTime(event.time);
    setFormVenue(event.venue);
    setFormDesc(event.description);
    setFormCapacity(event.capacity);
    setFormStatus(event.status);
    setFormRules(event.rules?.join('\n') || '');
    setFormDepartment(event.department || 'Technical Committee');
    setFormImage(event.image);
    setFormIsTeam(!!event.isTeamEvent);
    setFormMinTeam(event.minTeamSize || 2);
    setFormMaxTeam(event.maxTeamSize || 4);
    setFormCoordName(event.coordinators?.[0]?.name || '');
    setFormCoordPhone(event.coordinators?.[0]?.phone || '');
    setIsEventModalOpen(true);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEvent(true);
    try {
      const rulesArray = formRules
        .split('\n')
        .map(r => r.trim())
        .filter(r => r.length > 0);

      const eventData = {
        name: formName.trim(),
        category: formCategory,
        date: formDate,
        time: formTime,
        venue: formVenue,
        description: formDesc.trim(),
        shortDescription: formDesc.trim().slice(0, 140) + '...',
        capacity: Number(formCapacity),
        availableSeats: Number(formCapacity),
        registeredCount: editingEvent?.registeredCount || 0,
        registrationFee: 0,
        eligibility: 'All Theem College & University Students',
        organizer: 'Theem Flare Committee',
        status: formStatus,
        rules: rulesArray,
        department: formDepartment,
        image: formImage,
        isTeamEvent: formIsTeam,
        minTeamSize: formIsTeam ? Number(formMinTeam) : undefined,
        maxTeamSize: formIsTeam ? Number(formMaxTeam) : undefined,
        coordinators: [
          { name: formCoordName, phone: formCoordPhone }
        ]
      };

      if (editingEvent) {
        await updateEventInFirestore(editingEvent.id, eventData);
        showToast('Event updated successfully in Cloud Firestore!', 'success');
      } else {
        await createEventInFirestore(eventData);
        showToast('New event created in Cloud Firestore!', 'success');
      }

      setIsEventModalOpen(false);
      onRefreshEvents();
      loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Failed to save event', 'error');
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteEvent = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}" from Firestore?`)) {
      try {
        await deleteEventFromFirestore(id);
        showToast(`Event "${name}" deleted.`, 'info');
        onRefreshEvents();
        loadAdminData();
      } catch (err: any) {
        showToast(err.message || 'Failed to delete event', 'error');
      }
    }
  };

  const handleCancelRegistration = async (regId: string, participant: string) => {
    if (confirm(`Cancel registration for ${participant}? This will revoke their QR pass.`)) {
      try {
        await cancelRegistrationInFirestore(regId);
        showToast(`Registration for ${participant} marked CANCELLED.`, 'info');
        loadAdminData();
      } catch (err: any) {
        showToast(err.message || 'Failed to cancel', 'error');
      }
    }
  };

  const handleExportCSV = () => {
    exportRegistrationsToCSV(filteredRegistrations);
    showToast('Exported registrations to CSV format!', 'success');
  };

  // Filtered Registrations Table
  const filteredRegistrations = useMemo(() => {
    return registrations.filter(r => {
      if (regEventFilter !== 'all' && r.eventId !== regEventFilter) return false;
      if (regDeptFilter !== 'all' && r.department !== regDeptFilter) return false;
      if (regYearFilter !== 'all' && r.year !== regYearFilter) return false;
      if (regStatusFilter !== 'all' && r.status !== regStatusFilter) return false;
      if (regSearch.trim()) {
        const q = regSearch.toLowerCase();
        const matchName = r.participantName?.toLowerCase().includes(q);
        const matchStudent = r.studentId?.toLowerCase().includes(q);
        const matchEmail = r.email?.toLowerCase().includes(q);
        const matchEvent = r.eventName?.toLowerCase().includes(q);
        if (!matchName && !matchStudent && !matchEmail && !matchEvent) return false;
      }
      return true;
    });
  }, [registrations, regEventFilter, regDeptFilter, regYearFilter, regStatusFilter, regSearch]);

  // Non-admin guard with easy 1-click admin login
  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center mx-auto">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white font-['Cabinet_Grotesk']">
            Admin Portal Protected
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            This management control center and gate pass scanner is restricted to Theem College festival conveners.
          </p>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl max-w-sm mx-auto space-y-3">
          <p className="text-xs text-slate-300">
            Click below to instantly login as the authorized <strong>Festival Convener / Admin</strong>:
          </p>
          <button
            onClick={quickLoginAsAdmin}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-600/20"
          >
            Instant Admin Sign-In (1-Click)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/25 text-xs font-bold text-rose-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Theem Flare Event Management Console</span>
          </div>
          <h1 className="text-3xl font-black text-white font-['Cabinet_Grotesk'] tracking-tight mt-1">
            Admin & Gate Control
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadAdminData}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors"
            title="Refresh Firestore Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-orange-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Event</span>
          </button>
        </div>
      </div>

      {/* Admin KPI Stat Blocks */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Users</span>
          <p className="text-2xl font-black text-white font-mono mt-0.5">{stats.totalUsers}</p>
          <span className="text-[10px] text-slate-500">Students registered</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Events</span>
          <p className="text-2xl font-black text-amber-400 font-mono mt-0.5">{events.length}</p>
          <span className="text-[10px] text-slate-500">Active festival catalog</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Registrations</span>
          <p className="text-2xl font-black text-cyan-400 font-mono mt-0.5">{stats.totalRegistrations}</p>
          <span className="text-[10px] text-slate-500">Entries booked</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Tickets Issued</span>
          <p className="text-2xl font-black text-fuchsia-400 font-mono mt-0.5">{stats.totalTickets}</p>
          <span className="text-[10px] text-slate-500">Unique QR passes</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Check-Ins</span>
          <p className="text-2xl font-black text-emerald-400 font-mono mt-0.5">{stats.totalCheckIns}</p>
          <span className="text-[10px] text-slate-500">Gate admissions</span>
        </div>
      </div>

      {/* Admin Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'analytics', label: 'Festival Analytics', icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'events', label: `Event Management (${events.length})`, icon: <Calendar className="w-4 h-4" /> },
          { id: 'registrations', label: `Registrations (${registrations.length})`, icon: <Users className="w-4 h-4" /> },
          { id: 'scanner', label: 'Live QR Scanner Gate', icon: <QrCode className="w-4 h-4 text-emerald-400" /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-300'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Category Breakdown */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Events by Category
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Technical', cat: 'technical', color: 'bg-cyan-500' },
                  { label: 'Cultural', cat: 'cultural', color: 'bg-fuchsia-500' },
                  { label: 'Creative Arts', cat: 'creative', color: 'bg-amber-500' },
                  { label: 'Sports', cat: 'sports', color: 'bg-emerald-500' }
                ].map(item => {
                  const count = events.filter(e => e.category === item.cat).length;
                  const pct = Math.round((count / (events.length || 1)) * 100);
                  return (
                    <div key={item.cat} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-300 font-semibold">{item.label}</span>
                        <span className="text-slate-400 font-mono">{count} events ({pct}%)</span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                        <div className={`${item.color} h-full rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Check-In Conversion */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Gate Pass Check-In Conversion
              </h3>
              <div className="flex flex-col items-center justify-center p-6 space-y-3 text-center">
                <div className="w-28 h-28 rounded-full border-4 border-emerald-500 flex flex-col items-center justify-center bg-emerald-500/10">
                  <span className="text-2xl font-black text-emerald-400 font-mono">
                    {stats.totalTickets > 0 ? Math.round((stats.totalCheckIns / stats.totalTickets) * 100) : 0}%
                  </span>
                  <span className="text-[9px] uppercase font-bold text-slate-400">Turnout</span>
                </div>
                <p className="text-xs text-slate-400 max-w-xs">
                  {stats.totalCheckIns} of {stats.totalTickets} registered participants scanned and verified at Theem College venues.
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: EVENT MANAGEMENT */}
      {activeTab === 'events' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Total {events.length} events in Firestore</span>
            <button
              onClick={handleOpenCreateModal}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Event</span>
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">Event Name</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Date & Time</th>
                    <th className="p-3.5">Venue</th>
                    <th className="p-3.5">Capacity</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {events.map(event => (
                    <tr key={event.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 font-bold text-white max-w-xs truncate">
                        <div className="flex items-center gap-2">
                          <img src={event.image} alt={event.name} className="w-8 h-8 rounded-lg object-cover" />
                          <span className="truncate">{event.name}</span>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="capitalize px-2 py-0.5 rounded-full bg-slate-800 text-[11px]">
                          {event.category}
                        </span>
                      </td>
                      <td className="p-3.5">{event.date} • {event.time}</td>
                      <td className="p-3.5 max-w-[150px] truncate">{event.venue}</td>
                      <td className="p-3.5 font-mono">{event.availableSeats} / {event.capacity} left</td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          event.status === 'open'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : event.status === 'closed'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}>
                          {event.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEditModal(event)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 transition-colors"
                            title="Edit Event"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(event.id, event.name)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-400 transition-colors"
                            title="Delete Event"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REGISTRATIONS MANAGEMENT */}
      {activeTab === 'registrations' && (
        <div className="space-y-4">
          
          {/* Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={regSearch}
                  onChange={e => setRegSearch(e.target.value)}
                  placeholder="Search participant name, roll number, email..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                onClick={handleExportCSV}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>Export CSV ({filteredRegistrations.length})</span>
              </button>
            </div>

            {/* Filter Dropdowns */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <select
                value={regEventFilter}
                onChange={e => setRegEventFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none"
              >
                <option value="all">All Events</option>
                {events.map(ev => (
                  <option key={ev.id} value={ev.id}>{ev.name}</option>
                ))}
              </select>

              <select
                value={regDeptFilter}
                onChange={e => setRegDeptFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none"
              >
                <option value="all">All Departments</option>
                <option value="Computer Engineering">Computer Eng</option>
                <option value="Information Technology">IT</option>
                <option value="Artificial Intelligence & Data Science">AI & DS</option>
                <option value="Mechanical Engineering">Mechanical</option>
                <option value="Civil Engineering">Civil</option>
                <option value="Electrical Engineering">Electrical</option>
                <option value="Electronics & Telecommunication">EXTC</option>
              </select>

              <select
                value={regYearFilter}
                onChange={e => setRegYearFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none"
              >
                <option value="all">All Years</option>
                <option value="FE">First Year (FE)</option>
                <option value="SE">Second Year (SE)</option>
                <option value="TE">Third Year (TE)</option>
                <option value="BE">Final Year (BE)</option>
              </select>

              <select
                value={regStatusFilter}
                onChange={e => setRegStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="confirmed">Confirmed</option>
                <option value="attended">Attended / Checked-In</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Registrations Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">Registration ID</th>
                    <th className="p-3.5">Participant</th>
                    <th className="p-3.5">Event Name</th>
                    <th className="p-3.5">Department & Year</th>
                    <th className="p-3.5">Team Info</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {loadingRegs ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        <Loader2 className="w-5 h-5 animate-spin mx-auto text-amber-400" />
                        <span className="mt-1 block">Loading registrations from Cloud Firestore...</span>
                      </td>
                    </tr>
                  ) : filteredRegistrations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500">
                        No registrations found matching filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRegistrations.map(r => (
                      <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3.5 font-mono text-amber-400">{r.id}</td>
                        <td className="p-3.5">
                          <p className="font-bold text-white">{r.participantName}</p>
                          <p className="text-[11px] text-slate-400">{r.studentId} • {r.phone}</p>
                        </td>
                        <td className="p-3.5 font-medium text-slate-200">{r.eventName}</td>
                        <td className="p-3.5">{r.department} ({r.year})</td>
                        <td className="p-3.5">
                          {r.isTeamEvent ? (
                            <span className="font-semibold text-orange-400">
                              {r.teamName} ({r.teamMembers?.length ? r.teamMembers.length + 1 : 1} mem)
                            </span>
                          ) : (
                            <span className="text-slate-500">Solo</span>
                          )}
                        </td>
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            r.status === 'confirmed'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : r.status === 'attended'
                              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                          }`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          {r.status !== 'cancelled' && (
                            <button
                              onClick={() => handleCancelRegistration(r.id, r.participantName)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-400 transition-colors text-[11px]"
                              title="Cancel Registration"
                            >
                              Revoke
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 4: LIVE QR SCANNER */}
      {activeTab === 'scanner' && (
        <div className="space-y-4">
          <QRScannerView />
        </div>
      )}

      {/* Event Create / Edit Modal */}
      <Modal
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        maxWidth="3xl"
        title={editingEvent ? `Edit Event: ${editingEvent.name}` : 'Create New Festival Event'}
      >
        <form onSubmit={handleSaveEvent} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Event Name *</label>
              <input
                type="text"
                required
                value={formName}
                onChange={e => setFormName(e.target.value)}
                placeholder="e.g. RoboWars Championship"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Category *</label>
              <select
                value={formCategory}
                onChange={e => setFormCategory(e.target.value as EventCategory)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                <option value="technical">Technical</option>
                <option value="cultural">Cultural</option>
                <option value="creative">Creative</option>
                <option value="sports">Sports</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Festival Date *</label>
              <input
                type="date"
                required
                value={formDate}
                onChange={e => setFormDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Time Window *</label>
              <input
                type="text"
                required
                value={formTime}
                onChange={e => setFormTime(e.target.value)}
                placeholder="e.g. 10:00 AM - 01:00 PM"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Campus Venue *</label>
              <input
                type="text"
                required
                value={formVenue}
                onChange={e => setFormVenue(e.target.value)}
                placeholder="e.g. Quadrangle Stage / Room 302"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Capacity / Seats *</label>
              <input
                type="number"
                required
                min={1}
                value={formCapacity}
                onChange={e => setFormCapacity(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Event Status *</label>
              <select
                value={formStatus}
                onChange={e => setFormStatus(e.target.value as EventStatus)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                <option value="open">Open</option>
                <option value="closed">Closed / Full</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Organizing Dept *</label>
              <input
                type="text"
                value={formDepartment}
                onChange={e => setFormDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Banner Image URL *</label>
            <input
              type="url"
              required
              value={formImage}
              onChange={e => setFormImage(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Detailed Description *</label>
            <textarea
              rows={3}
              required
              value={formDesc}
              onChange={e => setFormDesc(e.target.value)}
              placeholder="Full description of the competition, judging criteria, and rounds..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Rules & Guidelines (1 per line)</label>
            <textarea
              rows={3}
              value={formRules}
              onChange={e => setFormRules(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          <div className="flex items-center gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={formIsTeam}
                onChange={e => setFormIsTeam(e.target.checked)}
                className="rounded text-amber-500 focus:ring-amber-500 w-4 h-4 bg-slate-950 border-slate-800"
              />
              <span>Is this a Team Event?</span>
            </label>

            {formIsTeam && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Team Size:</span>
                <input
                  type="number"
                  min={2}
                  max={10}
                  value={formMinTeam}
                  onChange={e => setFormMinTeam(Number(e.target.value))}
                  className="w-16 px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                />
                <span className="text-slate-400">to</span>
                <input
                  type="number"
                  min={formMinTeam}
                  max={15}
                  value={formMaxTeam}
                  onChange={e => setFormMaxTeam(Number(e.target.value))}
                  className="w-16 px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsEventModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEvent}
              className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-2"
            >
              {savingEvent ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{editingEvent ? 'Update in Firestore' : 'Create Event'}</span>
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
