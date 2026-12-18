import { useEffect, useState } from 'react';
import { BRAND, NAV_LINKS, buildWhatsAppUrl } from '../data/siteData';
import type { BusinessStatus } from '../utils/businessHours';
import { CloseIcon, InstagramIcon, MenuIcon, WhatsAppIcon } from './Icons';
import { StatusPill } from './StatusPill';

interface HeaderProps {
  status: BusinessStatus;
}

export function Header({ status }: HeaderProps) {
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
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b border-[#3A291E]/85 bg-[#12100E]/95"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left Zone: Circular Logo + Full Unclipped Brand Name + Compact Status Pill */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <a
            href="#inicio"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44] rounded-md"
          >
            <span className="block h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full aspect-square overflow-hidden border border-[#C99E44]/60 bg-[#1B1410]">
              <img
                src={BRAND.logoSrc}
                alt="Brasão Barbearia Maciano"
                loading="eager"
                decoding="sync"
                className="h-full w-full object-cover object-center"
              />
            </span>
            <span className="font-display text-[15px] sm:text-lg font-bold tracking-tight text-[#F5EFE6] whitespace-nowrap">
              {BRAND.name}
            </span>
          </a>

          <StatusPill status={status} variant="compact" />
        </div>

        {/* Center Zone (Desktop): Clean Horizontal Nav */}
        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#C7B9A5]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap py-1 transition-colors duration-200 hover:text-[#F5EFE6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C99E44]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Zone (Desktop): Instagram SVG + Primary CTA */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram oficial ${BRAND.instagramHandle}`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#3A291E] bg-[#1B1410] text-[#C7B9A5] transition-colors duration-200 hover:border-[#C99E44]/60 hover:text-[#C99E44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
          >
            <InstagramIcon className="w-[18px] h-[18px]" />
          </a>
          <a
            href="#cursos"
            className="inline-flex items-center justify-center rounded-lg bg-[#C99E44] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#12100E] whitespace-nowrap transition-colors duration-200 hover:bg-[#D8B059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFE6]"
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
          className="inline-flex md:hidden h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#3A291E] bg-[#1B1410] text-[#F5EFE6] transition-colors duration-200 hover:border-[#C99E44]/60 hover:text-[#C99E44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
        >
          {mobileOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div
          id="mobile-menu-drawer"
          className="md:hidden border-t border-[#3A291E] bg-[#16110E] px-4 pt-3 pb-5"
        >
          <nav aria-label="Menu mobile" className="flex flex-col divide-y divide-[#3A291E]/60">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-between py-2.5 text-base font-medium text-[#F5EFE6] transition-colors duration-150 hover:text-[#C99E44]"
              >
                <span>{link.label}</span>
                <span className="text-xs text-[#C99E44]/70" aria-hidden="true">
                  →
                </span>
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#3A291E] pt-4">
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2.5 w-full min-h-[44px] px-5 py-3 text-center text-sm font-medium leading-snug box-border overflow-hidden rounded-lg border border-[#3A291E] bg-[#1B1410] text-[#F5EFE6] transition-colors duration-200 hover:border-[#C99E44]/60"
            >
              <InstagramIcon className="w-4 h-4 shrink-0 text-[#C99E44]" />
              <span>Instagram {BRAND.instagramHandle}</span>
            </a>

            <a
              href={whatsappEnrollHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2.5 w-full min-h-[44px] px-5 py-3.5 text-center text-sm font-semibold leading-snug box-border overflow-hidden rounded-lg bg-[#C99E44] text-[#12100E] transition-colors duration-200 hover:bg-[#D8B059]"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>Garantir Vaga pelo WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
