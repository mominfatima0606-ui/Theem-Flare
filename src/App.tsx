import React, { useState, useEffect } from 'react';
import { ToastProvider, useToast } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { HomeView } from './views/HomeView';
import { EventsView } from './views/EventsView';
import { EventDetailsView } from './views/EventDetailsView';
import { MyTicketsView } from './views/MyTicketsView';
import { UserDashboardView } from './views/UserDashboardView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { CalendarView } from './views/CalendarView';
import { ProfileView } from './views/ProfileView';
import { AboutView } from './views/AboutView';
import { ContactView } from './views/ContactView';
import { AuthModal } from './views/AuthModal';
import { SetupGuideModal } from './views/SetupGuideModal';
import { RegistrationModal } from './components/events/RegistrationModal';
import { TicketModal } from './components/tickets/TicketModal';
import { 
  fetchEvents, 
  fetchUserRegistrations, 
  fetchUserTickets 
} from './firebase/services';
import { EventItem, RegistrationRecord, TicketRecord, EventCategory } from './types';
import { Loader2 } from 'lucide-react';

const MainApp: React.FC = () => {
  const { currentUser, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [currentView, setCurrentView] = useState<string>('home');
  const [initialCategory, setInitialCategory] = useState<EventCategory | 'all'>('all');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState<boolean>(true);

  // User tickets and registrations from Firestore
  const [userTickets, setUserTickets] = useState<TicketRecord[]>([]);
  const [userRegistrations, setUserRegistrations] = useState<RegistrationRecord[]>([]);

  // Selected event for details
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  // Modals
  const [registerModalEvent, setRegisterModalEvent] = useState<EventItem | null>(null);
  const [activeTicketModal, setActiveTicketModal] = useState<TicketRecord | null>(null);
  const [setupGuideOpen, setSetupGuideOpen] = useState<boolean>(false);

  // Load events from Firestore
  const loadEvents = async () => {
    try {
      setLoadingEvents(true);
      const evList = await fetchEvents();
      setEvents(evList);
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setLoadingEvents(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  // Sync user registrations and tickets from Firestore
  const loadUserData = async () => {
    if (!currentUser) {
      setUserTickets([]);
      setUserRegistrations([]);
      return;
    }
    try {
      const [regs, tkts] = await Promise.all([
        fetchUserRegistrations(currentUser.uid),
        fetchUserTickets(currentUser.uid)
      ]);
      setUserRegistrations(regs);
      setUserTickets(tkts);
    } catch (err) {
      console.error('Error fetching user registrations/tickets:', err);
    }
  };

  useEffect(() => {
    loadUserData();
  }, [currentUser]);

  // Registered event IDs set for quick O(1) checks
  const registeredEventIds = new Set<string>(
    userRegistrations.filter(r => r.status !== 'cancelled').map(r => r.eventId)
  );

  // Navigation handler
  const handleNavigate = (view: string, extraData?: any) => {
    if (extraData?.category) {
      setInitialCategory(extraData.category);
    } else {
      setInitialCategory('all');
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Select event
  const handleSelectEvent = (event: EventItem) => {
    setSelectedEvent(event);
    setCurrentView('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open registration modal
  const handleRegisterEvent = (event: EventItem) => {
    setRegisterModalEvent(event);
  };

  // Handle successful registration
  const handleRegistrationSuccess = (ticket: TicketRecord) => {
    loadUserData();
    loadEvents();
  };

  // View ticket for a specific event
  const handleViewTicketForEvent = (event: EventItem) => {
    const ticket = userTickets.find(t => t.eventId === event.id);
    if (ticket) {
      setActiveTicketModal(ticket);
    } else {
      handleNavigate('tickets');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500 selection:text-black">
      
      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        userTicketCount={userTickets.filter(t => t.status === 'VALID').length}
        onOpenSetupGuide={() => setSetupGuideOpen(true)}
      />

      {/* Main View Area */}
      <main className="flex-1">
        {loadingEvents && events.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            <p className="text-sm font-semibold text-slate-300">
              Connecting to THEEM FLARE Cloud Firestore...
            </p>
          </div>
        ) : (
          <>
            {currentView === 'home' && (
              <HomeView
                events={events}
                userRegisteredEventIds={registeredEventIds}
                onNavigate={handleNavigate}
                onSelectEvent={handleSelectEvent}
                onRegisterEvent={handleRegisterEvent}
                onViewTicketForEvent={handleViewTicketForEvent}
              />
            )}

            {currentView === 'events' && (
              <EventsView
                events={events}
                userRegisteredEventIds={registeredEventIds}
                initialCategory={initialCategory}
                onSelectEvent={handleSelectEvent}
                onRegisterEvent={handleRegisterEvent}
                onViewTicketForEvent={handleViewTicketForEvent}
              />
            )}

            {currentView === 'details' && selectedEvent && (
              <EventDetailsView
                event={selectedEvent}
                isRegistered={registeredEventIds.has(selectedEvent.id)}
                onBack={() => handleNavigate('events')}
                onRegister={handleRegisterEvent}
                onViewTicket={handleViewTicketForEvent}
              />
            )}

            {currentView === 'tickets' && (
              <MyTicketsView
                tickets={userTickets}
                onNavigate={handleNavigate}
              />
            )}

            {currentView === 'dashboard' && (
              <UserDashboardView
                events={events}
                userTickets={userTickets}
                userRegistrations={userRegistrations}
                onNavigate={handleNavigate}
                onSelectEvent={handleSelectEvent}
              />
            )}

            {currentView === 'admin' && (
              <AdminDashboardView
                events={events}
                onRefreshEvents={loadEvents}
                onNavigate={handleNavigate}
              />
            )}

            {currentView === 'calendar' && (
              <CalendarView
                events={events}
                userRegisteredEventIds={registeredEventIds}
                onSelectEvent={handleSelectEvent}
                onRegisterEvent={handleRegisterEvent}
              />
            )}

            {currentView === 'profile' && (
              <ProfileView />
            )}

            {currentView === 'about' && (
              <AboutView />
            )}

            {currentView === 'contact' && (
              <ContactView />
            )}
          </>
        )}
      </main>

      {/* Global Modals */}
      <AuthModal />

      <RegistrationModal
        isOpen={!!registerModalEvent}
        onClose={() => setRegisterModalEvent(null)}
        event={registerModalEvent}
        onSuccess={handleRegistrationSuccess}
      />

      <TicketModal
        isOpen={!!activeTicketModal}
        onClose={() => setActiveTicketModal(null)}
        ticket={activeTicketModal}
      />

      <SetupGuideModal
        isOpen={setupGuideOpen}
        onClose={() => setSetupGuideOpen(false)}
      />

      {/* Global Footer */}
      <Footer onNavigate={handleNavigate} />

    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ToastProvider>
  );
}
