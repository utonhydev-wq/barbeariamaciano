import { type FormEvent, useEffect, useRef, useState } from 'react';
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

export function FloatingAssistantAndWhatsApp({ status }: FloatingAssistantAndWhatsAppProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 1,
      sender: 'assistant',
      text: `Olá! Sou o atendimento da ${BRAND.name}. Posso te ajudar com valores dos cursos, grade de 30 horas, parcelamento no cartão ou localização em Jardim Jordão.`,
    },
  ]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(2);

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
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const sendQuery = (rawText: string) => {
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
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendQuery(inputValue);
  };

  const whatsappFloatingHref = buildWhatsAppUrl(
    'Olá Adriano! Vim pelo site da Barbearia Maciano e quero saber mais sobre os cursos de barbeiro.'
  );

  const renderActionIcon = (variant: AssistantAction['variant']) => {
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
  };

  return (
    <>
      {/* Compact Rounded AI Assistant Window Anchored Above WhatsApp */}
      {isOpen && (
        <aside
          role="dialog"
          aria-label="Atendimento virtual da Barbearia Maciano"
          data-testid="assistant-panel"
          className="chat-panel-enter fixed right-3 sm:right-5 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-[60] flex max-h-[min(390px,calc(100dvh-10.5rem))] w-[min(86vw,325px)] sm:w-[330px] flex-col overflow-hidden rounded-[24px] border border-[#C99E44]/40 bg-[#1B1410] shadow-2xl shadow-black/65"
        >
          {/* Fixed Compact Header (shrink-0) */}
          <div className="flex shrink-0 items-center justify-between gap-2.5 border-b border-[#3A291E] bg-[#251A13] px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C99E44]/60 bg-[#1B1410] text-[#C99E44]">
                <BarberChatIcon className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold leading-tight text-[#F5EFE6]">
                  Atendimento Maciano
                </p>
                <p className="mt-0.5 text-[11px] leading-tight text-[#C7B9A5] tabular-nums">
                  {status.compactLabel} · {status.nextTransitionLabel}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fechar atendimento virtual"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#3A291E] bg-[#1B1410] text-[#C7B9A5] transition-colors duration-150 hover:border-[#C99E44]/60 hover:text-[#F5EFE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Messages Area + Quick Chips INSIDE scroll area below last message */}
          <div
            ref={scrollContainerRef}
            className="chat-scroll flex-1 min-h-0 overflow-y-auto px-3.5 py-3 space-y-2.5"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'rounded-br-sm bg-[#C99E44] text-[#12100E] font-medium'
                      : 'rounded-bl-sm border border-[#3A291E] bg-[#12100E] text-[#F5EFE6]'
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.action && (
                    <a
                      href={msg.action.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#C99E44] px-3 py-1.5 text-[11.5px] font-semibold text-[#12100E] transition-colors duration-150 hover:bg-[#D8B059]"
                    >
                      {renderActionIcon(msg.action.variant)}
                      <span>{msg.action.label}</span>
                    </a>
                  )}
                </div>
              </div>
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
                  className="min-h-[34px] rounded-lg border border-[#C99E44]/35 bg-[#251A13] px-2.5 py-1.5 text-center text-[11px] font-medium text-[#F5EFE6] whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-150 hover:border-[#C99E44] hover:bg-[#2F2118] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C99E44]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Fixed Bottom Input Bar (shrink-0, 16px on mobile to prevent iOS zoom) */}
          <form
            onSubmit={handleSubmit}
            className="flex shrink-0 items-center gap-2 border-t border-[#3A291E] bg-[#16110E] px-3 py-2.5"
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
              className="min-w-0 flex-1 rounded-xl border border-[#3A291E] bg-[#12100E] px-3 py-2 text-[16px] sm:text-[13px] text-[#F5EFE6] placeholder:text-[#C7B9A5]/60 focus:border-[#C99E44] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Enviar mensagem"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C99E44] text-[#12100E] transition-colors duration-150 hover:bg-[#D8B059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFE6]"
            >
              <SendArrowIcon className="h-4 w-4" />
            </button>
          </form>
        </aside>
      )}

      {/* Vertical Bottom-Right Floating Stack (AI Assistant above WhatsApp) */}
      <div
        className="fixed right-3 sm:right-5 z-[55] flex flex-col items-end gap-3"
        style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
      >
        {/* AI Assistant Circular Trigger — disappears while window is open */}
        {!isOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Abrir atendimento virtual da Barbearia Maciano"
            data-testid="assistant-trigger"
            className="flex h-[52px] w-[52px] items-center justify-center rounded-full border-[1.5px] border-[#C99E44] bg-[#1B1410] text-[#C99E44] shadow-lg shadow-black/50 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#251A13] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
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
            className="relative flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#1F9D55] text-white shadow-lg shadow-black/50 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#22B15E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFE6]"
          >
            <WhatsAppIcon className="h-6 w-6" />
          </a>
        </div>
      </div>
    </>
  );
}
