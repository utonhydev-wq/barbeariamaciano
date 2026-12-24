import { BRAND, buildWhatsAppUrl } from '../data/siteData';
import type { Appointment, DayKpis, DaySchedule, SlotIntervalMinutes } from '../types/booking';

const TIMEZONE = 'America/Sao_Paulo';

export const AUTHORIZED_ADMIN_EMAILS: readonly string[] = [
  'barbeariamaciano@gmail.com',
  'utonhy.dev@gmail.com',
] as const;

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return AUTHORIZED_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export const DEFAULT_SERVICES: readonly string[] = [
  'Corte Social',
  'Corte Militar',
  'Degradê',
  'Navalhado',
  'Quadrado',
  'Surfista',
  'Barba',
  'Corte + Barba',
  'Sobrancelha',
] as const;

const WEEKDAY_SHORT_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

/**
 * Returns YYYY-MM-DD and minutes-since-midnight in America/Sao_Paulo.
 */
export function getSaoPauloClock(now: Date = new Date()): {
  dateKey: string;
  minutesOfDay: number;
  weekdayIndex: number;
} {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    weekday: 'short',
  });

  const parts = formatter.formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const weekdayRaw = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  return {
    dateKey: `${year}-${month}-${day}`,
    minutesOfDay: hour * 60 + minute,
    weekdayIndex: weekdayMap[weekdayRaw] ?? 1,
  };
}

export function isValidDateKey(dateKey: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
  const [y, m, d] = dateKey.split('-').map(Number);
  const test = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return (
    test.getUTCFullYear() === y &&
    test.getUTCMonth() === m - 1 &&
    test.getUTCDate() === d
  );
}

export function isValidTimeStr(time: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function getWeekdayIndexFromDateKey(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
}

export function isSundayDateKey(dateKey: string): boolean {
  if (!isValidDateKey(dateKey)) return false;
  return getWeekdayIndexFromDateKey(dateKey) === 0;
}

export function formatDateBr(dateKey: string): string {
  if (!isValidDateKey(dateKey)) return dateKey;
  const [y, m, d] = dateKey.split('-');
  return `${d}/${m}/${y}`;
}

export function formatWeekdayShort(dateKey: string): string {
  if (!isValidDateKey(dateKey)) return '';
  return WEEKDAY_SHORT_PT[getWeekdayIndexFromDateKey(dateKey)] ?? '';
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export interface BusinessDayOption {
  dateKey: string;
  labelBr: string;
  weekdayShort: string;
  relativeTag: string | null;
}

/**
 * Generates the next `count` open business days (Mon–Sat, skipping Sundays)
 * starting from today in America/Sao_Paulo.
 */
export function getUpcomingBusinessDays(
  count: number = 14,
  now: Date = new Date()
): BusinessDayOption[] {
  const { dateKey: todayKey } = getSaoPauloClock(now);
  const tomorrowKey = addDaysToDateKey(todayKey, 1);
  const result: BusinessDayOption[] = [];

  let offset = 0;
  while (result.length < count && offset < 45) {
    const candidate = addDaysToDateKey(todayKey, offset);
    if (!isSundayDateKey(candidate)) {
      let relativeTag: string | null = null;
      if (candidate === todayKey) relativeTag = 'Hoje';
      else if (candidate === tomorrowKey) relativeTag = 'Amanhã';

      result.push({
        dateKey: candidate,
        labelBr: formatDateBr(candidate),
        weekdayShort: formatWeekdayShort(candidate),
        relativeTag,
      });
    }
    offset += 1;
  }

  return result;
}

/**
 * Generates sorted HH:MM slots between startHour and endHour (exclusive of endHour).
 * Default barbershop hours: 09:00 to 19:00 (last slot <= 18:30 for 30min).
 */
export function generateTimeSlots(
  intervalMinutes: SlotIntervalMinutes = 30,
  startHour: number = 9,
  endHour: number = 19
): string[] {
  const slots: string[] = [];
  const startMin = startHour * 60;
  const endMin = endHour * 60;

  for (let current = startMin; current < endMin; current += intervalMinutes) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }

  return slots;
}

export function sortUniqueSlots(slots: string[]): string[] {
  const unique = Array.from(new Set(slots.filter(isValidTimeStr)));
  return unique.sort((a, b) => timeToMinutes(a) - timeToMinutes(b));
}

export function createDefaultDaySchedule(dateKey: string): DaySchedule {
  if (isSundayDateKey(dateKey)) {
    return {
      date: dateKey,
      openSlots: [],
      blockedSlots: [],
      isCustom: false,
    };
  }

  return {
    date: dateKey,
    openSlots: generateTimeSlots(30, 9, 19),
    blockedSlots: [],
    isCustom: false,
  };
}

/**
 * Returns only selectable time slots for clients on a given day:
 * - Returns [] on Sundays
 * - Excludes blocked/occupied slots
 * - On today's date (America/Sao_Paulo), hides slots that have already passed
 */
export function getSelectableSlotsForClient(
  schedule: DaySchedule,
  now: Date = new Date()
): string[] {
  if (isSundayDateKey(schedule.date)) return [];

  const blockedSet = new Set(schedule.blockedSlots);
  const { dateKey: todayKey, minutesOfDay } = getSaoPauloClock(now);
  const isToday = schedule.date === todayKey;

  return sortUniqueSlots(schedule.openSlots).filter((slot) => {
    if (blockedSet.has(slot)) return false;
    if (isToday && timeToMinutes(slot) <= minutesOfDay) return false;
    return true;
  });
}

/**
 * Formats Brazilian phone digits cleanly: (81) 99999-9999 or (81) 9999-9999.
 */
export function formatBrazilianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/**
 * Normalizes a manual time string such as "930", "09:30", or "14:00" into HH:MM if valid.
 */
export function normalizeTimeInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (isValidTimeStr(trimmed)) return trimmed;

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 3) {
    const candidate = `0${digits[0]}:${digits.slice(1)}`;
    return isValidTimeStr(candidate) ? candidate : null;
  }
  if (digits.length === 4) {
    const candidate = `${digits.slice(0, 2)}:${digits.slice(2)}`;
    return isValidTimeStr(candidate) ? candidate : null;
  }
  return null;
}

