import { type FormEvent, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BRAND, buildWhatsAppUrl } from '../data/siteData';
import {
  createAppointment,
  getDefaultServiceItems,
  subscribeDaySchedule,
  subscribeServices,
} from '../services/bookingService';
import type { BarberService } from '../types/booking';
import {
  QUICK_CHIPS,
  generateAssistantReply,
  isBookingIntent,
  matchDateFromText,
  matchServiceFromText,
  type AssistantAction,
} from '../utils/assistantEngine';
import {
  buildBookingWhatsAppUrl,
  formatBrazilianPhone,
  formatDateBr,
  getSelectableSlotsForClient,
  getUpcomingBusinessDays,
  normalizeTimeInput,
  type BusinessDayOption,
} from '../utils/bookingUtils';
import type { BusinessStatus } from '../utils/businessHours';
import {
  BarberChatIcon,
  CloseIcon,
  GoogleStarIcon,
  InstagramIcon,
  MapPinIcon,
  SendArrowIcon,
  WhatsAppIcon,
} from './Icons';

interface ChatMessage {
  id: number;
  sender: 'assistant' | 'user';
  text: string;
  action?: AssistantAction;
}

type BookingStep = 'idle' | 'service' | 'date' | 'time' | 'name' | 'phone' | 'saving' | 'done';

interface BookingDraft {
  serviceName: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
}

interface FloatingAssistantAndWhatsAppProps {
  status: BusinessStatus;
}

const CLOSE_UNMOUNT_MS = 150;

const EMPTY_DRAFT: BookingDraft = {
  serviceName: '',
  date: '',
  time: '',
  clientName: '',
  clientPhone: '',
};

function ActionIcon({ variant }: { variant: AssistantAction['variant'] }) {
  switch (variant) {
    case 'maps':
      return <MapPinIcon className="h-3.5 w-3.5 shrink-0" />;
    case 'instagram':
      return <InstagramIcon className="h-3.5 w-3.5 shrink-0" />;
    case 'review':
      return <GoogleStarIcon className="h-3.5 w-3.5 shrink-0" />;
    default:
      return <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />;
  }
}

