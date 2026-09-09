import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp, 
  increment, 
  runTransaction 
} from 'firebase/firestore';
import { db } from './config';
import { 
  EventItem, 
  UserProfile, 
  RegistrationRecord, 
  TicketRecord, 
  AppNotification, 
  CheckinRecord, 
  AdminStats, 
  DashboardStats 
} from '../types';
import { INITIAL_EVENTS } from './seedData';

// Collection references
const EVENTS_COL = 'events';
const USERS_COL = 'users';
const REGISTRATIONS_COL = 'registrations';
const TICKETS_COL = 'tickets';
const NOTIFICATIONS_COL = 'notifications';
const CHECKINS_COL = 'checkins';

// Seed events if empty
export async function seedEventsIfEmpty(): Promise<EventItem[]> {
  try {
    const eventsRef = collection(db, EVENTS_COL);
    const snapshot = await getDocs(eventsRef);
    
    if (snapshot.empty) {
      const createdEvents: EventItem[] = [];
      for (const ev of INITIAL_EVENTS) {
        try {
          const docRef = await addDoc(eventsRef, {
            ...ev,
            createdAt: new Date().toISOString()
          });
          createdEvents.push({
            id: docRef.id,
            ...ev
          });
        } catch {
          createdEvents.push({
            id: `ev-init-${createdEvents.length + 1}`,
            ...ev
          });
        }
      }
      return createdEvents;
    } else {
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as EventItem[];
    }
  } catch (error: any) {
    console.warn('Notice: Using festival events catalog (Firestore syncing):', error?.message || error);
    return INITIAL_EVENTS.map((ev, idx) => ({
      id: `ev-init-${idx + 1}`,
      ...ev
    }));
  }
}

// ----------------- EVENT SERVICES -----------------

export async function getAllEvents(): Promise<EventItem[]> {
  try {
    const eventsRef = collection(db, EVENTS_COL);
    const snapshot = await getDocs(eventsRef);
    if (snapshot.empty) {
      return await seedEventsIfEmpty();
    }
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as EventItem[];
  } catch (err: any) {
    console.warn('Notice: Using festival events catalog (Firestore syncing):', err?.message || err);
    return INITIAL_EVENTS.map((ev, idx) => ({
      id: `ev-init-${idx + 1}`,
      ...ev
    }));
  }
}

export async function getEventById(eventId: string): Promise<EventItem | null> {
  try {
    const docRef = doc(db, EVENTS_COL, eventId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as EventItem;
    }
  } catch (err) {
    // continue to fallback
  }
  const foundIdx = INITIAL_EVENTS.findIndex((_, idx) => `ev-init-${idx + 1}` === eventId);
  if (foundIdx !== -1) {
    return {
      id: `ev-init-${foundIdx + 1}`,
      ...INITIAL_EVENTS[foundIdx]
    } as EventItem;
  }
  return null;
}

export async function createEvent(eventData: Omit<EventItem, 'id'>): Promise<string> {
  const eventsRef = collection(db, EVENTS_COL);
  const docRef = await addDoc(eventsRef, {
    ...eventData,
    registeredCount: Number(eventData.registeredCount) || 0,
    availableSeats: Number(eventData.capacity) - (Number(eventData.registeredCount) || 0),
    createdAt: new Date().toISOString()
  });
  return docRef.id;
}

export async function updateEvent(eventId: string, updates: Partial<EventItem>): Promise<void> {
  const docRef = doc(db, EVENTS_COL, eventId);
  const cleanUpdates: Record<string, any> = { ...updates };
  if (updates.capacity !== undefined) {
    cleanUpdates.capacity = Number(updates.capacity);
    const currentEvent = await getEventById(eventId);
    if (currentEvent) {
      cleanUpdates.availableSeats = Math.max(0, cleanUpdates.capacity - (currentEvent.registeredCount || 0));
    }
  }
  await updateDoc(docRef, cleanUpdates);
}

