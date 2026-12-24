import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { BarberPwaInstallState } from '../hooks/useBarberPwaInstall';
import { CloseIcon } from './Icons';

interface BarberInstallButtonProps {
  pwa: BarberPwaInstallState;
  variant: 'login' | 'header';
}

type GuideMode = 'ios' | 'chromium' | null;

const GUIDE_CLOSE_MS = 160;

function SmartphoneDownloadIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M12 7.5v6.5" />
      <path d="M9.5 11.5 12 14l2.5-2.5" />
      <path d="M10.5 18h3" />
    </svg>
  );
}

/**
 * Discreet "Baixar App" button rendered EXCLUSIVELY inside the Barber Login Modal
 * and the Barber Admin Panel header. Automatically hides when already installed.
 */
export function BarberInstallButton({ pwa, variant }: BarberInstallButtonProps) {
  const [guideMode, setGuideMode] = useState<GuideMode>(null);
  const [renderedMode, setRenderedMode] = useState<GuideMode>(null);
  const [visualState, setVisualState] = useState<'open' | 'closed'>('closed');
  const closeTimerRef = useRef<number | null>(null);

  const openGuide = useCallback((mode: Exclude<GuideMode, null>) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setGuideMode(mode);
    setRenderedMode(mode);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setVisualState('open');
      });
    });
  }, []);

  const closeGuide = useCallback(() => {
    setGuideMode(null);
    setVisualState('closed');
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setRenderedMode(null);
      closeTimerRef.current = null;
    }, GUIDE_CLOSE_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!guideMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeGuide();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [guideMode, closeGuide]);

  if (pwa.isInstalled) {
    return null;
  }

  const handleClick = async () => {
    const outcome = await pwa.triggerInstall();
    if (outcome === 'ios-guide') {
      openGuide('ios');
    } else if (outcome === 'manual-guide') {
      openGuide('chromium');
    }
  };

  return (
    <>
      {variant === 'login' ? (
        <div className="pt-1">
          <button
            type="button"
            onClick={handleClick}
            data-testid="barber-install-app-login"
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#C99E44]/40 bg-[#1B1612] px-4 py-2.5 text-sm font-medium text-[#F8F5EF] transition-[transform,border-color,background-color,color] duration-150 hover:border-[#C99E44] hover:bg-[#221C16] hover:text-[#E0B866] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
          >
            <SmartphoneDownloadIcon className="h-4 w-4 shrink-0 text-[#C99E44]" />
            <span>Baixar App</span>
          </button>
          <p className="mt-2 text-center text-[11px] leading-relaxed text-[#A89E90]/85">
            Instale no celular para abrir o painel direto no dia a dia
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          data-testid="barber-install-app-header"
          aria-label="Baixar App Maciano Admin"
          title="Baixar App"
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-[#C99E44]/35 bg-[#181411] text-xs font-medium text-[#F8F5EF] transition-[transform,border-color,background-color,color] duration-150 hover:border-[#C99E44] hover:bg-[#221C16] hover:text-[#E0B866] active:scale-[0.97] sm:h-10 sm:w-auto sm:px-3.5 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
        >
          <SmartphoneDownloadIcon className="h-4 w-4 shrink-0 text-[#C99E44]" />
          <span className="hidden sm:inline">Baixar App</span>
        </button>
      )}

      {renderedMode &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={`fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4 ${
              guideMode ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div
              onClick={closeGuide}
              data-state={visualState}
              aria-hidden="true"
              className={`modal-backdrop fixed inset-0 bg-[#0B0907]/75 ${
                visualState === 'open' ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="install-guide-title"
              data-testid="barber-install-guide-modal"
              data-state={visualState}
              className={`modal-sheet-card relative z-10 flex max-h-[88dvh] w-full max-w-sm flex-col overflow-hidden rounded-t-[24px] border-t border-x border-[#C99E44]/25 bg-[#18130F] shadow-2xl shadow-black/80 sm:rounded-2xl sm:border ${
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

              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#1E1813] px-5 py-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C99E44]/35 bg-[#12100E] text-[#C99E44]">
                    <SmartphoneDownloadIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-[0.12em] text-[#C99E44] uppercase">
                      Maciano Admin
                    </p>
                    <h3
                      id="install-guide-title"
                      className="font-display text-base font-bold text-[#F8F5EF]"
                    >
                      {renderedMode === 'ios' ? 'Instalar no iPhone / iPad' : 'Instalar Aplicativo'}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeGuide}
                  aria-label="Fechar instruções de instalação"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C99E44]/20 bg-[#1B1612] text-[#A89E90] transition-[transform,border-color,color] duration-150 hover:border-[#C99E44]/65 hover:text-[#F8F5EF] active:scale-[0.95]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-5">
                {renderedMode === 'ios' ? (
                  <ol className="space-y-3.5 text-sm leading-relaxed text-[#F8F5EF]/90">
                    <li className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C99E44]/15 text-xs font-bold text-[#E0B866]">
                        1
                      </span>
                      <span className="min-w-0">
                        No Safari, toque no botão <strong className="text-[#F8F5EF]">Compartilhar</strong> (quadrado com seta para cima na barra inferior).
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C99E44]/15 text-xs font-bold text-[#E0B866]">
                        2
                      </span>
                      <span className="min-w-0">
                        Role as opções e toque em{' '}
                        <strong className="text-[#F8F5EF]">Adicionar à Tela de Início</strong>.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C99E44]/15 text-xs font-bold text-[#E0B866]">
                        3
                      </span>
                      <span className="min-w-0">
                        Confirme tocando em <strong className="text-[#F8F5EF]">Adicionar</strong> no canto superior direito para abrir o painel com 1 toque.
                      </span>
                    </li>
                  </ol>
                ) : (
                  <div className="space-y-3 text-sm leading-relaxed text-[#F8F5EF]/90">
                    <p className="text-[#A89E90]">
                      Para instalar o atalho <strong className="text-[#F8F5EF]">Maciano Admin</strong> neste navegador:
                    </p>
                    <div className="rounded-xl border border-[#C99E44]/20 bg-[#120F0C] p-3.5 text-sm text-[#F8F5EF]">
                      Abra o menu do navegador (<strong className="text-[#E0B866]">⋮</strong>) e toque em{' '}
                      <strong className="text-[#E0B866]">Instalar aplicativo</strong> ou{' '}
                      <strong className="text-[#E0B866]">Adicionar à tela inicial</strong>.
                    </div>
                  </div>
                )}
              </div>

              <div className="shrink-0 border-t border-white/[0.08] bg-[#16110D] px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  onClick={closeGuide}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#C99E44] px-4 py-2.5 text-sm font-semibold text-[#14100C] transition-[transform,background-color] duration-150 hover:bg-[#E0B866] active:scale-[0.98]"
                >
                  Entendi
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
