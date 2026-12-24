import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  LayoutGrid,
  LogOut,
  Plus,
  Scissors,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { type FormEvent, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BRAND } from '../data/siteData';
import type { BarberPwaInstallState } from '../hooks/useBarberPwaInstall';
import {
  createAppointment,
  deleteAppointment,
  deleteServiceItem,
  getDefaultServiceItems,
  logoutBarber,
  saveDaySchedule,
  saveServiceItem,
  seedDefaultServicesIfNeeded,
  subscribeAppointmentsForDate,
  subscribeDaySchedule,
  subscribeServices,
  updateAppointment,
} from '../services/bookingService';
import type {
  Appointment,
  AppointmentStatus,
  BarberService,
  BarberUser,
  DaySchedule,
  SlotIntervalMinutes,
} from '../types/booking';
import {
  buildClientContactWhatsAppUrl,
  computeDayKpis,
  createDefaultDaySchedule,
  formatBrazilianPhone,
  formatDateBr,
  formatPendingAlertText,
  getUpcomingBusinessDays,
  isAuthorizedAdminEmail,
  normalizeTimeInput,
} from '../utils/bookingUtils';
import {
  applyOptimisticAddSlot,
  applyOptimisticGenerateGrid,
  applyOptimisticRemoveSlot,
  applyOptimisticToggleSlot,
} from '../utils/optimisticSchedule';
import { ActionMenuPortal, type ActionMenuItem } from './ActionMenuPortal';
import { BarberInstallButton } from './BarberInstallButton';
import { CustomSelect } from './CustomSelect';
import { CloseIcon, WhatsAppIcon } from './Icons';

interface BarberAdminPanelProps {
  isOpen: boolean;
  user: BarberUser | null;
  pwa: BarberPwaInstallState;
  onClosePanel: () => void;
}

type AdminTab = 'agenda' | 'services';
type StatusFilter = 'all' | AppointmentStatus;

const STATUS_BADGE_MAP: Record<
  AppointmentStatus,
  { label: string; className: string }
> = {
  pending: {
    label: 'Pendente',
    className: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
  },
  confirmed: {
    label: 'Confirmado',
    className: 'border-[#C99E44]/40 bg-[#C99E44]/15 text-[#E8C87A]',
  },
  completed: {
    label: 'Finalizado',
    className: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
  },
  cancelled: {
    label: 'Cancelado',
    className: 'border-rose-400/35 bg-rose-500/15 text-rose-300',
  },
};

const INTERVAL_OPTIONS = [
  { value: '30', label: 'A cada 30 min' },
  { value: '45', label: 'A cada 45 min' },
  { value: '60', label: 'A cada 60 min' },
];

const STATUS_FORM_OPTIONS: Array<{ value: AppointmentStatus; label: string }> = [
  { value: 'confirmed', label: 'Confirmado' },
  { value: 'pending', label: 'Pendente' },
  { value: 'completed', label: 'Finalizado' },
  { value: 'cancelled', label: 'Cancelado' },
];

function openExternalLinkSafely(url: string): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

/* ==========================================================================
   Isolated Custom Slot Form (React.memo) — typing never re-renders grid/KPIs
   ========================================================================== */
interface CustomSlotFormProps {
  onAddSlot: (timeStr: string) => void;
  onInvalidInput: (message: string) => void;
}

const CustomSlotForm = memo(function CustomSlotForm({
  onAddSlot,
  onInvalidInput,
}: CustomSlotFormProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeTimeInput(value);
    if (!normalized) {
      onInvalidInput('Digite um horário válido no formato HH:MM (ex: 10:30).');
      return;
    }
    onAddSlot(normalized);
    setValue('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex min-w-0 items-end gap-2">
      <div className="min-w-0 flex-1 sm:w-32 sm:flex-none">
        <label
          htmlFor="admin-custom-slot"
          className="mb-1 block text-[11px] font-medium text-[#A89E90]"
        >
          Horário avulso
        </label>
        <input
          id="admin-custom-slot"
          type="text"
          inputMode="numeric"
          maxLength={5}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => {
            const normalized = normalizeTimeInput(value);
            if (normalized) setValue(normalized);
          }}
          placeholder="Ex: 10:15"
          className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#120F0C] px-3 py-2 text-base text-[#F8F5EF] tabular-nums placeholder:text-[#A89E90]/55 focus:border-[#C99E44] focus:outline-none sm:text-sm"
        />
      </div>
      <button
        type="submit"
        className="inline-flex min-h-[44px] shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-[#C99E44]/40 bg-[#221B15] px-4 py-2 text-xs font-semibold text-[#C99E44] transition-[transform,background-color,color] duration-100 hover:bg-[#C99E44] hover:text-[#14100C] active:scale-[0.98]"
      >
        Adicionar
      </button>
    </form>
  );
});

/* ==========================================================================
   Per-Slot Memoized Card — 0ms response, zero truncation, solid GPU colors
   ========================================================================== */
interface ScheduleSlotCardProps {
  slot: string;
  isBlocked: boolean;
  onToggleSlot: (slot: string) => void;
  onRemoveSlot: (slot: string) => void;
}