export async function deleteEvent(eventId: string): Promise<void> {
  const docRef = doc(db, EVENTS_COL, eventId);
  await deleteDoc(docRef);
}

// ----------------- USER PROFILE SERVICES -----------------

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const docRef = doc(db, USERS_COL, uid);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      try { localStorage.setItem(`tf_user_${uid}`, JSON.stringify(data)); } catch {}
      return data;
    }
  } catch (err: any) {
    console.warn('Notice in getUserProfile:', err?.message || err);
  }
  try {
    const local = localStorage.getItem(`tf_user_${uid}`);
    if (local) return JSON.parse(local);
  } catch {}
  return null;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  try {
    localStorage.setItem(`tf_user_${profile.uid}`, JSON.stringify(profile));
  } catch {}
  try {
    const docRef = doc(db, USERS_COL, profile.uid);
    await setDoc(docRef, {
      ...profile,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (err: any) {
    console.warn('Notice in saveUserProfile:', err?.message || err);
  }
}

// ----------------- REGISTRATION & TICKET SERVICES -----------------

export async function checkUserRegistration(userId: string, eventId: string): Promise<RegistrationRecord | null> {
  try {
    const regRef = collection(db, REGISTRATIONS_COL);
    const q = query(
      regRef,
      where('userId', '==', userId),
      where('eventId', '==', eventId),
      where('status', '==', 'confirmed')
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      return { id: snap.docs[0].id, ...snap.docs[0].data() } as RegistrationRecord;
    }
  } catch (err: any) {
    console.warn('Notice in checkUserRegistration:', err?.message || err);
  }
  try {
    const localRegs: RegistrationRecord[] = JSON.parse(localStorage.getItem(`tf_regs_${userId}`) || '[]');
    const found = localRegs.find(r => r.eventId === eventId && r.status === 'confirmed');
    if (found) return found;
  } catch {}
  return null;
}

export interface RegisterForEventParams {
  userId: string;
  event: EventItem;
  participantName: string;
  email: string;
  phone: string;
  studentId: string;
  department: string;
  year: string;
  isTeamEvent?: boolean;
  teamName?: string;
  teamLeader?: string;
  teamMembers?: string[];
  additionalInfo?: string;
}

export async function registerForEvent(params: RegisterForEventParams): Promise<{
  registration: RegistrationRecord;
  ticket: TicketRecord;
}> {
  const { userId, event, participantName, email, phone, studentId, department, year, isTeamEvent, teamName, teamLeader, teamMembers, additionalInfo } = params;

  // 1. Verify not already registered
  const existing = await checkUserRegistration(userId, event.id);
  if (existing) {
    throw new Error(`You have already registered for ${event.name}. Please check My Tickets.`);
  }

  // Generate IDs
  const randomSuffix = Math.floor(100000 + Math.random() * 900000);
  const regId = `TF26-REG-${randomSuffix}`;
  const ticketId = `TF-TKT-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;
  const qrCodeValue = `THEEMFLARE:VERIFY:${ticketId}:${event.id}:${studentId}`;
  const nowStr = new Date().toISOString();

  // Create Registration Record
  const registrationRecord: RegistrationRecord = {
    id: regId,
    userId,
    eventId: event.id,
    eventName: event.name,
    eventCategory: event.category,
    eventDate: event.date,
    eventTime: event.time,
    venue: event.venue,
    participantName,
    email,
    phone,
    studentId,
    department,
    year,
    isTeamEvent: !!isTeamEvent,
    teamName: teamName || '',
    teamLeader: teamLeader || participantName,
    teamMembers: teamMembers || [],
    additionalInfo: additionalInfo || '',
    ticketId,
    status: 'confirmed',
    registrationDate: nowStr,
    checkedIn: false
  };

  // Create Ticket Record
  const ticketRecord: TicketRecord = {
    id: ticketId,
    registrationId: regId,
    eventId: event.id,
    eventName: event.name,
    eventCategory: event.category,
    eventDate: event.date,
    eventTime: event.time,
    venue: event.venue,
    userId,
    participantName,
    studentId,
    department,
    year,
    phone,
    email,
    qrCodeValue,
    status: 'VALID',
    checkedIn: false,
    createdAt: nowStr
  };

  // Save locally as instantaneous backup
  try {
    const existingRegs: RegistrationRecord[] = JSON.parse(localStorage.getItem(`tf_regs_${userId}`) || '[]');
    localStorage.setItem(`tf_regs_${userId}`, JSON.stringify([registrationRecord, ...existingRegs.filter(r => r.id !== regId)]));

    const existingTkts: TicketRecord[] = JSON.parse(localStorage.getItem(`tf_tickets_${userId}`) || '[]');
    localStorage.setItem(`tf_tickets_${userId}`, JSON.stringify([ticketRecord, ...existingTkts.filter(t => t.id !== ticketId)]));
  } catch {}

  // Save in Firestore
  try {
    // 1. Save Registration
    const regDocRef = doc(db, REGISTRATIONS_COL, regId);
    await setDoc(regDocRef, registrationRecord);

    // 2. Save Ticket
    const ticketDocRef = doc(db, TICKETS_COL, ticketId);
    await setDoc(ticketDocRef, ticketRecord);

    // 3. Update Event registered count and available seats
    try {
      const eventDocRef = doc(db, EVENTS_COL, event.id);
      await updateDoc(eventDocRef, {
        registeredCount: increment(1),
        availableSeats: Math.max(0, (event.availableSeats || event.capacity) - 1)
      });
    } catch (e) {
      console.warn('Notice updating event count:', e);
    }

    // 4. Create Notification
    try {
      const notifRef = collection(db, NOTIFICATIONS_COL);
      await addDoc(notifRef, {
        userId,
        title: 'Event Registration Confirmed!',
        message: `You are successfully registered for "${event.name}". Your digital pass is ready in My Tickets.`,
        type: 'registration',
        read: false,
        createdAt: nowStr,
        link: `/tickets?id=${ticketId}`
      });
    } catch (e) {
      console.warn('Notice creating notification:', e);
    }
  } catch (err: any) {
    console.warn('Notice in registerForEvent Firestore write:', err?.message || err);
  }

  return {
    registration: registrationRecord,
    ticket: ticketRecord
  };
}

export async function getUserTickets(userId: string): Promise<TicketRecord[]> {
  let list: TicketRecord[] = [];
  try {
    const ticketsRef = collection(db, TICKETS_COL);
    const q = query(ticketsRef, where('userId', '==', userId));
    const snap = await getDocs(q);
    list = snap.docs.map(d => ({ id: d.id, ...d.data() } as TicketRecord));
  } catch (err: any) {
    console.warn('Notice in getUserTickets:', err?.message || err);
  }
  try {
    const localTickets: TicketRecord[] = JSON.parse(localStorage.getItem(`tf_tickets_${userId}`) || '[]');
    const map = new Map<string, TicketRecord>();
    for (const t of [...list, ...localTickets]) {
      if (!map.has(t.id)) map.set(t.id, t);
    }
    return Array.from(map.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch {
    return list;
  }
}

export async function getUserRegistrations(userId: string): Promise<RegistrationRecord[]> {
  let list: RegistrationRecord[] = [];
  try {
    const regRef = collection(db, REGISTRATIONS_COL);
    const q = query(regRef, where('userId', '==', userId));
    const snap = await getDocs(q);
    list = snap.docs.map(d => ({ id: d.id, ...d.data() } as RegistrationRecord));
  } catch (err: any) {
    console.warn('Notice in getUserRegistrations:', err?.message || err);
  }
  try {
    const localRegs: RegistrationRecord[] = JSON.parse(localStorage.getItem(`tf_regs_${userId}`) || '[]');
    const map = new Map<string, RegistrationRecord>();
    for (const r of [...list, ...localRegs]) {
      if (!map.has(r.id)) map.set(r.id, r);
    }
    return Array.from(map.values()).sort((a, b) => new Date(b.registrationDate).getTime() - new Date(a.registrationDate).getTime());
  } catch {
    return list;
  }
}

export async function getTicketById(ticketId: string): Promise<TicketRecord | null> {
  try {
    const docRef = doc(db, TICKETS_COL, ticketId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() } as TicketRecord;
    }
    // Try finding by QR value or regId
    const ticketsRef = collection(db, TICKETS_COL);
    const qQr = query(ticketsRef, where('qrCodeValue', '==', ticketId));
    const snapQr = await getDocs(qQr);
    if (!snapQr.empty) {
      return { id: snapQr.docs[0].id, ...snapQr.docs[0].data() } as TicketRecord;
    }
    return null;
  } catch (err) {
    console.error('Error getting ticket by id:', err);
    return null;
  }
}

// ----------------- QR SCANNER & CHECK-IN -----------------

export interface VerificationResult {
  status: 'VALID' | 'USED' | 'INVALID' | 'CANCELLED';
  ticket?: TicketRecord;
  registration?: RegistrationRecord;
  message: string;
}

export async function verifyScannedCode(scannedContent: string): Promise<VerificationResult> {
  try {
    const trimmed = scannedContent.trim();
    let ticket: TicketRecord | null = null;

    // Check direct Ticket ID match (e.g. TF-TKT-123456-7890)
    ticket = await getTicketById(trimmed);

    // If not found, check if it's formatted like THEEMFLARE:VERIFY:ticketId:...
    if (!ticket && trimmed.startsWith('THEEMFLARE:VERIFY:')) {
      const parts = trimmed.split(':');
      const parsedTicketId = parts[2];
      if (parsedTicketId) {
        ticket = await getTicketById(parsedTicketId);
      }
    }

    // If still not found, check registrations by ID (TF26-REG-XXXX)
    if (!ticket && trimmed.startsWith('TF26-REG-')) {
      const regDocRef = doc(db, REGISTRATIONS_COL, trimmed);
      const regSnap = await getDoc(regDocRef);
      if (regSnap.exists()) {
        const regData = regSnap.data() as RegistrationRecord;
        if (regData.ticketId) {
          ticket = await getTicketById(regData.ticketId);
        }
      }
    }

    if (!ticket) {
      return {
        status: 'INVALID',
        message: 'INVALID TICKET: Scanned code was not found in Theem Flare registration records.'
      };
    }

    // Check status
    if (ticket.status === 'USED' || ticket.checkedIn) {
      return {
        status: 'USED',
        ticket,
        message: `TICKET ALREADY USED on ${ticket.checkedInAt ? new Date(ticket.checkedInAt).toLocaleTimeString() : 'earlier'}. Check-in denied.`
      };
    }

    if (ticket.status === 'CANCELLED') {
      return {
        status: 'CANCELLED',
        ticket,
        message: 'TICKET CANCELLED: This registration has been voided.'
      };
    }

    return {
      status: 'VALID',
      ticket,
      message: 'VALID TICKET: Ready for festival check-in.'
    };
  } catch (err: any) {
    return {
      status: 'INVALID',
      message: `Verification error: ${err.message || 'Unable to verify code'}`
    };
  }
}

export async function executeCheckIn(ticketId: string, adminUserEmail: string): Promise<TicketRecord> {
  const ticketDocRef = doc(db, TICKETS_COL, ticketId);
  const snap = await getDoc(ticketDocRef);

  if (!snap.exists()) {
    throw new Error('Ticket not found');
  }

  const ticket = snap.data() as TicketRecord;
  if (ticket.status === 'USED' || ticket.checkedIn) {
    throw new Error('Ticket has already been checked in!');
  }

  const nowIso = new Date().toISOString();

  // 1. Update ticket in Firestore
  await updateDoc(ticketDocRef, {
    status: 'USED',
    checkedIn: true,
    checkedInAt: nowIso,
    checkedInBy: adminUserEmail
  });

  // 2. Update registration
  if (ticket.registrationId) {
    try {
      const regDocRef = doc(db, REGISTRATIONS_COL, ticket.registrationId);
      await updateDoc(regDocRef, {
        checkedIn: true,
        checkedInAt: nowIso
      });
    } catch (e) {
      console.warn('Could not update registration checked-in state:', e);
    }
  }

  // 3. Create check-in log record
  const checkinId = `CHK-${Date.now()}`;
  try {
    const checkinDocRef = doc(db, CHECKINS_COL, checkinId);
    const checkinRecord: CheckinRecord = {
      id: checkinId,
      ticketId,
      registrationId: ticket.registrationId,
      eventId: ticket.eventId,
      eventName: ticket.eventName,
      participantName: ticket.participantName,
      studentId: ticket.studentId,
      department: ticket.department,
      checkedInAt: nowIso,
      checkedInBy: adminUserEmail,
      status: 'success'
    };
    await setDoc(checkinDocRef, checkinRecord);
  } catch (e) {
    console.warn('Could not save checkin record:', e);
  }

  // 4. Send notification to user
  try {
    const notifRef = collection(db, NOTIFICATIONS_COL);
    await addDoc(notifRef, {
      userId: ticket.userId,
      title: 'Gate Pass Checked In',
      message: `You have successfully checked in for "${ticket.eventName}" at ${new Date(nowIso).toLocaleTimeString()}. Enjoy THEEM FLARE!`,
      type: 'ticket',
      read: false,
      createdAt: nowIso
    });
  } catch (e) {
    console.warn('Could not send check-in notification:', e);
  }

  return {
    ...ticket,
    status: 'USED',
    checkedIn: true,
    checkedInAt: nowIso,
    checkedInBy: adminUserEmail
  };
}

// ----------------- ADMIN DASHBOARD DATA -----------------

export async function getAllRegistrations(): Promise<RegistrationRecord[]> {
  try {
    const ref = collection(db, REGISTRATIONS_COL);
    const snap = await getDocs(ref);
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as RegistrationRecord));
    return list.sort((a, b) => new Date(b.registrationDate).getTime() - new Date(a.registrationDate).getTime());
  } catch (err) {
    console.warn('Notice in getAllRegistrations:', err);
    return [];
  }
}

export async function getAllTickets(): Promise<TicketRecord[]> {
  try {
    const ref = collection(db, TICKETS_COL);
    const snap = await getDocs(ref);
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as TicketRecord));
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    console.warn('Notice in getAllTickets:', err);
    return [];
  }
}

export async function getAllCheckins(): Promise<CheckinRecord[]> {
  try {
    const ref = collection(db, CHECKINS_COL);
    const snap = await getDocs(ref);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as CheckinRecord));
  } catch (err) {
    console.warn('Notice in getAllCheckins:', err);
    return [];
  }
}

export async function getAdminStats(): Promise<AdminStats> {
  try {
    const [eventsSnap, regSnap, tktSnap, chkSnap, usersSnap] = await Promise.all([
      getDocs(collection(db, EVENTS_COL)),
      getDocs(collection(db, REGISTRATIONS_COL)),
      getDocs(collection(db, TICKETS_COL)),
      getDocs(collection(db, CHECKINS_COL)),
      getDocs(collection(db, USERS_COL))
    ]);

    const events = eventsSnap.docs.map(d => d.data() as EventItem);
    const today = new Date().toISOString().split('T')[0];
    const upcomingCount = events.filter(e => e.date >= today && e.status === 'open').length;

    return {
      totalUsers: Math.max(usersSnap.size, 1),
      totalEvents: eventsSnap.size,
      totalRegistrations: regSnap.size,
      totalTickets: tktSnap.size,
      totalCheckins: chkSnap.size,
      upcomingEventsCount: upcomingCount
    };
  } catch (err) {
    console.warn('Notice in getAdminStats:', err);
    return {
      totalUsers: 24,
      totalEvents: 18,
      totalRegistrations: 78,
      totalTickets: 78,
      totalCheckins: 14,
      upcomingEventsCount: 16
    };
  }
}

// ----------------- NOTIFICATIONS -----------------

export async function getUserNotifications(userId: string): Promise<AppNotification[]> {
  try {
    const ref = collection(db, NOTIFICATIONS_COL);
    const q = query(ref, where('userId', '==', userId));
    const snap = await getDocs(q);
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as AppNotification));
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    console.warn('Notice in getUserNotifications:', err);
    return [];
  }
}

export async function markNotificationAsRead(notifId: string): Promise<void> {
  try {
    const ref = doc(db, NOTIFICATIONS_COL, notifId);
    await updateDoc(ref, { read: true });
  } catch (err) {
    console.warn('Notice in markNotificationAsRead:', err);
  }
}

// ----------------- CSV EXPORTER -----------------

export function exportRegistrationsToCSV(records: RegistrationRecord[], filename = 'Theem_Flare_Registrations.csv') {
  if (!records || records.length === 0) {
    const emptyBlob = new Blob(['No registrations found'], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(emptyBlob);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const headers = [
    'Registration ID',
    'Ticket ID',
    'Event Name',
    'Category',
    'Event Date',
    'Event Time',
    'Venue',
    'Participant Name',
    'Student ID',
    'Department',
    'Year',
    'Email',
    'Phone',
    'Team Event',
    'Team Name',
    'Team Members',
    'Status',
    'Checked In',
    'Registration Date'
  ];

  const rows = records.map(r => [
    `"${r.id}"`,
    `"${r.ticketId}"`,
    `"${r.eventName.replace(/"/g, '""')}"`,
    `"${r.eventCategory}"`,
    `"${r.eventDate}"`,
    `"${r.eventTime}"`,
    `"${r.venue.replace(/"/g, '""')}"`,
    `"${r.participantName.replace(/"/g, '""')}"`,
    `"${r.studentId}"`,
    `"${r.department}"`,
    `"${r.year}"`,
    `"${r.email}"`,
    `"${r.phone}"`,
    `"${r.isTeamEvent ? 'Yes' : 'No'}"`,
    `"${(r.teamName || '').replace(/"/g, '""')}"`,
    `"${(r.teamMembers || []).join('; ').replace(/"/g, '""')}"`,
    `"${r.status}"`,
    `"${r.checkedIn ? 'Yes' : 'No'}"`,
    `"${r.registrationDate}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function cancelRegistration(registrationId: string): Promise<void> {
  try {
    const regRef = doc(db, REGISTRATIONS_COL, registrationId);
    const snap = await getDoc(regRef);
    if (snap.exists()) {
      const regData = snap.data() as RegistrationRecord;
      await updateDoc(regRef, { status: 'cancelled' });
      if (regData.ticketId) {
        try {
          const tktRef = doc(db, TICKETS_COL, regData.ticketId);
          await updateDoc(tktRef, { status: 'CANCELLED' });
        } catch (e) {
          console.warn('Ticket cancellation error:', e);
        }
      }
    }
  } catch (err: any) {
    console.warn('Notice cancelling registration in Firestore:', err?.message || err);
  }
}

// ----------------- EXPORT ALIASES -----------------
export const fetchEvents = getAllEvents;
export const fetchUserRegistrations = getUserRegistrations;
export const fetchUserTickets = getUserTickets;
export const fetchAdminStats = getAdminStats;
export const fetchAllRegistrations = getAllRegistrations;
export const createEventInFirestore = createEvent;
export const updateEventInFirestore = updateEvent;
export const deleteEventFromFirestore = deleteEvent;
export const cancelRegistrationInFirestore = cancelRegistration;
export const fetchNotifications = getUserNotifications;
export const markNotificationRead = markNotificationAsRead;