const ChatMessageBubble = memo(function ChatMessageBubble({ msg }: { msg: ChatMessage }) {
  return (
    <div
      className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
    >
      <div
        className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-line tabular-nums ${
          msg.sender === 'user'
            ? 'rounded-br-sm bg-[#D4A853] font-medium text-[#14100C]'
            : 'rounded-bl-sm border border-[#D4A853]/[0.14] bg-[#16120E] text-[#F8F5EF]'
        }`}
      >
        <p>{msg.text}</p>
        {msg.action && (
          <a
            href={msg.action.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#D4A853] px-3 py-1.5 text-[11.5px] font-semibold text-[#14100C] transition-[transform,background-color] duration-150 hover:bg-[#E0B866] active:scale-[0.98]"
          >
            <ActionIcon variant={msg.action.variant} />
            <span>{msg.action.label}</span>
          </a>
        )}
      </div>
    </div>
  );
});

export function FloatingAssistantAndWhatsApp({ status }: FloatingAssistantAndWhatsAppProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [visualState, setVisualState] = useState<'open' | 'closed'>('closed');
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 1,
      sender: 'assistant',
      text: `Olá! Sou o atendimento da ${BRAND.name}. Posso agendar seu corte agora ou tirar dúvidas sobre os cursos, valores, horários e localização em Jardim Jordão.`,
    },
  ]);

  // Guided Booking Flow State (real-time Firestore sync)
  const [bookingStep, setBookingStep] = useState<BookingStep>('idle');
  const [draft, setDraft] = useState<BookingDraft>(EMPTY_DRAFT);
  const [services, setServices] = useState<BarberService[]>(() => getDefaultServiceItems());
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const nextIdRef = useRef(2);

  const activeServices = useMemo(
    () => services.filter((s) => s.active),
    [services]
  );

  const upcomingDays = useMemo<BusinessDayOption[]>(
    () => getUpcomingBusinessDays(6),
    // Refresh dates each time the chat panel opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen]
  );

  const appendMessages = useCallback((items: Omit<ChatMessage, 'id'>[]) => {
    setMessages((prev) => [
      ...prev,
      ...items.map((item) => ({
        ...item,
        id: nextIdRef.current++,
      })),
    ]);
  }, []);

  // Load real-time active services from Firestore while chat is open
  useEffect(() => {
    if (!isOpen) return;
    return subscribeServices((items) => setServices(items));
  }, [isOpen]);

  // Real-time available slots listener while choosing time for a specific date
  useEffect(() => {
    if (!isOpen || bookingStep !== 'time' || !draft.date) return;
    setLoadingSlots(true);
    return subscribeDaySchedule(draft.date, (daySchedule) => {
      const freeSlots = getSelectableSlotsForClient(daySchedule);
      setAvailableSlots(freeSlots);
      setLoadingSlots(false);
    });
  }, [isOpen, bookingStep, draft.date]);

  const openPanel = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsOpen(true);
    setIsRendered(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setVisualState('open');
      });
    });
  }, []);

  const closePanel = useCallback(() => {
    setIsOpen(false);
    setVisualState('closed');
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setIsRendered(false);
      closeTimerRef.current = null;
    }, CLOSE_UNMOUNT_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Smooth auto-scroll on new messages, step changes, or slot updates
  useEffect(() => {
    if (!isOpen) return;
    const container = scrollContainerRef.current;
    if (container) {
      const raf = window.requestAnimationFrame(() => {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth',
        });
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [messages, bookingStep, availableSlots, loadingSlots, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePanel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closePanel]);

  // Booking Flow Actions
  const startBookingFlow = useCallback(
    (userTriggerText?: string) => {
      setDraft(EMPTY_DRAFT);
      setAvailableSlots([]);
      setBookingStep('service');
      const nextMsgs: Omit<ChatMessage, 'id'>[] = [];
      if (userTriggerText) {
        nextMsgs.push({ sender: 'user', text: userTriggerText });
      }
      nextMsgs.push({
        sender: 'assistant',
        text: 'Perfeito! Vamos agendar seu corte na hora. Qual serviço você deseja?',
      });
      appendMessages(nextMsgs);
    },
    [appendMessages]
  );

  const cancelBookingFlow = useCallback(() => {
    setBookingStep('idle');
    setDraft(EMPTY_DRAFT);
    setAvailableSlots([]);
    appendMessages([
      { sender: 'user', text: 'Cancelar agendamento' },
      {
        sender: 'assistant',
        text: 'Tudo bem, cancelei o agendamento. Como posso te ajudar agora?',
      },
    ]);
  }, [appendMessages]);

  const handleResetToMenu = useCallback(() => {
    setBookingStep('idle');
    setDraft(EMPTY_DRAFT);
    setAvailableSlots([]);
  }, []);

  const handleSelectService = useCallback(
    (serviceName: string) => {
      setDraft((prev) => ({ ...prev, serviceName }));
      setBookingStep('date');
      appendMessages([
        { sender: 'user', text: serviceName },
        {
          sender: 'assistant',
          text: `Ótima escolha: ${serviceName}. Qual dia você prefere? (Atendemos de Seg a Sáb)`,
        },
      ]);
    },
    [appendMessages]
  );

  const handleSelectDate = useCallback(
    (day: BusinessDayOption) => {
      setDraft((prev) => ({ ...prev, date: day.dateKey, time: '' }));
      setAvailableSlots([]);
      setLoadingSlots(true);
      setBookingStep('time');
      const label = day.relativeTag
        ? `${day.relativeTag} (${day.labelBr})`
        : `${day.labelBr} (${day.weekdayShort})`;
      appendMessages([
        { sender: 'user', text: label },
        {
          sender: 'assistant',
          text: `Consultando horários livres para ${day.labelBr}. Escolha um horário abaixo:`,
        },
      ]);
    },
    [appendMessages]
  );

  const handleSelectTime = useCallback(
    (timeStr: string) => {
      setDraft((prev) => ({ ...prev, time: timeStr }));
      setBookingStep('name');
      appendMessages([
        { sender: 'user', text: timeStr },
        {
          sender: 'assistant',
          text: 'Show! Agora digite seu nome completo para registrar o agendamento.',
        },
      ]);
    },
    [appendMessages]
  );

  const finalizeBooking = useCallback(
    async (finalPhone: string, userLabel: string) => {
      const currentDraft: BookingDraft = {
        ...draft,
        clientPhone: finalPhone,
      };
      setDraft(currentDraft);
      setBookingStep('saving');

      const waHref = buildBookingWhatsAppUrl({
        clientName: currentDraft.clientName,
        clientPhone: currentDraft.clientPhone,
        serviceName: currentDraft.serviceName,
        date: currentDraft.date,
        time: currentDraft.time,
        notes: 'Solicitado pelo Atendimento Maciano no site',
      });

      const summaryLines = [
        `• Nome: ${currentDraft.clientName}`,
        `• Corte: ${currentDraft.serviceName}`,
        `• Data: ${formatDateBr(currentDraft.date)}`,
        `• Horário: ${currentDraft.time}`,
      ];
      if (currentDraft.clientPhone) {
        summaryLines.push(`• WhatsApp: ${currentDraft.clientPhone}`);
      }

      try {
        await createAppointment({
          clientName: currentDraft.clientName,
          clientPhone: currentDraft.clientPhone,
          serviceName: currentDraft.serviceName,
          date: currentDraft.date,
          time: currentDraft.time,
          notes: 'Solicitado pelo Atendimento Maciano no site',
          status: 'pending',
          source: 'client',
        });

        setBookingStep('done');
        appendMessages([
          { sender: 'user', text: userLabel },
          {
            sender: 'assistant',
            text: `Solicitação registrada como Pendente na agenda!\n\n${summaryLines.join('\n')}\n\nToque abaixo para confirmar com ${BRAND.instructor} no WhatsApp:`,
            action: {
              label: 'Confirmar no WhatsApp',
              href: waHref,
              variant: 'whatsapp',
            },
          },
        ]);
      } catch {
        setBookingStep('done');
        appendMessages([
          { sender: 'user', text: userLabel },
          {
            sender: 'assistant',
            text: `Não consegui gravar automaticamente agora, mas já preparei seu resumo!\n\n${summaryLines.join('\n')}\n\nEnvie direto no WhatsApp para confirmar:`,
            action: {
              label: 'Confirmar no WhatsApp',
              href: waHref,
              variant: 'whatsapp',
            },
          },
        ]);
      }
    },
    [draft, appendMessages]
  );

  const sendQuery = useCallback(
    (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;
      setInputValue('');

      if (bookingStep === 'saving') return;

      // Active guided booking steps handle typed input directly
      if (bookingStep === 'service') {
        const matched = matchServiceFromText(
          trimmed,
          activeServices.map((s) => s.name)
        );
        if (matched) {
          handleSelectService(matched);
        } else {
          appendMessages([
            { sender: 'user', text: trimmed },
            {
              sender: 'assistant',
              text: 'Não encontrei esse serviço exato. Toque em uma das opções abaixo ou digite o nome de um corte:',
            },
          ]);
        }
        return;
      }

      if (bookingStep === 'date') {
        const matchedDay = matchDateFromText(trimmed, upcomingDays);
        if (matchedDay) {
          handleSelectDate(matchedDay);
        } else {
          appendMessages([
            { sender: 'user', text: trimmed },
            {
              sender: 'assistant',
              text: 'Escolha um dos dias disponíveis abaixo (Seg a Sáb):',
            },
          ]);
        }
        return;
      }

      if (bookingStep === 'time') {
        const normalized = normalizeTimeInput(trimmed);
        if (normalized && availableSlots.includes(normalized)) {
          handleSelectTime(normalized);
        } else {
          appendMessages([
            { sender: 'user', text: trimmed },
            {
              sender: 'assistant',
              text:
                availableSlots.length > 0
                  ? 'Esse horário não está livre nessa data. Toque em um dos horários disponíveis abaixo:'
                  : 'Não há horários livres nesta data. Escolha outro dia abaixo:',
            },
          ]);
        }
        return;
      }

      if (bookingStep === 'name') {
        if (trimmed.length < 2) {
          appendMessages([
            { sender: 'user', text: trimmed },
            {
              sender: 'assistant',
              text: 'Por favor, digite seu nome completo (mínimo 2 letras).',
            },
          ]);
          return;
        }
        setDraft((prev) => ({ ...prev, clientName: trimmed.slice(0, 100) }));
        setBookingStep('phone');
        appendMessages([
          { sender: 'user', text: trimmed },
          {
            sender: 'assistant',
            text: 'Qual seu WhatsApp ou telefone para contato? (Se preferir, toque em "Pular")',
          },
        ]);
        return;
      }

      if (bookingStep === 'phone') {
        const formatted = formatBrazilianPhone(trimmed);
        const valueToSave = formatted.length >= 8 ? formatted : trimmed.slice(0, 25);
        void finalizeBooking(valueToSave, valueToSave);
        return;
      }

      // Trigger booking flow from chip or natural booking intent
      if (isBookingIntent(trimmed)) {
        startBookingFlow(trimmed);
        return;
      }

      // Reset done state on a fresh regular question
      if (bookingStep === 'done') {
        setBookingStep('idle');
      }

      const reply = generateAssistantReply(trimmed, status);
      appendMessages([
        { sender: 'user', text: trimmed },
        { sender: 'assistant', text: reply.text, action: reply.action },
      ]);
    },
    [
      bookingStep,
      activeServices,
      upcomingDays,
      availableSlots,
      status,
      handleSelectService,
      handleSelectDate,
      handleSelectTime,
      finalizeBooking,
      startBookingFlow,
      appendMessages,
    ]
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendQuery(inputValue);
  };

  const isInActiveBooking =
    bookingStep === 'service' ||
    bookingStep === 'date' ||
    bookingStep === 'time' ||
    bookingStep === 'name' ||
    bookingStep === 'phone';

  const inputPlaceholder =
    bookingStep === 'name'
      ? 'Digite seu nome completo...'
      : bookingStep === 'phone'
        ? '(81) 99999-9999 ou Pular'
        : bookingStep === 'service'
          ? 'Digite ou toque no corte...'
          : bookingStep === 'date'
            ? 'Escolha uma data acima...'
            : bookingStep === 'time'
              ? 'Ex.: 14:30 ou toque acima...'
              : 'Agende seu corte ou tire dúvidas...';

  const whatsappFloatingHref = buildWhatsAppUrl(
    'Olá Adriano! Vim pelo site da Barbearia Maciano e quero saber mais sobre os cursos de barbeiro.'
  );

  return (
    <>
      {/* Compact Floating AI Widget (mobile & desktop) anchored above WhatsApp — no backdrop, no bottom-sheet */}
      {isRendered && (
        <aside
          role="dialog"
          aria-label="Atendimento virtual da Barbearia Maciano"
          data-testid="assistant-panel"
          data-state={visualState}
          className={`fixed right-3 sm:right-5 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-[60] flex max-h-[min(390px,calc(100dvh-10.5rem))] w-[min(86vw,325px)] sm:w-[330px] flex-col overflow-hidden rounded-[24px] border border-[#D4A853]/30 bg-[#1B1612] shadow-2xl shadow-black/70 origin-bottom-right transition-[transform,opacity] duration-150 ease-out motion-reduce:transition-none ${
            visualState === 'open'
              ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none translate-y-2 scale-[0.95] opacity-0'
          }`}
        >
          {/* Compact Fixed Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#D4A853]/[0.14] bg-[#221C16] px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D4A853]/55 bg-[#1B1612] text-[#D4A853]">
                <BarberChatIcon className="h-[17px] w-[17px]" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold leading-tight text-[#F8F5EF]">
                  Atendimento Maciano
                </p>
                <p className="mt-0.5 text-[10.5px] leading-tight text-[#A89E90] tabular-nums">
                  {status.compactLabel} · {status.nextTransitionLabel}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closePanel}
              aria-label="Fechar atendimento virtual"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[#D4A853]/[0.16] bg-[#1B1612] text-[#A89E90] transition-[transform,border-color,color] duration-150 hover:border-[#D4A853]/60 hover:text-[#F8F5EF] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Single Scrollable Messages + Interactive Booking Choices Area */}
          <div
            ref={scrollContainerRef}
            className="chat-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-2.5 px-3.5 py-3"
          >
            {messages.map((msg) => (
              <ChatMessageBubble key={msg.id} msg={msg} />
            ))}

            {/* IDLE: 4 Initial Quick Chips in 2x2 grid */}
            {bookingStep === 'idle' && (
              <div
                className="grid w-full grid-cols-2 gap-1.5 pt-1"
                aria-label="Perguntas rápidas"
              >
                {QUICK_CHIPS.map((chip) => {
                  const isBookingChip = chip === 'Agendar Corte';
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        isBookingChip ? startBookingFlow(chip) : sendQuery(chip)
                      }
                      className={`min-h-[32px] min-w-0 cursor-pointer touch-manipulation overflow-hidden rounded-xl border px-2.5 py-1.5 text-center text-[11px] font-medium leading-tight whitespace-nowrap text-ellipsis transition-[transform,border-color,background-color] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D4A853] ${
                        isBookingChip
                          ? 'border-[#D4A853]/60 bg-[#D4A853]/15 text-[#E8C87A] hover:bg-[#D4A853]/25'
                          : 'border-[#D4A853]/25 bg-[#221C16] text-[#F8F5EF] hover:border-[#D4A853]/75 hover:bg-[#2A221B]'
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
            )}

            {/* STEP 1: Service Selection Chips (from Firestore) */}
            {bookingStep === 'service' && (
              <div
                className="flex flex-wrap gap-1.5 pt-1"
                aria-label="Escolha o corte ou serviço"
              >
                {activeServices.map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => handleSelectService(svc.name)}
                    className="min-h-[32px] cursor-pointer touch-manipulation rounded-xl border border-[#D4A853]/30 bg-[#221C16] px-2.5 py-1.5 text-[11px] font-medium text-[#F8F5EF] transition-[transform,border-color,background-color] duration-150 hover:border-[#D4A853] hover:bg-[#2A221B] active:scale-[0.97]"
                  >
                    {svc.name}
                  </button>
                ))}
              </div>
            )}

            {/* STEP 2: Upcoming Business Days (Mon–Sat, America/Sao_Paulo, DD/MM/YYYY) */}
            {bookingStep === 'date' && (
              <div
                className="grid w-full grid-cols-2 gap-1.5 pt-1"
                aria-label="Escolha a data"
              >
                {upcomingDays.map((day) => {
                  const primary = day.relativeTag
                    ? `${day.relativeTag} · ${day.labelBr.slice(0, 5)}`
                    : `${day.labelBr.slice(0, 5)} (${day.weekdayShort})`;
                  return (
                    <button
                      key={day.dateKey}
                      type="button"
                      onClick={() => handleSelectDate(day)}
                      className="min-h-[34px] min-w-0 cursor-pointer touch-manipulation rounded-xl border border-[#D4A853]/30 bg-[#221C16] px-2.5 py-1.5 text-center text-[11px] font-medium whitespace-nowrap text-[#F8F5EF] tabular-nums transition-[transform,border-color,background-color] duration-150 hover:border-[#D4A853] hover:bg-[#2A221B] active:scale-[0.97]"
                    >
                      {primary}
                    </button>
                  );
                })}
              </div>
            )}

            {/* STEP 3: Real-Time Available Time Slots (grid-cols-3, tabular-nums, no truncate) */}
            {bookingStep === 'time' && (
              <div className="space-y-2 pt-1">
                {loadingSlots ? (
                  <p className="px-1 text-[11.5px] text-[#A89E90]">
                    Carregando horários livres...
                  </p>
                ) : availableSlots.length > 0 ? (
                  <div
                    className="grid w-full grid-cols-3 gap-1.5"
                    aria-label="Horários disponíveis"
                  >
                    {availableSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleSelectTime(slot)}
                        className="min-h-[34px] min-w-0 cursor-pointer touch-manipulation rounded-xl border border-[#D4A853]/30 bg-[#221C16] px-2 py-1.5 text-center text-[12px] font-semibold whitespace-nowrap text-[#F8F5EF] tabular-nums transition-[transform,border-color,background-color,color] duration-150 hover:border-[#D4A853] hover:bg-[#D4A853] hover:text-[#14100C] active:scale-[0.97]"
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2 rounded-xl border border-[#D4A853]/20 bg-[#16120E] p-2.5 text-[11.5px] text-[#A89E90]">
                    <p>Não há horários livres em {formatDateBr(draft.date)}.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setBookingStep('date');
                        setAvailableSlots([]);
                        appendMessages([
                          {
                            sender: 'assistant',
                            text: 'Sem problemas! Escolha outra data abaixo:',
                          },
                        ]);
                      }}
                      className="inline-flex min-h-[32px] cursor-pointer items-center justify-center rounded-lg border border-[#D4A853]/45 bg-[#221C16] px-3 py-1 text-[11px] font-semibold text-[#D4A853] hover:bg-[#2A221B]"
                    >
                      Escolher outra data
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* STEP 5: Optional Skip Button for Phone */}
            {bookingStep === 'phone' && (
              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => void finalizeBooking('', 'Pular telefone')}
                  className="inline-flex min-h-[32px] cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-[#D4A853]/35 bg-[#221C16] px-3 py-1 text-[11px] font-medium text-[#F8F5EF] hover:border-[#D4A853] active:scale-[0.97]"
                >
                  Pular
                </button>
              </div>
            )}

            {/* SAVING INDICATOR */}
            {bookingStep === 'saving' && (
              <p className="px-1 text-[11.5px] text-[#D4A853]">
                Registrando sua solicitação na agenda...
              </p>
            )}

            {/* Discreet Cancel Button always visible during active booking flow */}
            {isInActiveBooking && (
              <div className="pt-0.5">
                <button
                  type="button"
                  onClick={cancelBookingFlow}
                  className="cursor-pointer text-[11px] font-medium text-[#A89E90] underline underline-offset-2 transition-colors duration-150 hover:text-rose-300"
                >
                  Cancelar agendamento
                </button>
              </div>
            )}

            {/* DONE: Quick actions to start a new booking or return to menu */}
            {bookingStep === 'done' && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => startBookingFlow('Novo agendamento')}
                  className="inline-flex min-h-[32px] cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-[#D4A853]/35 bg-[#221C16] px-2.5 py-1 text-[11px] font-medium text-[#E8C87A] hover:border-[#D4A853] active:scale-[0.97]"
                >
                  Novo agendamento
                </button>
                <button
                  type="button"
                  onClick={handleResetToMenu}
                  className="inline-flex min-h-[32px] cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-white/[0.12] bg-[#16120E] px-2.5 py-1 text-[11px] font-medium text-[#A89E90] hover:text-[#F8F5EF] active:scale-[0.97]"
                >
                  Voltar ao menu
                </button>
              </div>
            )}
          </div>

          {/* Compact Fixed Bottom Input Bar (16px on mobile to prevent iPhone Safari zoom) */}
          <form
            onSubmit={handleSubmit}
            className="flex shrink-0 items-center gap-2 border-t border-[#D4A853]/[0.14] bg-[#16120E] px-3 py-2"
          >
            <label htmlFor="assistant-chat-input" className="sr-only">
              {inputPlaceholder}
            </label>
            <input
              id="assistant-chat-input"
              type={bookingStep === 'phone' ? 'tel' : 'text'}
              inputMode={bookingStep === 'phone' ? 'tel' : 'text'}
              value={inputValue}
              onChange={(e) =>
                setInputValue(
                  bookingStep === 'phone'
                    ? formatBrazilianPhone(e.target.value)
                    : e.target.value
                )
              }
              disabled={bookingStep === 'saving'}
              placeholder={inputPlaceholder}
              autoComplete="off"
              className="min-h-[36px] min-w-0 flex-1 rounded-xl border border-[#D4A853]/[0.18] bg-[#120F0C] px-3 py-1.5 text-[16px] text-[#F8F5EF] placeholder:text-[#A89E90]/65 transition-colors duration-150 focus:border-[#D4A853] focus:outline-none disabled:opacity-50 sm:text-[13px]"
            />
            <button
              type="submit"
              disabled={bookingStep === 'saving'}
              aria-label="Enviar mensagem"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl bg-[#D4A853] text-[#14100C] transition-[transform,background-color] duration-150 hover:bg-[#E0B866] active:scale-[0.96] active:bg-[#C2953E] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F5EF]"
            >
              <SendArrowIcon className="h-4 w-4" />
            </button>
          </form>
        </aside>
      )}

      {/* Vertical Bottom-Right Floating Stack (z-50: AI Assistant above WhatsApp) */}
      <div
        className="fixed right-3 sm:right-5 z-50 flex flex-col items-end gap-3"
        style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
      >
        {/* AI Assistant Circular Trigger — disappears while window is open */}
        {!isOpen && (
          <button
            type="button"
            onClick={openPanel}
            aria-label="Abrir atendimento virtual da Barbearia Maciano"
            data-testid="assistant-trigger"
            className="flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[#D4A853] bg-[#1B1612] text-[#D4A853] shadow-lg shadow-black/50 transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[#221C16] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
          >
            <BarberChatIcon className="h-6 w-6" />
          </button>
        )}

        {/* Official Floating WhatsApp Button with slow 4s soft pulse */}
        <div className="relative flex h-[54px] w-[54px] items-center justify-center">
          <span
            aria-hidden="true"
            className="wa-soft-pulse pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/45"
          />
          <a
            href={whatsappFloatingHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Conversar no WhatsApp oficial ${BRAND.phoneDisplay}`}
            className="relative flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#1F9D55] text-white shadow-lg shadow-black/50 transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[#22B15E] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F5EF]"
          >
            <WhatsAppIcon className="h-6 w-6 shrink-0" />
          </a>
        </div>
      </div>
    </>
  );
}
