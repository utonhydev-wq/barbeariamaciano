import { Eye, EyeOff, Lock } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { BRAND } from '../data/siteData';
import type { BarberPwaInstallState } from '../hooks/useBarberPwaInstall';
import { loginBarberWithEmail } from '../services/bookingService';
import type { BarberUser } from '../types/booking';
import { BarberInstallButton } from './BarberInstallButton';
import { CloseIcon } from './Icons';

interface BarberLoginModalProps {
  isOpen: boolean;
  pwa: BarberPwaInstallState;
  onClose: () => void;
  onAuthenticated: (user: BarberUser) => void;
}

const CLOSE_UNMOUNT_MS = 150;

export function BarberLoginModal({
  isOpen,
  pwa,
  onClose,
  onAuthenticated,
}: BarberLoginModalProps) {
  const [isRendered, setIsRendered] = useState(false);
  const [visualState, setVisualState] = useState<'open' | 'closed'>('closed');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const closeTimerRef = useRef<number | null>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);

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
        setPassword('');
        setShowPassword(false);
        setErrorMsg(null);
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

  const handleEmailSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const user = await loginBarberWithEmail(email, password);
      onAuthenticated(user);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.'
      );
      bodyScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isRendered) return null;

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4 ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Solid translucent backdrop — independent sibling */}
      <div
        onClick={onClose}
        data-state={visualState}
        aria-hidden="true"
        className={`modal-backdrop fixed inset-0 bg-[#0B0907]/75 ${
          visualState === 'open' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Compact Opaque Login Card (Email + Password only + Discreet Baixar App) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="barber-login-title"
        data-testid="barber-login-modal"
        data-state={visualState}
        className={`modal-sheet-card relative z-10 flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[24px] border-t border-x border-[#C99E44]/20 bg-[#18130F] shadow-2xl shadow-black/80 sm:rounded-2xl sm:border ${
          visualState === 'open'
            ? 'translate-y-0 opacity-100 sm:scale-100'
            : 'translate-y-full opacity-100 sm:translate-y-0 sm:scale-[0.98] sm:opacity-0'
        }`}
      >
        <div
          className="flex shrink-0 justify-center bg-[#1E1813] pt-2.5 pb-0.5 sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1 w-10 rounded-full bg-[#C99E44]/30" />
        </div>

        {/* Fixed Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#1E1813] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C99E44]/40 bg-[#120F0C] text-[#C99E44]">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#C99E44] uppercase">
                {BRAND.name}
              </p>
              <h2
                id="barber-login-title"
                className="font-display text-lg font-bold text-[#F8F5EF] sm:text-xl"
              >
                Área do Barbeiro
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de acesso"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C99E44]/20 bg-[#1B1612] text-[#A89E90] transition-[transform,border-color,color] duration-150 hover:border-[#C99E44]/65 hover:text-[#F8F5EF] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Single Scrollable Body (never clips top error alert) */}
        <div
          ref={bodyScrollRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-5 space-y-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-5"
        >
          <p className="text-sm leading-relaxed text-[#A89E90]">
            Entre com seu e-mail e senha cadastrados para gerenciar horários, agendamentos e cortes.
          </p>

          {errorMsg && (
            <div
              role="alert"
              data-testid="barber-login-error"
              className="rounded-xl border border-rose-500/35 bg-rose-950/60 px-3.5 py-2.5 text-sm leading-snug text-rose-200"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="barber-login-email"
                className="mb-1.5 block text-xs font-medium text-[#A89E90]"
              >
                E-mail
              </label>
              <input
                id="barber-login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seuemail@barbeariamaciano.com"
                disabled={submitting}
                className="min-h-[44px] w-full rounded-xl border border-[#C99E44]/20 bg-[#120F0C] px-3.5 py-2.5 text-base sm:text-sm text-[#F8F5EF] placeholder:text-[#A89E90]/55 transition-colors duration-150 focus:border-[#C99E44] focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="barber-login-password"
                className="mb-1.5 block text-xs font-medium text-[#A89E90]"
              >
                Senha
              </label>
              <div className="relative">
                <input
                  id="barber-login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  disabled={submitting}
                  className="min-h-[44px] w-full rounded-xl border border-[#C99E44]/20 bg-[#120F0C] py-2.5 pl-3.5 pr-12 text-base sm:text-sm text-[#F8F5EF] placeholder:text-[#A89E90]/55 transition-colors duration-150 focus:border-[#C99E44] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0.5 my-auto inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-[#A89E90] transition-colors duration-150 hover:text-[#C99E44] focus-visible:outline-2 focus-visible:outline-[#C99E44]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#C99E44] px-5 py-3 text-sm font-semibold text-[#14100C] transition-[transform,background-color] duration-150 hover:bg-[#E0B866] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F5EF]"
            >
              {submitting ? 'Entrando...' : 'Entrar no Painel'}
            </button>
          </form>

          <BarberInstallButton pwa={pwa} variant="login" />
        </div>
      </div>
    </div>
  );
}