const ScheduleSlotCard = memo(function ScheduleSlotCard({
  slot,
  isBlocked,
  onToggleSlot,
  onRemoveSlot,
}: ScheduleSlotCardProps) {
  return (
    <div
      className={`flex min-h-[46px] min-w-0 items-center justify-between gap-2 rounded-xl border px-3 py-2 touch-manipulation transition-[transform,background-color,border-color] duration-100 ${
        isBlocked
          ? 'border-white/[0.08] bg-[#120F0C] text-[#8E8579]'
          : 'border-emerald-500/30 bg-[#14221A] text-[#F8F5EF]'
      }`}
    >
      <button
        type="button"
        onClick={() => onToggleSlot(slot)}
        title={isBlocked ? `Liberar horário ${slot}` : `Bloquear horário ${slot}`}
        aria-pressed={isBlocked}
        className="flex min-h-[30px] min-w-0 flex-1 cursor-pointer touch-manipulation items-center gap-2 text-left active:scale-[0.98]"
      >
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${
            isBlocked ? 'bg-rose-400/75' : 'bg-emerald-400'
          }`}
          aria-hidden="true"
        />
        <span
          className={`whitespace-nowrap text-sm font-semibold tabular-nums ${
            isBlocked ? 'line-through opacity-75' : ''
          }`}
        >
          {slot}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onRemoveSlot(slot)}
        aria-label={`Remover horário ${slot}`}
        className="inline-flex h-7 w-7 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-[#A89E90]/80 transition-[transform,background-color,color] duration-100 hover:bg-rose-500/20 hover:text-rose-300 active:scale-[0.94]"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
});

interface AdminScheduleSlotsGridProps {
  openSlots: string[];
  blockedSlots: string[];
  onToggleSlot: (slot: string) => void;
  onRemoveSlot: (slot: string) => void;
}

const AdminScheduleSlotsGrid = memo(function AdminScheduleSlotsGrid({
  openSlots,
  blockedSlots,
  onToggleSlot,
  onRemoveSlot,
}: AdminScheduleSlotsGridProps) {
  const blockedSet = useMemo(() => new Set(blockedSlots), [blockedSlots]);

  return (
    <div
      data-testid="admin-schedule-slots-grid"
      className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6"
    >
      {openSlots.map((slot) => (
        <ScheduleSlotCard
          key={slot}
          slot={slot}
          isBlocked={blockedSet.has(slot)}
          onToggleSlot={onToggleSlot}
          onRemoveSlot={onRemoveSlot}
        />
      ))}
    </div>
  );
});

/* ==========================================================================
   Memoized Appointments List (Desktop Table + Mobile Stacked Cards)
   ========================================================================== */
interface AdminAppointmentsListProps {
  appointments: Appointment[];
  onStatusChange: (apt: Appointment, nextStatus: AppointmentStatus) => void;
  onEdit: (apt: Appointment) => void;
  onDelete: (apt: Appointment) => void;
}

const AdminAppointmentsList = memo(function AdminAppointmentsList({
  appointments,
  onStatusChange,
  onEdit,
  onDelete,
}: AdminAppointmentsListProps) {
  const buildRowMenuItems = (apt: Appointment): ActionMenuItem[] => {
    const items: ActionMenuItem[] = [];

    if (apt.status !== 'confirmed') {
      items.push({
        id: 'confirm',
        label: 'Confirmar horário',
        icon: <Check className="h-4 w-4" aria-hidden="true" />,
        tone: 'gold',
        onSelect: () => onStatusChange(apt, 'confirmed'),
      });
    }

    if (apt.status !== 'completed') {
      items.push({
        id: 'complete',
        label: 'Marcar como finalizado',
        icon: <CheckCircle2 className="h-4 w-4" aria-hidden="true" />,
        tone: 'emerald',
        onSelect: () => onStatusChange(apt, 'completed'),
      });
    }

    items.push({
      id: 'edit',
      label: 'Editar horário / dados',
      icon: <Edit3 className="h-4 w-4" aria-hidden="true" />,
      onSelect: () => onEdit(apt),
    });

    const waUrl = buildClientContactWhatsAppUrl(apt);
    if (waUrl) {
      items.push({
        id: 'whatsapp',
        label: 'Chamar no WhatsApp',
        icon: <WhatsAppIcon className="h-4 w-4" />,
        tone: 'emerald',
        onSelect: () => openExternalLinkSafely(waUrl),
      });
    }

    if (apt.status !== 'cancelled') {
      items.push({
        id: 'cancel',
        label: 'Cancelar (liberar vaga)',
        icon: <XCircle className="h-4 w-4" aria-hidden="true" />,
        tone: 'danger',
        onSelect: () => onStatusChange(apt, 'cancelled'),
      });
    }

    items.push({
      id: 'delete',
      label: 'Excluir agendamento',
      icon: <Trash2 className="h-4 w-4" aria-hidden="true" />,
      tone: 'danger',
      onSelect: () => onDelete(apt),
    });

    return items;
  };

  return (
    <>
      {/* Desktop Structured Table */}
      <div className="mt-4 hidden overflow-x-auto sm:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/[0.08] text-xs font-medium text-[#A89E90]">
              <th className="py-2.5 pr-4">Horário</th>
              <th className="py-2.5 pr-4">Cliente</th>
              <th className="py-2.5 pr-4">Corte / Serviço</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {appointments.map((apt) => {
              const badge = STATUS_BADGE_MAP[apt.status];
              return (
                <tr key={apt.id} className="hover:bg-[#201A15]">
                  <td className="py-3.5 pr-4 align-middle">
                    <span className="inline-flex items-center whitespace-nowrap rounded-lg border border-[#C99E44]/30 bg-[#120F0C] px-2.5 py-1 text-sm font-semibold text-[#C99E44] tabular-nums">
                      {apt.time}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 align-middle">
                    <p className="font-semibold text-[#F8F5EF]">{apt.clientName}</p>
                    {apt.clientPhone && (
                      <p className="text-xs text-[#A89E90] tabular-nums">{apt.clientPhone}</p>
                    )}
                    {apt.notes && (
                      <p className="mt-0.5 max-w-xs truncate text-xs text-[#A89E90]/85">
                        Obs.: {apt.notes}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 pr-4 align-middle text-[#F8F5EF]/95">
                    {apt.serviceName}
                  </td>
                  <td className="py-3.5 pr-4 align-middle">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td className="py-3.5 align-middle text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      {apt.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => onStatusChange(apt, 'confirmed')}
                          className="inline-flex min-h-[40px] cursor-pointer touch-manipulation items-center gap-1.5 rounded-xl bg-[#C99E44] px-3.5 py-2 text-xs font-semibold text-[#14100C] transition-[transform,background-color] duration-150 hover:bg-[#D9B05B] active:scale-[0.98]"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Confirmar</span>
                        </button>
                      )}
                      {apt.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => onStatusChange(apt, 'completed')}
                          className="inline-flex min-h-[40px] cursor-pointer touch-manipulation items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition-[transform,background-color] duration-150 hover:bg-emerald-500/25 active:scale-[0.98]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Finalizar</span>
                        </button>
                      )}
                      <ActionMenuPortal
                        ariaLabel={`Mais ações para ${apt.clientName}`}
                        items={buildRowMenuItems(apt)}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards (< 640px) with ⋮ Portal Menu top-right */}
      <div className="mt-4 space-y-2.5 sm:hidden">
        {appointments.map((apt) => {
          const badge = STATUS_BADGE_MAP[apt.status];
          return (
            <article
              key={apt.id}
              className="rounded-2xl border border-white/[0.08] bg-[#120F0C] p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="inline-flex items-center whitespace-nowrap rounded-lg border border-[#C99E44]/30 bg-[#181411] px-2.5 py-1 text-sm font-semibold text-[#C99E44] tabular-nums">
                    {apt.time}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <ActionMenuPortal
                  ariaLabel={`Mais ações para ${apt.clientName}`}
                  items={buildRowMenuItems(apt)}
                />
              </div>

              <div className="mt-2.5 min-w-0">
                <p className="text-base font-semibold text-[#F8F5EF] break-words">
                  {apt.clientName}
                </p>
                <p className="mt-0.5 text-sm text-[#C99E44]">{apt.serviceName}</p>
                {apt.clientPhone && (
                  <p className="mt-1 text-xs text-[#A89E90] tabular-nums">{apt.clientPhone}</p>
                )}
                {apt.notes && (
                  <p className="mt-1.5 rounded-lg border border-white/[0.06] bg-[#181411] px-2.5 py-1.5 text-xs text-[#A89E90] break-words">
                    Obs.: {apt.notes}
                  </p>
                )}
              </div>

              {(apt.status === 'pending' || apt.status === 'confirmed') && (
                <div className="mt-3 flex gap-2 border-t border-white/[0.06] pt-3">
                  {apt.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => onStatusChange(apt, 'confirmed')}
                      className="flex min-h-[44px] flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl bg-[#C99E44] px-3 py-2 text-xs font-semibold text-[#14100C] transition-[transform,background-color] duration-150 active:scale-[0.98]"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Confirmar</span>
                    </button>
                  )}
                  {apt.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => onStatusChange(apt, 'completed')}
                      className="flex min-h-[44px] flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 transition-[transform,background-color] duration-150 active:scale-[0.98]"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Finalizar Atendimento</span>
                    </button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
});

/* ==========================================================================
   Main Barber Admin Panel ("Área do Barbeiro") — @portal-app Native SaaS
   ========================================================================== */
export function BarberAdminPanel({
  isOpen,
  user,
  pwa,
  onClosePanel,
}: BarberAdminPanelProps) {
  const businessDays = useMemo(() => getUpcomingBusinessDays(14), []);
  const [activeTab, setActiveTab] = useState<AdminTab>('agenda');
  const [selectedDate, setSelectedDate] = useState<string>(
    () => businessDays[0]?.dateKey ?? ''
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [services, setServices] = useState<BarberService[]>(() => getDefaultServiceItems());
  const [schedule, setSchedule] = useState<DaySchedule>(() =>
    createDefaultDaySchedule(businessDays[0]?.dateKey ?? '')
  );
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // Refs for 0ms optimistic schedule updates without stale closures or re-rendering siblings
  const scheduleRef = useRef<DaySchedule>(schedule);
  scheduleRef.current = schedule;
  const inFlightScheduleWritesRef = useRef(0);

  // Schedule interval selector
  const [gridInterval, setGridInterval] = useState<string>('30');

  // Services management state
  const [newServiceName, setNewServiceName] = useState('');
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editingServiceName, setEditingServiceName] = useState('');
  const [busyServiceAction, setBusyServiceAction] = useState(false);

  // Manual / Edit appointment modal state
  const [aptModalOpen, setAptModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);

  // Toast feedback (z-[70])
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Lock background page body scroll while panel is open; restore cleanly on unmount
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (aptModalOpen) {
          setAptModalOpen(false);
        } else {
          onClosePanel();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, aptModalOpen, onClosePanel]);

  // Real-time subscriptions when open & authenticated
  useEffect(() => {
    if (!isOpen) return;
    return subscribeServices((items) => setServices(items));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !selectedDate) return;
    inFlightScheduleWritesRef.current = 0;
    return subscribeDaySchedule(selectedDate, (daySched) => {
      // Avoid overwriting fresher optimistic taps while background writes are in flight
      if (inFlightScheduleWritesRef.current === 0 || daySched.date !== scheduleRef.current.date) {
        scheduleRef.current = daySched;
        setSchedule(daySched);
      }
    });
  }, [isOpen, selectedDate]);

  useEffect(() => {
    if (!isOpen || !user || !selectedDate) {
      setAppointments([]);
      return;
    }
    const isOfficialAdmin = isAuthorizedAdminEmail(user.email);
    setPermissionDenied(false);
    return subscribeAppointmentsForDate(
      selectedDate,
      true,
      (rows) => {
        setAppointments(rows);
        setPermissionDenied(false);
      },
      (err) => {
        const errCode =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code?: unknown }).code)
            : '';
        const isPermError =
          errCode === 'permission-denied' ||
          err.message.toLowerCase().includes('missing or insufficient permissions');
        setPermissionDenied(isPermError && !isOfficialAdmin);
        setAppointments([]);
      }
    );
  }, [isOpen, user, selectedDate]);

  const kpis = useMemo(
    () => computeDayKpis(schedule, appointments),
    [schedule, appointments]
  );

  const pendingBannerText = useMemo(
    () => formatPendingAlertText(kpis.pendingCount),
    [kpis.pendingCount]
  );

  const filteredAppointments = useMemo(() => {
    if (statusFilter === 'all') return appointments;
    return appointments.filter((a) => a.status === statusFilter);
  }, [appointments, statusFilter]);

  const dateOptions = useMemo(
    () =>
      businessDays.map((d) => ({
        value: d.dateKey,
        label: `${d.labelBr} (${d.weekdayShort})`,
        sublabel: d.relativeTag ?? undefined,
      })),
    [businessDays]
  );

  const persistOptimisticSchedule = useCallback(
    (previousSchedule: DaySchedule, nextSchedule: DaySchedule, errorMessage: string) => {
      scheduleRef.current = nextSchedule;
      setSchedule(nextSchedule);
      inFlightScheduleWritesRef.current += 1;

      void saveDaySchedule(
        nextSchedule.date,
        nextSchedule.openSlots,
        nextSchedule.blockedSlots
      )
        .catch(() => {
          // Rollback cleanly if Firestore rejects the background write
          if (scheduleRef.current.date === previousSchedule.date) {
            scheduleRef.current = previousSchedule;
            setSchedule(previousSchedule);
          }
          showToast(errorMessage);
        })
        .finally(() => {
          inFlightScheduleWritesRef.current = Math.max(
            0,
            inFlightScheduleWritesRef.current - 1
          );
        });
    },
    [showToast]
  );

  const handleLogout = async () => {
    try {
      await logoutBarber();
      onClosePanel();
    } catch {
      showToast('Não foi possível encerrar a sessão.');
    }
  };

  const handleAddCustomSlot = useCallback(
    (normalized: string) => {
      const previous = scheduleRef.current;
      const next = applyOptimisticAddSlot(previous, normalized);
      if (!next) {
        showToast('Digite um horário válido no formato HH:MM (ex: 10:30).');
        return;
      }
      persistOptimisticSchedule(previous, next, 'Erro ao adicionar horário.');
      showToast(`Horário ${normalized} adicionado.`);
    },
    [persistOptimisticSchedule, showToast]
  );

  const handleGenerateGrid = useCallback(() => {
    const interval = Number(gridInterval) as SlotIntervalMinutes;
    const previous = scheduleRef.current;
    const next = applyOptimisticGenerateGrid(previous, interval);
    persistOptimisticSchedule(previous, next, 'Erro ao gerar grade do dia.');
    showToast(`Grade das 09:00 às 19:00 (${interval} min) gerada.`);
  }, [gridInterval, persistOptimisticSchedule, showToast]);

  const handleToggleSlot = useCallback(
    (timeStr: string) => {
      const previous = scheduleRef.current;
      const { nextSchedule, wasBlocked } = applyOptimisticToggleSlot(previous, timeStr);
      persistOptimisticSchedule(
        previous,
        nextSchedule,
        'Sem permissão para atualizar horários.'
      );
      showToast(
        wasBlocked
          ? `Horário ${timeStr} liberado.`
          : `Horário ${timeStr} bloqueado.`
      );
    },
    [persistOptimisticSchedule, showToast]
  );

  const handleRemoveSlot = useCallback(
    (timeStr: string) => {
      const previous = scheduleRef.current;
      const nextSchedule = applyOptimisticRemoveSlot(previous, timeStr);
      persistOptimisticSchedule(
        previous,
        nextSchedule,
        'Não foi possível remover o horário.'
      );
      showToast(`Horário ${timeStr} removido.`);
    },
    [persistOptimisticSchedule, showToast]
  );

  const handleStatusChange = useCallback(
    async (apt: Appointment, nextStatus: AppointmentStatus) => {
      try {
        await updateAppointment(apt, { status: nextStatus });
        const labels: Record<AppointmentStatus, string> = {
          confirmed: `Agendamento de ${apt.clientName} confirmado.`,
          completed: `Atendimento de ${apt.clientName} finalizado.`,
          cancelled: `Agendamento cancelado e horário ${apt.time} liberado.`,
          pending: `Agendamento marcado como pendente.`,
        };
        showToast(labels[nextStatus]);
      } catch {
        showToast('Não foi possível atualizar o status.');
      }
    },
    [showToast]
  );

  const handleDeleteAppointment = useCallback(
    async (apt: Appointment) => {
      try {
        await deleteAppointment(apt);
        showToast(`Agendamento excluído e horário ${apt.time} liberado.`);
      } catch {
        showToast('Não foi possível excluir o agendamento.');
      }
    },
    [showToast]
  );

  const handleEditAppointment = useCallback((apt: Appointment) => {
    setEditingAppointment(apt);
    setAptModalOpen(true);
  }, []);

  // Services CRUD handlers
  const handleAddService = async (e: FormEvent) => {
    e.preventDefault();
    const clean = newServiceName.trim();
    if (clean.length < 2) {
      showToast('Digite o nome do corte ou serviço.');
      return;
    }
    setBusyServiceAction(true);
    try {
      await seedDefaultServicesIfNeeded(services);
      const nextOrder =
        services.reduce((max, s) => Math.max(max, s.order), -1) + 1;
      await saveServiceItem({ name: clean, order: nextOrder, active: true });
      setNewServiceName('');
      showToast(`Serviço "${clean}" adicionado.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao salvar serviço.');
    } finally {
      setBusyServiceAction(false);
    }
  };

  const handleSaveServiceEdit = async (svc: BarberService) => {
    const clean = editingServiceName.trim();
    if (clean.length < 2) {
      showToast('Informe pelo menos 2 caracteres.');
      return;
    }
    setBusyServiceAction(true);
    try {
      await seedDefaultServicesIfNeeded(services);
      await saveServiceItem({
        id: svc.id,
        name: clean,
        order: svc.order,
        active: svc.active,
      });
      setEditingServiceId(null);
      setEditingServiceName('');
      showToast('Serviço atualizado.');
    } catch {
      showToast('Erro ao atualizar serviço.');
    } finally {
      setBusyServiceAction(false);
    }
  };

  const handleToggleServiceActive = async (svc: BarberService) => {
    try {
      await seedDefaultServicesIfNeeded(services);
      await saveServiceItem({
        id: svc.id,
        name: svc.name,
        order: svc.order,
        active: !svc.active,
      });
      showToast(
        svc.active
          ? `"${svc.name}" ocultado dos clientes.`
          : `"${svc.name}" ativado para agendamento.`
      );
    } catch {
      showToast('Erro ao atualizar serviço.');
    }
  };

  const handleDeleteService = async (svc: BarberService) => {
    try {
      await seedDefaultServicesIfNeeded(services);
      await deleteServiceItem(svc.id);
      showToast(`Serviço "${svc.name}" removido.`);
    } catch {
      showToast('Erro ao remover serviço.');
    }
  };

  if (!isOpen || !user) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Painel Administrativo — Área do Barbeiro"
      data-testid="barber-admin-panel"
      className="fixed inset-0 z-[60] h-[100dvh] min-h-[100dvh] overflow-y-auto overscroll-contain bg-[#0F0D0B] text-[#F8F5EF]"
    >
      {/* Sticky Native-App SaaS Header (z-30, safe-area-inset-top, zero title truncation) */}
      <header
        className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#181411]"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="mx-auto max-w-6xl px-3 sm:px-6 lg:px-8">
          {/* Row 1: Logo + Full Unclipped Title + Compact Actions */}
          <div className="flex items-center justify-between gap-2 py-2.5 sm:py-3">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <span className="block h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#C99E44]/55 bg-[#0F0D0B]">
                <img
                  src={BRAND.logoSrc}
                  alt="Brasão Barbearia Maciano"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </span>
              <div className="min-w-0">
                <h1 className="font-display whitespace-nowrap text-[15px] font-bold leading-tight text-[#F8F5EF] sm:text-lg">
                  Área do Barbeiro
                </h1>
                <p className="hidden truncate text-xs text-[#A89E90] sm:block">
                  {user.displayName || user.email}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={onClosePanel}
                aria-label="Voltar ao Site"
                title="Voltar ao Site"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#120F0C] text-xs font-medium text-[#F8F5EF] transition-[transform,border-color,color] duration-150 hover:border-[#C99E44]/60 hover:text-[#C99E44] active:scale-[0.97] sm:h-10 sm:w-auto sm:px-3.5 sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Voltar ao Site</span>
              </button>

              <BarberInstallButton pwa={pwa} variant="header" />

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sair da Área do Barbeiro"
                title="Sair"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-950/35 text-xs font-medium text-rose-200 transition-[transform,border-color,background-color] duration-150 hover:border-rose-400/50 hover:bg-rose-950/60 active:scale-[0.97] sm:h-10 sm:w-auto sm:px-3.5 sm:text-sm"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          </div>

          {/* Row 2: Native-App Segmented Control */}
          <div className="pb-2.5 sm:pb-3">
            <div
              role="tablist"
              aria-label="Seções do painel"
              className="grid grid-cols-2 gap-1 rounded-2xl border border-white/[0.08] bg-[#120F0C] p-1 sm:max-w-md"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'agenda'}
                onClick={() => setActiveTab('agenda')}
                className={`inline-flex min-h-[42px] min-w-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs transition-[transform,background-color,color] duration-150 active:scale-[0.98] sm:gap-2 sm:px-4 sm:text-sm ${
                  activeTab === 'agenda'
                    ? 'bg-[#C99E44] font-semibold text-[#14100C]'
                    : 'font-medium text-[#A89E90] hover:text-[#F8F5EF]'
                }`}
              >
                <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Agenda do Dia</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'services'}
                onClick={() => setActiveTab('services')}
                className={`inline-flex min-h-[42px] min-w-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs transition-[transform,background-color,color] duration-150 active:scale-[0.98] sm:gap-2 sm:px-4 sm:text-sm ${
                  activeTab === 'services'
                    ? 'bg-[#C99E44] font-semibold text-[#14100C]'
                    : 'font-medium text-[#A89E90] hover:text-[#F8F5EF]'
                }`}
              >
                <Scissors className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Cortes e Serviços</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content inside Single Scroll Container */}
      <main className="overflow-x-clip">
        <div className="mx-auto max-w-6xl space-y-4 px-3 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:space-y-5 sm:px-6 sm:pt-6 lg:px-8">
          {permissionDenied && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-rose-500/35 bg-rose-950/50 p-4 text-sm text-rose-200"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-semibold text-rose-100">Conta sem permissão administrativa</p>
                <p className="mt-0.5 text-xs leading-relaxed text-rose-200/90">
                  O e-mail <span className="font-medium">{user.email}</span> não está autorizado a
                  gerenciar a agenda da {BRAND.name}. Clique em <strong>Sair</strong> e entre com a
                  conta oficial do barbeiro.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'agenda' ? (
            <>
              {/* Conditional Pending Alert Banner (ONLY when pendingCount > 0) */}
              {pendingBannerText && (
                <div
                  role="status"
                  className="flex flex-col gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/12 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
                      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="min-w-0 text-sm font-medium text-amber-200 tabular-nums">
                      {pendingBannerText}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('pending')}
                    className="inline-flex min-h-[42px] shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-amber-300/40 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition-[transform,background-color] duration-150 hover:bg-amber-400/25 active:scale-[0.98]"
                  >
                    Ver pendentes
                  </button>
                </div>
              )}

              {/* 4 Compact SaaS KPI Cards (Inter + tabular-nums, tight mobile first fold) */}
              <section
                aria-label="Resumo do dia"
                className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4"
              >
                <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#181411] p-3.5 sm:p-5">
                  <p className="text-xs font-medium text-[#A89E90]">Disponíveis</p>
                  <p className="mt-1.5 text-2xl font-semibold text-[#C99E44] tabular-nums sm:text-3xl">
                    {kpis.availableCount}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#A89E90]/80 tabular-nums">
                    {formatDateBr(selectedDate)}
                  </p>
                </div>

                <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#181411] p-3.5 sm:p-5">
                  <p className="text-xs font-medium text-[#A89E90]">Confirmados</p>
                  <p className="mt-1.5 text-2xl font-semibold text-[#F8F5EF] tabular-nums sm:text-3xl">
                    {kpis.confirmedCount}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#A89E90]/80">Na cadeira</p>
                </div>

                <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#181411] p-3.5 sm:p-5">
                  <p className="text-xs font-medium text-[#A89E90]">Pendentes</p>
                  <p
                    className={`mt-1.5 text-2xl font-semibold tabular-nums sm:text-3xl ${
                      kpis.pendingCount > 0 ? 'text-amber-300' : 'text-[#F8F5EF]'
                    }`}
                  >
                    {kpis.pendingCount}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#A89E90]/80">Aguardando</p>
                </div>

                <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#181411] p-3.5 sm:p-5">
                  <p className="text-xs font-medium text-[#A89E90]">Finalizados</p>
                  <p className="mt-1.5 text-2xl font-semibold text-emerald-300 tabular-nums sm:text-3xl">
                    {kpis.completedCount}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#A89E90]/80">Concluídos</p>
                </div>
              </section>

              {/* Date Selector + 4 Responsive Shortcuts (grid-cols-4 mobile) + Manual Booking CTA */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#181411] p-3.5 sm:p-5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:flex-row sm:items-end">
                    <div className="w-full min-w-0 sm:w-64">
                      <CustomSelect
                        id="admin-date-select"
                        label="Data da Agenda"
                        value={selectedDate}
                        options={dateOptions}
                        onChange={(val) => {
                          setSelectedDate(val);
                          setStatusFilter('all');
                        }}
                      />
                    </div>

                    <div className="grid min-w-0 grid-cols-4 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
                      {businessDays.slice(0, 4).map((day) => {
                        const isSelected = day.dateKey === selectedDate;
                        const shortMobileLabel = day.relativeTag ?? day.labelBr.slice(0, 5);
                        const fullDesktopLabel =
                          day.relativeTag ?? `${day.labelBr.slice(0, 5)} (${day.weekdayShort})`;
                        return (
                          <button
                            key={day.dateKey}
                            type="button"
                            onClick={() => {
                              setSelectedDate(day.dateKey);
                              setStatusFilter('all');
                            }}
                            className={`flex min-h-[42px] min-w-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl border px-1.5 py-2 text-xs font-medium whitespace-nowrap tabular-nums transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.98] sm:min-h-[44px] sm:px-3 ${
                              isSelected
                                ? 'border-[#C99E44] bg-[#C99E44]/15 text-[#C99E44]'
                                : 'border-white/[0.08] bg-[#120F0C] text-[#A89E90] hover:border-[#C99E44]/45 hover:text-[#F8F5EF]'
                            }`}
                          >
                            <span className="sm:hidden">{shortMobileLabel}</span>
                            <span className="hidden sm:inline">{fullDesktopLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingAppointment(null);
                      setAptModalOpen(true);
                    }}
                    className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-[#C99E44] px-4 py-2.5 text-sm font-semibold text-[#14100C] transition-[transform,background-color] duration-150 hover:bg-[#D9B05B] active:scale-[0.98] lg:w-auto"
                  >
                    <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Novo Agendamento</span>
                  </button>
                </div>
              </section>

              {/* Schedule Slots Management (0ms optimistic updates, isolated input, 2-col mobile) */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#181411] p-3.5 sm:p-5">
                <div className="flex flex-col gap-3.5 border-b border-white/[0.08] pb-4 lg:flex-row lg:items-end lg:justify-between">
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#F8F5EF] sm:text-lg">
                      Grade de Horários —{' '}
                      <span className="text-[#C99E44] tabular-nums">
                        {formatDateBr(selectedDate)}
                      </span>
                    </h2>
                    <p className="mt-0.5 text-xs text-[#A89E90]">
                      Toque em um horário para bloquear ou liberar instantaneamente.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:flex sm:items-end">
                    {/* Isolated custom slot input — zero re-renders on grid while typing */}
                    <CustomSlotForm
                      onAddSlot={handleAddCustomSlot}
                      onInvalidInput={showToast}
                    />

                    {/* Quick day grid generator */}
                    <div className="flex min-w-0 items-end gap-2">
                      <div className="min-w-0 flex-1 sm:w-44 sm:flex-none">
                        <CustomSelect
                          id="admin-grid-interval"
                          label="Gerar grade (09h–19h)"
                          value={gridInterval}
                          options={INTERVAL_OPTIONS}
                          onChange={setGridInterval}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleGenerateGrid}
                        className="inline-flex min-h-[44px] shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#120F0C] px-4 py-2 text-xs font-medium text-[#F8F5EF] transition-[transform,border-color,color] duration-150 hover:border-[#C99E44]/65 hover:text-[#C99E44] active:scale-[0.98]"
                      >
                        <LayoutGrid className="h-3.5 w-3.5 text-[#C99E44]" aria-hidden="true" />
                        <span>Gerar</span>
                      </button>
                    </div>
                  </div>
                </div>

                {schedule.openSlots.length > 0 ? (
                  <AdminScheduleSlotsGrid
                    openSlots={schedule.openSlots}
                    blockedSlots={schedule.blockedSlots}
                    onToggleSlot={handleToggleSlot}
                    onRemoveSlot={handleRemoveSlot}
                  />
                ) : (
                  <div className="mt-4 rounded-xl border border-dashed border-white/[0.12] bg-[#120F0C] p-5 text-center text-sm text-[#A89E90]">
                    Nenhum horário configurado para este dia. Use o botão{' '}
                    <strong className="text-[#F8F5EF]">Gerar</strong> ou adicione um horário avulso
                    acima.
                  </div>
                )}
              </section>

              {/* Appointments List (Desktop Table + Mobile Stacked Cards) */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#181411] p-3.5 sm:p-5">
                <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#F8F5EF] sm:text-lg">
                      Agendamentos do Dia
                    </h2>
                    <p className="mt-0.5 text-xs text-[#A89E90] tabular-nums">
                      {appointments.length}{' '}
                      {appointments.length === 1 ? 'registro' : 'registros'} em{' '}
                      {formatDateBr(selectedDate)}
                    </p>
                  </div>

                  {/* Filter buttons */}
                  <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
                    {(
                      [
                        { id: 'all', label: 'Todos' },
                        { id: 'pending', label: 'Pendentes' },
                        { id: 'confirmed', label: 'Confirmados' },
                        { id: 'completed', label: 'Finalizados' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setStatusFilter(f.id)}
                        className={`min-h-[40px] cursor-pointer touch-manipulation rounded-xl border px-3 py-1.5 text-xs font-medium transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.98] sm:min-h-[42px] ${
                          statusFilter === f.id
                            ? 'border-[#C99E44] bg-[#C99E44]/15 text-[#C99E44]'
                            : 'border-white/[0.08] bg-[#120F0C] text-[#A89E90] hover:text-[#F8F5EF]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredAppointments.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-white/[0.12] bg-[#120F0C] px-4 py-8 text-center">
                    <Clock className="mx-auto h-6 w-6 text-[#C99E44]/70" aria-hidden="true" />
                    <p className="mt-2 text-sm font-medium text-[#F8F5EF]">
                      Nenhum agendamento encontrado neste filtro.
                    </p>
                    <p className="mt-1 text-xs text-[#A89E90]">
                      Novas solicitações de clientes aparecem aqui automaticamente em tempo real.
                    </p>
                  </div>
                ) : (
                  <AdminAppointmentsList
                    appointments={filteredAppointments}
                    onStatusChange={handleStatusChange}
                    onEdit={handleEditAppointment}
                    onDelete={handleDeleteAppointment}
                  />
                )}
              </section>
            </>
          ) : (
            /* Cuts & Services Manager Tab */
            <section className="rounded-2xl border border-white/[0.08] bg-[#181411] p-3.5 sm:p-6">
              <div className="border-b border-white/[0.08] pb-4">
                <h2 className="text-base font-semibold text-[#F8F5EF] sm:text-lg">
                  Catálogo de Cortes e Serviços
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#A89E90] sm:text-sm">
                  Os serviços ativos abaixo aparecem automaticamente no seletor do cliente ao
                  agendar horário.
                </p>
              </div>

              <form
                onSubmit={handleAddService}
                className="mt-4 flex flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="text"
                  maxLength={60}
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  placeholder="Ex.: Corte + Barba + Pigmentação"
                  aria-label="Nome do novo corte ou serviço"
                  className="min-h-[44px] flex-1 rounded-xl border border-white/[0.1] bg-[#120F0C] px-3.5 py-2.5 text-base text-[#F8F5EF] placeholder:text-[#A89E90]/55 focus:border-[#C99E44] focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={busyServiceAction}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-[#C99E44] px-5 py-2.5 text-sm font-semibold text-[#14100C] transition-[transform,background-color] duration-150 hover:bg-[#D9B05B] active:scale-[0.98] disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Adicionar Serviço</span>
                </button>
              </form>

              <ul className="mt-4 divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-[#120F0C]">
                {services.map((svc) => {
                  const isEditing = editingServiceId === svc.id;
                  return (
                    <li
                      key={svc.id}
                      className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      {isEditing ? (
                        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                          <input
                            type="text"
                            maxLength={60}
                            value={editingServiceName}
                            onChange={(e) => setEditingServiceName(e.target.value)}
                            aria-label="Editar nome do serviço"
                            className="min-h-[44px] flex-1 rounded-xl border border-[#C99E44] bg-[#181411] px-3 py-2 text-base text-[#F8F5EF] focus:outline-none sm:text-sm"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveServiceEdit(svc)}
                              disabled={busyServiceAction}
                              className="inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center rounded-xl bg-[#C99E44] px-4 py-2 text-xs font-semibold text-[#14100C] active:scale-[0.98]"
                            >
                              Salvar
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingServiceId(null);
                                setEditingServiceName('');
                              }}
                              className="inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center rounded-xl border border-white/[0.1] bg-[#181411] px-4 py-2 text-xs font-medium text-[#A89E90] active:scale-[0.98]"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                                svc.active ? 'bg-emerald-400' : 'bg-[#A89E90]/40'
                              }`}
                              aria-hidden="true"
                            />
                            <span
                              className={`truncate text-sm font-medium ${
                                svc.active
                                  ? 'text-[#F8F5EF]'
                                  : 'text-[#A89E90] line-through'
                              }`}
                            >
                              {svc.name}
                            </span>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleServiceActive(svc)}
                              className="inline-flex min-h-[42px] cursor-pointer touch-manipulation items-center rounded-xl border border-white/[0.1] bg-[#181411] px-3.5 py-2 text-xs font-medium text-[#A89E90] transition-[transform,border-color,color] duration-150 hover:border-[#C99E44]/55 hover:text-[#F8F5EF] active:scale-[0.98]"
                            >
                              {svc.active ? 'Ocultar' : 'Ativar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingServiceId(svc.id);
                                setEditingServiceName(svc.name);
                              }}
                              aria-label={`Editar ${svc.name}`}
                              className="inline-flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-white/[0.1] bg-[#181411] text-[#A89E90] transition-[transform,border-color,color] duration-150 hover:border-[#C99E44]/55 hover:text-[#C99E44] active:scale-[0.96]"
                            >
                              <Edit3 className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteService(svc)}
                              aria-label={`Remover ${svc.name}`}
                              className="inline-flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-rose-500/20 bg-rose-950/30 text-rose-300 transition-[transform,border-color,background-color] duration-150 hover:border-rose-400/50 hover:bg-rose-950/60 active:scale-[0.96]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      </main>

      {/* Manual / Edit Appointment Modal */}
      {aptModalOpen && (
        <ManualAppointmentModal
          appointment={editingAppointment}
          defaultDate={selectedDate}
          businessDays={businessDays}
          services={services}
          onClose={() => {
            setAptModalOpen(false);
            setEditingAppointment(null);
          }}
          onSaved={(msg) => {
            setAptModalOpen(false);
            setEditingAppointment(null);
            showToast(msg);
          }}
        />
      )}

      {/* Non-intrusive Toast Notification (z-[70]) */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-4 z-[70] mx-auto flex max-w-sm items-center justify-center gap-2 rounded-xl border border-[#C99E44]/35 bg-[#1E1914] px-4 py-3 text-center text-sm font-medium text-[#F8F5EF] sm:left-auto"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C99E44]" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

interface ManualAppointmentModalProps {
  appointment: Appointment | null;
  defaultDate: string;
  businessDays: ReturnType<typeof getUpcomingBusinessDays>;
  services: BarberService[];
  onClose: () => void;
  onSaved: (message: string) => void;
}

function ManualAppointmentModal({
  appointment,
  defaultDate,
  businessDays,
  services,
  onClose,
  onSaved,
}: ManualAppointmentModalProps) {
  const isEdit = Boolean(appointment);
  const [clientName, setClientName] = useState(appointment?.clientName ?? '');
  const [clientPhone, setClientPhone] = useState(appointment?.clientPhone ?? '');
  const [serviceName, setServiceName] = useState(
    appointment?.serviceName ?? services[0]?.name ?? 'Corte Social'
  );
  const [date, setDate] = useState(appointment?.date ?? defaultDate);
  const [timeInput, setTimeInput] = useState(appointment?.time ?? '09:00');
  const [status, setStatus] = useState<AppointmentStatus>(
    appointment?.status ?? 'confirmed'
  );
  const [notes, setNotes] = useState(appointment?.notes ?? '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const serviceOptions = useMemo(() => {
    const names = Array.from(
      new Set([...services.map((s) => s.name), serviceName].filter(Boolean))
    );
    return names.map((name) => ({ value: name, label: name }));
  }, [services, serviceName]);

  const dateOptions = useMemo(() => {
    const base = businessDays.map((d) => ({
      value: d.dateKey,
      label: `${d.labelBr} (${d.weekdayShort})`,
      sublabel: d.relativeTag ?? undefined,
    }));
    if (date && !base.some((b) => b.value === date)) {
      base.unshift({ value: date, label: formatDateBr(date), sublabel: undefined });
    }
    return base;
  }, [businessDays, date]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const normalizedTime = normalizeTimeInput(timeInput);
    if (!normalizedTime) {
      setErrorMsg('Informe um horário válido no formato HH:MM (ex: 14:30).');
      return;
    }

    if (clientName.trim().length < 2) {
      setErrorMsg('Informe o nome completo do cliente.');
      return;
    }

    setSaving(true);
    try {
      if (appointment) {
        await updateAppointment(appointment, {
          clientName: clientName.trim(),
          clientPhone: clientPhone.trim(),
          serviceName,
          date,
          time: normalizedTime,
          status,
          notes: notes.trim(),
        });
        onSaved('Agendamento atualizado com sucesso.');
      } else {
        await createAppointment({
          clientName: clientName.trim(),
          clientPhone: clientPhone.trim(),
          serviceName,
          date,
          time: normalizedTime,
          status,
          notes: notes.trim(),
          source: 'barber',
        });
        onSaved(`Agendamento das ${normalizedTime} registrado.`);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível salvar o agendamento.'
      );
    } finally {
      setSaving(false);
    }
  };

  const [visualState, setVisualState] = useState<'open' | 'closed'>('closed');
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setVisualState('open');
      });
    });
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const requestAnimatedClose = useCallback(() => {
    setVisualState('closed');
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, 150);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[65] flex items-end justify-center sm:items-center sm:p-4">
      <div
        onClick={requestAnimatedClose}
        data-state={visualState}
        aria-hidden="true"
        className={`modal-backdrop fixed inset-0 bg-[#0B0907]/75 ${
          visualState === 'open' ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="manual-apt-title"
        data-state={visualState}
        className={`modal-sheet-card relative z-10 flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[24px] border-t border-x border-white/[0.1] bg-[#181411] sm:rounded-2xl sm:border ${
          visualState === 'open'
            ? 'translate-y-0 opacity-100 sm:scale-100'
            : 'translate-y-full opacity-100 sm:translate-y-0 sm:scale-[0.98] sm:opacity-0'
        }`}
      >
        <div
          className="flex shrink-0 justify-center bg-[#1E1914] pt-2.5 pb-0.5 sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1 w-10 rounded-full bg-[#C99E44]/30" />
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#1E1914] px-5 py-4">
          <h3 id="manual-apt-title" className="min-w-0 truncate text-base font-semibold text-[#F8F5EF] sm:text-lg">
            {isEdit ? 'Editar Agendamento' : 'Novo Agendamento Manual'}
          </h3>
          <button
            type="button"
            onClick={requestAnimatedClose}
            aria-label="Fechar formulário de agendamento"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/[0.1] bg-[#181411] text-[#A89E90] transition-[transform,border-color,color] duration-150 hover:border-[#C99E44]/65 hover:text-[#F8F5EF] active:scale-[0.95]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-4 px-5 py-4">
            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/35 bg-rose-950/60 px-3.5 py-2.5 text-sm text-rose-200"
              >
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="manual-client-name"
                  className="mb-1.5 block text-xs font-medium text-[#A89E90]"
                >
                  Nome do cliente
                </label>
                <input
                  id="manual-client-name"
                  type="text"
                  required
                  maxLength={100}
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Nome completo"
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#120F0C] px-3.5 py-2.5 text-base text-[#F8F5EF] placeholder:text-[#A89E90]/55 focus:border-[#C99E44] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="manual-client-phone"
                  className="mb-1.5 block text-xs font-medium text-[#A89E90]"
                >
                  WhatsApp (opcional)
                </label>
                <input
                  id="manual-client-phone"
                  type="tel"
                  inputMode="tel"
                  maxLength={20}
                  value={clientPhone}
                  onChange={(e) => setClientPhone(formatBrazilianPhone(e.target.value))}
                  placeholder="(81) 99999-9999"
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#120F0C] px-3.5 py-2.5 text-base text-[#F8F5EF] tabular-nums placeholder:text-[#A89E90]/55 focus:border-[#C99E44] focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <CustomSelect
                id="manual-service"
                label="Corte / Serviço"
                value={serviceName}
                options={serviceOptions}
                onChange={setServiceName}
              />

              <CustomSelect
                id="manual-date"
                label="Data"
                value={date}
                options={dateOptions}
                onChange={setDate}
              />
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="manual-time"
                  className="mb-1.5 block text-xs font-medium text-[#A89E90]"
                >
                  Horário (HH:MM)
                </label>
                <input
                  id="manual-time"
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={5}
                  value={timeInput}
                  onChange={(e) => setTimeInput(e.target.value)}
                  onBlur={() => {
                    const normalized = normalizeTimeInput(timeInput);
                    if (normalized) setTimeInput(normalized);
                  }}
                  placeholder="14:30"
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#120F0C] px-3.5 py-2.5 text-base text-[#F8F5EF] tabular-nums placeholder:text-[#A89E90]/55 focus:border-[#C99E44] focus:outline-none sm:text-sm"
                />
              </div>

              <CustomSelect
                id="manual-status"
                label="Status"
                value={status}
                options={STATUS_FORM_OPTIONS}
                onChange={(val) => setStatus(val as AppointmentStatus)}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="manual-notes"
                className="mb-1.5 block text-xs font-medium text-[#A89E90]"
              >
                Observações
              </label>
              <textarea
                id="manual-notes"
                rows={2}
                maxLength={300}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detalhes do corte ou preferência do cliente"
                className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#120F0C] px-3.5 py-2.5 text-base text-[#F8F5EF] placeholder:text-[#A89E90]/55 focus:border-[#C99E44] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="flex shrink-0 gap-2.5 border-t border-white/[0.08] bg-[#120F0C] px-5 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={requestAnimatedClose}
              className="flex min-h-[44px] flex-1 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-white/[0.1] bg-[#181411] px-4 py-2.5 text-sm font-medium text-[#F8F5EF] active:scale-[0.98]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex min-h-[44px] flex-1 cursor-pointer touch-manipulation items-center justify-center rounded-xl bg-[#C99E44] px-4 py-2.5 text-sm font-semibold text-[#14100C] hover:bg-[#D9B05B] active:scale-[0.98] disabled:opacity-50"
            >
              {saving ? 'Salvando...' : isEdit ? 'Salvar Alterações' : 'Confirmar Registro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
