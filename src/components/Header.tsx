import { CalendarDays } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BRAND, NAV_LINKS, buildWhatsAppUrl } from '../data/siteData';
import type { BusinessStatus } from '../utils/businessHours';
import { CloseIcon, InstagramIcon, MenuIcon, WhatsAppIcon } from './Icons';
import { StatusPill } from './StatusPill';

interface HeaderProps {
  status: BusinessStatus;
  onOpenBooking: () => void;
}

export function Header({ status, onOpenBooking }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const whatsappEnrollHref = buildWhatsAppUrl(
    'Olá Adriano! Quero garantir minha vaga nos cursos da Barbearia Maciano. Pode me passar as próximas turmas?'
  );

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-30 border-b border-[#D4A853]/[0.14] bg-[#120F0C]/95"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3 xl:gap-5 px-3 py-3 sm:px-6 lg:px-8">
          {/* Left Zone: Circular Logo + Full Unclipped Brand Name + Compact Status Pill */}
          <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2.5">
            <a
              href="#inicio"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
            >
              <span className="block h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full aspect-square overflow-hidden border border-[#D4A853]/50 bg-[#120F0C]">
                <img
                  src={BRAND.logoSrc}
                  alt="Brasão Barbearia Maciano"
                  loading="eager"
                  decoding="sync"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </span>
              <span className="font-display text-[15px] sm:text-lg font-bold tracking-tight text-[#F8F5EF] whitespace-nowrap">
                {BRAND.name}
              </span>
            </a>

            <StatusPill status={status} variant="compact" />
          </div>

          {/* Center Zone (Desktop): Clean Horizontal Nav */}
          <nav
            aria-label="Navegação principal"
            className="hidden xl:flex items-center gap-4 text-[13px] font-medium text-[#A89E90]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap py-1 transition-colors duration-200 hover:text-[#F8F5EF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A853]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Zone (Desktop): Instagram SVG + Agende seu Corte + Primary CTA */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram oficial ${BRAND.instagramHandle}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D4A853]/[0.16] bg-[#1B1612] text-[#A89E90] transition-[transform,border-color,color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853]/60 hover:bg-[#221C16] hover:text-[#D4A853] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
            >
              <InstagramIcon className="w-[18px] h-[18px] shrink-0" />
            </a>
            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D4A853]/40 bg-[#1B1612] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#F8F5EF] whitespace-nowrap transition-[transform,border-color,background-color,color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853] hover:bg-[#221C16] hover:text-[#D4A853] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
            >
              <CalendarDays className="h-4 w-4 shrink-0 text-[#D4A853]" aria-hidden="true" />
              <span>Agende seu Corte</span>
            </button>
            <a
              href="#cursos"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#D4A853] px-4 py-2 text-xs sm:text-sm font-semibold text-[#14100C] whitespace-nowrap transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[#E0B866] active:scale-[0.98] active:bg-[#C2953E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F5EF]"
            >
              Garantir Vaga
            </a>
          </div>

          {/* Mobile Hamburger Button (min 44x44 touch target) */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu-drawer"
            aria-label={mobileOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            className="inline-flex md:hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#D4A853]/[0.18] bg-[#1B1612] text-[#F8F5EF] transition-[transform,border-color,color,background-color] duration-200 hover:border-[#D4A853]/60 hover:bg-[#221C16] hover:text-[#D4A853] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
          >
            {mobileOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay (z-40) — starts right below sticky header so close toggle stays crisp & clickable */}
      <div
        aria-hidden={!mobileOpen}
        style={{ top: 'calc(4.25rem + env(safe-area-inset-top))' }}
        className={`fixed inset-x-0 bottom-0 z-40 md:hidden ${
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {/* Solid translucent backdrop — fades quickly without covering header */}
        <div
          onClick={() => setMobileOpen(false)}
          data-state={mobileOpen ? 'open' : 'closed'}
          className={`modal-backdrop absolute inset-0 bg-[#0B0907]/75 ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Opaque Drawer Card sliding cleanly below header */}
        <div
          id="mobile-menu-drawer"
          role="dialog"
          aria-modal={mobileOpen}
          aria-label="Menu de navegação mobile"
          data-state={mobileOpen ? 'open' : 'closed'}
          style={{
            maxHeight: '100%',
            paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))',
          }}
          className={`modal-sheet-card relative flex flex-col overflow-hidden border-b border-[#D4A853]/[0.18] bg-[#1B1612] shadow-2xl shadow-black/60 ${
            mobileOpen ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'
          }`}
        >
          <div className="sidebar-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pt-3 pb-2">
            <nav
              aria-label="Menu mobile"
              className="flex flex-col divide-y divide-[#D4A853]/[0.12]"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[46px] items-center justify-between py-2.5 text-base font-medium text-[#F8F5EF] transition-colors duration-150 hover:text-[#D4A853]"
                >
                  <span>{link.label}</span>
                  <span className="text-xs text-[#D4A853]/75" aria-hidden="true">
                    →
                  </span>
                </a>
              ))}
            </nav>

            <div className="mt-4 flex flex-col gap-2.5 border-t border-[#D4A853]/[0.14] pt-4">
              <button
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBooking();
                }}
                className="flex items-center justify-center gap-2.5 w-full min-h-[46px] cursor-pointer px-5 py-3 text-center text-sm font-semibold leading-snug box-border overflow-hidden rounded-xl border border-[#D4A853]/45 bg-[#221C16] text-[#F8F5EF] transition-[transform,border-color,color] duration-200 hover:border-[#D4A853] hover:text-[#D4A853] active:scale-[0.98]"
              >
                <CalendarDays className="w-[18px] h-[18px] shrink-0 text-[#D4A853]" aria-hidden="true" />
                <span>Agende seu Corte</span>
              </button>

              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2.5 w-full min-h-[44px] px-5 py-3 text-center text-sm font-medium leading-snug box-border overflow-hidden rounded-xl border border-[#D4A853]/[0.18] bg-[#16120E] text-[#F8F5EF] transition-[transform,border-color] duration-200 hover:border-[#D4A853]/60 active:scale-[0.98]"
              >
                <InstagramIcon className="w-[18px] h-[18px] shrink-0 text-[#D4A853]" />
                <span>Instagram {BRAND.instagramHandle}</span>
              </a>

              <a
                href={whatsappEnrollHref}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2.5 w-full min-h-[46px] px-5 py-3.5 text-center text-sm font-semibold leading-snug box-border overflow-hidden rounded-xl bg-[#D4A853] text-[#14100C] transition-[transform,background-color] duration-200 hover:bg-[#E0B866] active:scale-[0.98] active:bg-[#C2953E]"
              >
                <WhatsAppIcon className="w-[18px] h-[18px] shrink-0" />
                <span>Garantir Vaga pelo WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
