export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type AppointmentSource = 'client' | 'barber';

export type SlotIntervalMinutes = 30 | 45 | 60;

export interface BarberService {
  id: string;
  name: string;
  order: number;
  active: boolean;
}

export interface DaySchedule {
  date: string; // YYYY-MM-DD (America/Sao_Paulo)
  openSlots: string[]; // HH:MM sorted
  blockedSlots: string[]; // HH:MM sorted
  isCustom: boolean;
}

export interface Appointment {
  id: string;
  clientName: string;
  clientPhone: string;
  serviceName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  notes: string;
  status: AppointmentStatus;
  source: AppointmentSource;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface CreateAppointmentInput {
  clientName: string;
  clientPhone: string;
  serviceName: string;
  date: string;
  time: string;
  notes?: string;
  status?: AppointmentStatus;
  source?: AppointmentSource;
}

export interface UpdateAppointmentInput {
  clientName?: string;
  clientPhone?: string;
  serviceName?: string;
  date?: string;
  time?: string;
  notes?: string;
  status?: AppointmentStatus;
}

export interface DayKpis {
  availableCount: number;
  confirmedCount: number;
  pendingCount: number;
  completedCount: number;
}

export interface BarberUser {
  uid: string;
  email: string;
  displayName?: string | null;
}
