export type EventCategory = 'technical' | 'cultural' | 'creative' | 'sports';

export type EventStatus = 'open' | 'closed' | 'completed' | 'cancelled';

export type TicketStatus = 'VALID' | 'USED' | 'CANCELLED';

export interface EventItem {
  id: string;
  name: string;
  category: EventCategory;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "10:00 AM - 01:00 PM"
  venue: string;
  description: string;
  shortDescription: string;
  image: string;
  status: EventStatus;
  capacity: number;
  registeredCount: number;
  availableSeats: number;
  registrationFee: number; // 0 for free
  rules: string[];
  eligibility: string;
  organizer: string;
  organizerPhone?: string;
  organizerEmail?: string;
  department?: string;
  entryFee?: string;
  prizes?: string;
  coordinators?: { name: string; phone: string; email?: string }[];
  isTeamEvent?: boolean;
  minTeamSize?: number;
  maxTeamSize?: number;
  createdAt?: string;
  featured?: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  studentId: string;
  department: string;
  year: string; // 'FE' | 'SE' | 'TE' | 'BE' | 'Alumni' | 'Staff'
  phone: string;
  photoURL?: string;
  role: 'student' | 'admin' | 'organizer';
  createdAt: string;
  updatedAt?: string;
}

export interface RegistrationRecord {
  id: string; // TF26-REG-XXXXXX
  userId: string;
  eventId: string;
  eventName: string;
  eventCategory: EventCategory;
  eventDate: string;
  eventTime: string;
  venue: string;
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
  ticketId: string;
  status: 'confirmed' | 'cancelled';
  registrationDate: string;
  checkedIn: boolean;
  checkedInAt?: string;
}

export interface TicketRecord {
  id: string; // TF-TKT-XXXXXX
  registrationId: string;
  eventId: string;
  eventName: string;
  eventCategory: EventCategory;
  eventDate: string;
  eventTime: string;
  venue: string;
  userId: string;
  participantName: string;
  studentId: string;
  department: string;
  year: string;
  phone: string;
  email: string;
  qrCodeValue: string; // Unique ticket verification string
  status: TicketStatus;
  checkedIn: boolean;
  checkedInAt?: string;
  checkedInBy?: string;
  createdAt: string;
}

export interface CheckinRecord {
  id: string;
  ticketId: string;
  registrationId: string;
  eventId: string;
  eventName: string;
  participantName: string;
  studentId: string;
  department: string;
  checkedInAt: string;
  checkedInBy: string;
  status: 'success';
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'registration' | 'ticket' | 'reminder' | 'update' | 'cancellation';
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface DashboardStats {
  totalRegistrations: number;
  upcomingEvents: number;
  completedEvents: number;
  validTickets: number;
}

export interface AdminStats {
  totalUsers: number;
  totalEvents: number;
  totalRegistrations: number;
  totalTickets: number;
  totalCheckins: number;
  totalCheckIns?: number;
  upcomingEventsCount?: number;
}
