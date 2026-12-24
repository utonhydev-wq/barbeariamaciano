import { CalendarDays, CheckCircle2, Clock } from 'lucide-react';
import { type FormEvent, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BRAND, buildWhatsAppUrl } from '../data/siteData';
import {
  createAppointment,
  getDefaultServiceItems,
  subscribeDaySchedule,
  subscribeServices,
} from '../services/bookingService';
import type { BarberService, DaySchedule } from '../types/booking';
import {
  buildBookingWhatsAppUrl,
  createDefaultDaySchedule,
  formatBrazilianPhone,
  formatDateBr,
  getSelectableSlotsForClient,
  getUpcomingBusinessDays,
} from '../utils/bookingUtils';
import { CustomSelect } from './CustomSelect';
import { CloseIcon, WhatsAppIcon } from './Icons';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SubmittedSummary {
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  whatsappUrl: string;
}

const CLOSE_UNMOUNT_MS = 160;

interface BookingSlotsGridProps {
  slots: string[];
  selectedTime: string;
  onSelectTime: (slot: string) => void;
}

const BookingSlotsGrid = memo(function BookingSlotsGrid({
  slots,
  selectedTime,
  onSelectTime,
}: BookingSlotsGridProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Horários disponíveis"
      data-testid="booking-slots-grid"
      className="grid grid-cols-3 gap-2 sm:grid-cols-4"
    >
      {slots.map((slot) => {
        const active = selectedTime === slot;
        return (
          <button
            key={slot}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelectTime(slot)}
            className={`flex min-h-[44px] min-w-0 cursor-pointer items-center justify-center rounded-xl border px-2 py-2.5 text-sm font-semibold tabular-nums transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44] ${
              active
                ? 'border-[#C99E44] bg-[#C99E44] text-[#14100C]'
                : 'border-white/[0.09] bg-[#120F0C] text-[#F8F5EF] hover:border-[#C99E44]/50'
            }`}
          >
            {slot}
          </button>
        );
      })}
    </div>
  );
});

