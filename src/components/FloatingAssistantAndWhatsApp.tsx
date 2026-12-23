import { type FormEvent, memo, useCallback, useEffect, useRef, useState } from 'react';
import { BRAND, buildWhatsAppUrl } from '../data/siteData';
import {
  QUICK_CHIPS,
  generateAssistantReply,
  type AssistantAction,
} from '../utils/assistantEngine';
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

interface FloatingAssistantAndWhatsAppProps {
  status: BusinessStatus;
}

const CLOSE_UNMOUNT_MS = 160;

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
        className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line tabular-nums ${
          msg.sender === 'user'
            ? 'rounded-br-sm bg-[#D4A853] text-[#14100C] font-medium'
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
      text: `Olá! Sou o atendimento da ${BRAND.name}. Posso te ajudar com valores dos cursos, grade de 30 horas, parcelamento no cartão ou localização em Jardim Jordão.`,
    },
  ]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const nextIdRef = useRef(2);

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

  useEffect(() => {
    if (!isOpen) return;
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePanel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closePanel]);

  const sendQuery = useCallback(
    (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;

      const userMsg: ChatMessage = {
        id: nextIdRef.current++,
        sender: 'user',
        text: trimmed,
      };

      const reply = generateAssistantReply(trimmed, status);
      const botMsg: ChatMessage = {
        id: nextIdRef.current++,
        sender: 'assistant',
        text: reply.text,
        action: reply.action,
      };

      setMessages((prev) => [...prev, userMsg, botMsg]);
      setInputValue('');
    },
    [status]
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendQuery(inputValue);
  };

  const whatsappFloatingHref = buildWhatsAppUrl(
    'Olá Adriano! Vim pelo site da Barbearia Maciano e quero saber mais sobre os cursos de barbeiro.'
  );

  return (
    <>
      {/* Modal / Bottom-Sheet Container (z-[60]) — separated sibling backdrop & opaque card */}
      {isRendered && (
        <div
          className={`fixed inset-0 z-[60] ${
            isOpen ? 'pointer-events-auto sm:pointer-events-none' : 'pointer-events-none'
          }`}
        >
          {/* Mobile Solid Translucent Backdrop (no heavy blur, fades independently in 130ms) */}
          <div
            onClick={closePanel}
            data-state={visualState}
            aria-hidden="true"
            className={`modal-backdrop fixed inset-0 bg-[#0B0907]/75 sm:hidden ${
              visualState === 'open' ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Mobile: Opaque Bottom-Sheet (slides down 100%) | Desktop: Compact Floating Panel */}
          <aside
            role="dialog"
            aria-label="Atendimento virtual da Barbearia Maciano"
            data-testid="assistant-panel"
            data-state={visualState}
            style={{
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
            className={`modal-sheet-card pointer-events-auto fixed inset-x-0 bottom-0 flex max-h-[min(78dvh,500px)] w-full flex-col overflow-hidden rounded-t-[24px] border-t border-x border-[#D4A853]/30 bg-[#1B1612] shadow-2xl shadow-black/70 sm:inset-x-auto sm:right-5 sm:bottom-[calc(5.25rem+env(safe-area-inset-bottom))] sm:max-h-[min(410px,calc(100dvh-10.5rem))] sm:w-[335px] sm:rounded-[24px] sm:border sm:pb-0 sm:origin-bottom-right ${
              visualState === 'open'
                ? 'translate-y-0 opacity-100 sm:scale-100'
                : 'translate-y-full opacity-100 sm:translate-y-0 sm:scale-[0.98] sm:opacity-0'
            }`}
          >
            {/* Mobile drag handle indicator */}
            <div className="flex shrink-0 justify-center bg-[#221C16] pt-2 pb-0.5 sm:hidden" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-[#D4A853]/30" />
            </div>

            {/* Fixed Compact Header (shrink-0) */}
            <div className="flex shrink-0 items-center justify-between gap-2.5 border-b border-[#D4A853]/[0.14] bg-[#221C16] px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D4A853]/55 bg-[#1B1612] text-[#D4A853]">
                  <BarberChatIcon className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold leading-tight text-[#F8F5EF]">
                    Atendimento Maciano
                  </p>
                  <p className="mt-0.5 text-[11px] leading-tight text-[#A89E90] tabular-nums">
                    {status.compactLabel} · {status.nextTransitionLabel}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closePanel}
                aria-label="Fechar atendimento virtual"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D4A853]/[0.16] bg-[#1B1612] text-[#A89E90] transition-[transform,border-color,color] duration-150 hover:border-[#D4A853]/60 hover:text-[#F8F5EF] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            {/* Single Scrollable Messages Area (overscroll-contain prevents scroll-trap) */}
            <div
              ref={scrollContainerRef}
              className="chat-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-3 space-y-2.5"
            >
              {messages.map((msg) => (
                <ChatMessageBubble key={msg.id} msg={msg} />
              ))}

              {/* 4 Quick Chips in symmetric 2x2 grid INSIDE scrollable container */}
              <div
                className="grid grid-cols-2 gap-1.5 w-full pt-1"
                aria-label="Perguntas rápidas"
              >
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendQuery(chip)}
                    className="min-h-[38px] cursor-pointer rounded-xl border border-[#D4A853]/25 bg-[#221C16] px-2.5 py-1.5 text-center text-[11.5px] font-medium text-[#F8F5EF] whitespace-nowrap overflow-hidden text-ellipsis transition-[transform,border-color,background-color] duration-150 hover:border-[#D4A853]/75 hover:bg-[#2A221B] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D4A853]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Fixed Bottom Input Bar (shrink-0, text-base sm:text-sm avoids iPhone Safari zoom) */}
            <form
              onSubmit={handleSubmit}
              className="flex shrink-0 items-center gap-2 border-t border-[#D4A853]/[0.14] bg-[#16120E] px-3 py-2.5"
            >
              <label htmlFor="assistant-chat-input" className="sr-only">
                Digite sua dúvida sobre os cursos
              </label>
              <input
                id="assistant-chat-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Pergunte sobre cursos, valores..."
                autoComplete="off"
                className="min-w-0 flex-1 min-h-[44px] sm:min-h-[40px] rounded-xl border border-[#D4A853]/[0.18] bg-[#120F0C] px-3 py-2 text-base sm:text-sm text-[#F8F5EF] placeholder:text-[#A89E90]/65 transition-colors duration-150 focus:border-[#D4A853] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Enviar mensagem"
                className="inline-flex h-11 w-11 sm:h-10 sm:w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#D4A853] text-[#14100C] transition-[transform,background-color] duration-150 hover:bg-[#E0B866] active:scale-[0.96] active:bg-[#C2953E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F5EF]"
              >
                <SendArrowIcon className="h-4 w-4" />
              </button>
            </form>
          </aside>
        </div>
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