/**
 * Builds the official Barbearia Maciano WhatsApp URL with URL-encoded booking request details.
 */
export function buildBookingWhatsAppUrl(params: {
  clientName: string;
  clientPhone?: string;
  serviceName: string;
  date: string;
  time: string;
  notes?: string;
}): string {
  const lines = [
    `Olá ${BRAND.instructor}! Gostaria de solicitar um agendamento na ${BRAND.name}:`,
    '',
    `• Cliente: ${params.clientName.trim()}`,
    `• Corte / Serviço: ${params.serviceName.trim()}`,
    `• Data: ${formatDateBr(params.date)}`,
    `• Horário: ${params.time}`,
  ];

  if (params.clientPhone && params.clientPhone.trim().length > 0) {
    lines.push(`• WhatsApp: ${params.clientPhone.trim()}`);
  }

  if (params.notes && params.notes.trim().length > 0) {
    lines.push(`• Observação: ${params.notes.trim()}`);
  }

  lines.push('', 'Pode confirmar esse horário para mim, por favor?');

  return buildWhatsAppUrl(lines.join('\n'));
}

/**
 * Builds a direct WhatsApp URL to message a customer from the Barber Admin Panel.
 */
export function buildClientContactWhatsAppUrl(appointment: Appointment): string | null {
  const digits = appointment.clientPhone.replace(/\D/g, '');
  if (digits.length < 10) return null;
  const normalizedPhone = digits.startsWith('55') ? digits : `55${digits}`;
  const msg = `Olá ${appointment.clientName}! Aqui é ${BRAND.instructor} da ${BRAND.name}. Sobre o seu agendamento de ${appointment.serviceName} no dia ${formatDateBr(appointment.date)} às ${appointment.time}.`;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(msg)}`;
}

/**
 * Computes the 4 Barber Dashboard KPIs for a selected day.
 */
export function computeDayKpis(
  schedule: DaySchedule,
  appointments: Appointment[],
  now: Date = new Date()
): DayKpis {
  const dayAppointments = appointments.filter((a) => a.date === schedule.date);
  const availableCount = getSelectableSlotsForClient(schedule, now).length;
  const confirmedCount = dayAppointments.filter((a) => a.status === 'confirmed').length;
  const pendingCount = dayAppointments.filter((a) => a.status === 'pending').length;
  const completedCount = dayAppointments.filter((a) => a.status === 'completed').length;

  return {
    availableCount,
    confirmedCount,
    pendingCount,
    completedCount,
  };
}

/**
 * Returns a natural Portuguese alert banner string ONLY when count > 0 (never shows 0 banner).
 */
export function formatPendingAlertText(pendingCount: number): string | null {
  if (pendingCount <= 0) return null;
  if (pendingCount === 1) {
    return 'Você tem 1 agendamento pendente de confirmação.';
  }
  return `Você tem ${pendingCount} agendamentos pendentes de confirmação.`;
}