export function BookingModal({ isOpen, onClose }: BookingModalProps) {
  const [isRendered, setIsRendered] = useState(false);
  const [visualState, setVisualState] = useState<'open' | 'closed'>('closed');

  const businessDays = useMemo(() => getUpcomingBusinessDays(14), []);
  const [services, setServices] = useState<BarberService[]>(() => getDefaultServiceItems());
  const [selectedDate, setSelectedDate] = useState<string>(() => businessDays[0]?.dateKey ?? '');
  const [schedule, setSchedule] = useState<DaySchedule>(() =>
    createDefaultDaySchedule(businessDays[0]?.dateKey ?? '')
  );

  // Isolated form state inside modal
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [serviceName, setServiceName] = useState<string>(
    () => getDefaultServiceItems()[0]?.name ?? 'Corte Social'
  );
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedSummary | null>(null);

  const closeTimerRef = useRef<number | null>(null);

  // Mount/unmount animation lifecycle (fast & ghost-free)
  useEffect(() => {
    if (isOpen) {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setIsRendered(true);
      setErrorMsg(null);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setVisualState('open');
        });
      });
    } else if (isRendered) {
      setVisualState('closed');
      closeTimerRef.current = window.setTimeout(() => {
        setIsRendered(false);
        setSubmitted(null);
        closeTimerRef.current = null;
      }, CLOSE_UNMOUNT_MS);
    }
  }, [isOpen, isRendered]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Lock body scroll & close on Escape when open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  // Real-time services subscription while open
  useEffect(() => {
    if (!isOpen) return;
    return subscribeServices((items) => {
      const activeItems = items.filter((s) => s.active);
      const list = activeItems.length > 0 ? activeItems : getDefaultServiceItems();
      setServices(list);
      setServiceName((prev) => (list.some((s) => s.name === prev) ? prev : list[0].name));
    });
  }, [isOpen]);

  // Real-time schedule subscription for selected date
  useEffect(() => {
    if (!isOpen || !selectedDate) return;
    return subscribeDaySchedule(selectedDate, (daySched) => {
      setSchedule(daySched);
    });
  }, [isOpen, selectedDate]);

  const selectableSlots = useMemo(
    () => getSelectableSlotsForClient(schedule),
    [schedule]
  );

  // Clear selected time if it is no longer available on the chosen day
  useEffect(() => {
    if (selectedTime && !selectableSlots.includes(selectedTime)) {
      setSelectedTime('');
    }
  }, [selectableSlots, selectedTime]);

  const serviceOptions = useMemo(
    () => services.map((svc) => ({ value: svc.name, label: svc.name })),
    [services]
  );

  const dateOptions = useMemo(
    () =>
      businessDays.map((d) => ({
        value: d.dateKey,
        label: `${d.labelBr} (${d.weekdayShort})`,
        sublabel: d.relativeTag ?? undefined,
      })),
    [businessDays]
  );

  const handleSelectTime = useCallback((slot: string) => {
    setSelectedTime(slot);
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (clientName.trim().length < 2) {
      setErrorMsg('Por favor, informe seu nome completo.');
      return;
    }
    if (!serviceName) {
      setErrorMsg('Escolha o corte ou serviço desejado.');
      return;
    }
    if (!selectedDate) {
      setErrorMsg('Selecione a data do agendamento.');
      return;
    }
    if (!selectedTime) {
      setErrorMsg('Escolha um dos horários disponíveis abaixo.');
      return;
    }

    setSubmitting(true);
    try {
      await createAppointment({
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
        serviceName,
        date: selectedDate,
        time: selectedTime,
        notes: notes.trim(),
        status: 'pending',
        source: 'client',
      });

      const whatsappUrl = buildBookingWhatsAppUrl({
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
        serviceName,
        date: selectedDate,
        time: selectedTime,
        notes: notes.trim(),
      });

      setSubmitted({
        clientName: clientName.trim(),
        serviceName,
        date: selectedDate,
        time: selectedTime,
        whatsappUrl,
      });

      // Open WhatsApp cleanly via anchor element (avoids window.open)
      const anchor = document.createElement('a');
      anchor.href = whatsappUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      setClientName('');
      setClientPhone('');
      setNotes('');
      setSelectedTime('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível registrar seu horário. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isRendered) return null;

  const fallbackWhatsappHref = buildWhatsAppUrl(
    `Olá ${BRAND.instructor}! Gostaria de consultar horários disponíveis para o dia ${formatDateBr(selectedDate)} na ${BRAND.name}.`
  );

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4 ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Solid translucent backdrop — sibling element, fades independently */}
      <div
        onClick={onClose}
        data-state={visualState}
        aria-hidden="true"
        className={`modal-backdrop fixed inset-0 bg-[#0B0907]/75 ${
          visualState === 'open' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Opaque Modal Card (Bottom-sheet on mobile, centered modal on desktop) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        data-testid="booking-modal"
        data-state={visualState}
        className={`modal-sheet-card relative z-10 flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[24px] border-t border-x border-[#C99E44]/20 bg-[#18130F] shadow-2xl shadow-black/80 sm:rounded-2xl sm:border ${
          visualState === 'open'
            ? 'translate-y-0 opacity-100 sm:scale-100'
            : 'translate-y-full opacity-100 sm:translate-y-0 sm:scale-[0.98] sm:opacity-0'
        }`}
      >
        {/* Mobile bottom-sheet handle */}
        <div
          className="flex shrink-0 justify-center bg-[#1E1813] pt-2.5 pb-0.5 sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1 w-10 rounded-full bg-[#C99E44]/30" />
        </div>

        {/* Fixed Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#1E1813] px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#C99E44] uppercase">
              {BRAND.name}
            </p>
            <h2
              id="booking-modal-title"
              className="font-display mt-0.5 text-xl font-bold text-[#F8F5EF] sm:text-2xl"
            >
              Agende seu Corte
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de agendamento"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C99E44]/20 bg-[#1B1612] text-[#A89E90] transition-[transform,border-color,color] duration-150 hover:border-[#C99E44]/65 hover:text-[#F8F5EF] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-6">
              <div className="flex flex-col items-center text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="font-display mt-4 text-2xl font-bold text-[#F8F5EF]">
                  Solicitação Registrada
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A89E90]">
                  Seu pedido ficou como{' '}
                  <span className="font-semibold text-amber-300">pendente de confirmação</span>.
                  Finalize enviando a mensagem pronta no WhatsApp para {BRAND.instructor} confirmar
                  seu horário.
                </p>

                <div className="mt-5 w-full rounded-xl border border-[#C99E44]/20 bg-[#120F0C] p-4 text-left text-sm space-y-2 tabular-nums">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#A89E90]">Cliente</span>
                    <span className="font-medium text-[#F8F5EF]">{submitted.clientName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#A89E90]">Corte / Serviço</span>
                    <span className="font-medium text-[#F8F5EF]">{submitted.serviceName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#A89E90]">Data e Horário</span>
                    <span className="font-semibold text-[#E0B866]">
                      {formatDateBr(submitted.date)} às {submitted.time}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 border-t border-white/[0.08] bg-[#16110D] px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:flex-row">
              <a
                href={submitted.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="booking-whatsapp-confirm-link"
                className="flex min-h-[48px] flex-1 items-center justify-center gap-2.5 rounded-xl bg-[#C99E44] px-5 py-3 text-center text-sm font-semibold text-[#14100C] transition-[transform,background-color] duration-150 hover:bg-[#E0B866] active:scale-[0.98]"
              >
                <WhatsAppIcon className="h-[18px] w-[18px] shrink-0" />
                <span>Abrir WhatsApp para Confirmar</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border border-white/[0.1] bg-[#1E1813] px-5 py-3 text-sm font-medium text-[#F8F5EF] transition-colors duration-150 hover:border-[#C99E44]/55"
              >
                Fechar
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            {/* Single Scrollable Form Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 pb-5 space-y-4">
              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/35 bg-rose-950/60 px-3.5 py-2.5 text-sm text-rose-200"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="booking-client-name"
                    className="mb-1.5 block text-xs font-medium text-[#A89E90]"
                  >
                    Nome completo <span className="text-[#C99E44]">*</span>
                  </label>
                  <input
                    id="booking-client-name"
                    type="text"
                    required
                    maxLength={100}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Seu nome completo"
                    autoComplete="name"
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#120F0C] px-3.5 py-2.5 text-base sm:text-sm text-[#F8F5EF] placeholder:text-[#A89E90]/60 transition-colors duration-150 focus:border-[#C99E44] focus:outline-none"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="booking-client-phone"
                    className="mb-1.5 block text-xs font-medium text-[#A89E90]"
                  >
                    WhatsApp / Telefone
                  </label>
                  <input
                    id="booking-client-phone"
                    type="tel"
                    inputMode="tel"
                    maxLength={20}
                    value={clientPhone}
                    onChange={(e) => setClientPhone(formatBrazilianPhone(e.target.value))}
                    placeholder="(81) 99999-9999"
                    autoComplete="tel"
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#120F0C] px-3.5 py-2.5 text-base sm:text-sm text-[#F8F5EF] tabular-nums placeholder:text-[#A89E90]/60 transition-colors duration-150 focus:border-[#C99E44] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <CustomSelect
                  id="booking-service-select"
                  label="Corte / Serviço"
                  value={serviceName}
                  options={serviceOptions}
                  onChange={setServiceName}
                  placeholder="Escolha o corte"
                />

                <CustomSelect
                  id="booking-date-select"
                  label="Data (Seg a Sáb)"
                  value={selectedDate}
                  options={dateOptions}
                  onChange={(nextDate) => {
                    setSelectedDate(nextDate);
                    setSelectedTime('');
                  }}
                  placeholder="Escolha a data"
                />
              </div>

              {/* Live Available Time Slots Grid */}
              <div>
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[#A89E90]">
                    <Clock className="h-3.5 w-3.5 text-[#C99E44]" aria-hidden="true" />
                    <span>
                      Horários disponíveis —{' '}
                      <strong className="font-semibold text-[#F8F5EF] tabular-nums">
                        {formatDateBr(selectedDate)}
                      </strong>
                    </span>
                  </span>
                  <span className="text-[11px] text-[#A89E90] tabular-nums">
                    {selectableSlots.length}{' '}
                    {selectableSlots.length === 1 ? 'horário livre' : 'horários livres'}
                  </span>
                </div>

                {selectableSlots.length > 0 ? (
                  <BookingSlotsGrid
                    slots={selectableSlots}
                    selectedTime={selectedTime}
                    onSelectTime={handleSelectTime}
                  />
                ) : (
                  <div className="rounded-xl border border-white/[0.09] bg-[#120F0C] p-4 text-center">
                    <CalendarDays
                      className="mx-auto h-6 w-6 text-[#C99E44]/80"
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-sm font-medium text-[#F8F5EF]">
                      Nenhum horário livre restante nesta data.
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#A89E90]">
                      Escolha outro dia no seletor acima ou fale direto com {BRAND.instructor} no
                      WhatsApp para verificar encaixes.
                    </p>
                    <a
                      href={fallbackWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#C99E44]/40 bg-[#1B1612] px-4 py-2 text-xs font-semibold text-[#E0B866] transition-colors duration-150 hover:border-[#C99E44] hover:bg-[#C99E44] hover:text-[#14100C]"
                    >
                      <WhatsAppIcon className="h-4 w-4 shrink-0" />
                      <span>Consultar encaixe no WhatsApp</span>
                    </a>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="mb-1.5 block text-xs font-medium text-[#A89E90]"
                >
                  Observação <span className="text-[#A89E90]/70">(opcional)</span>
                </label>
                <textarea
                  id="booking-notes"
                  rows={2}
                  maxLength={300}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex.: degradê mais baixo na lateral, barba alinhada..."
                  className="w-full resize-none rounded-xl border border-white/[0.12] bg-[#120F0C] px-3.5 py-2.5 text-base sm:text-sm text-[#F8F5EF] placeholder:text-[#A89E90]/60 transition-colors duration-150 focus:border-[#C99E44] focus:outline-none"
                />
              </div>
            </div>

            {/* Separated Fixed Footer with Safe-Area Padding */}
            <div className="shrink-0 border-t border-white/[0.08] bg-[#16110D] px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
              <button
                type="submit"
                disabled={submitting || selectableSlots.length === 0}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#C99E44] px-5 py-3 text-center text-sm font-semibold text-[#14100C] transition-[transform,background-color] duration-150 hover:bg-[#E0B866] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F5EF]"
              >
                <WhatsAppIcon className="h-[18px] w-[18px] shrink-0" />
                <span>
                  {submitting ? 'Registrando horário...' : 'Solicitar Agendamento no WhatsApp'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
