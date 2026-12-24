import { CalendarDays } from 'lucide-react';
import { BRAND } from '../data/siteData';
import type { BusinessStatus } from '../utils/businessHours';
import { BarberLineArtBackdrop, PlayOutlineIcon } from './Icons';
import { StatusPill } from './StatusPill';

interface HeroSectionProps {
  status: BusinessStatus;
  onOpenBooking: () => void;
}

const INFO_ITEMS = [
  'Tradição desde 2002',
  '12 Aulas de 2h30 (30h totais)',
  'Parcelamento no Cartão',
  'Jardim Jordão, Jaboatão – PE',
] as const;

export function HeroSection({ status, onOpenBooking }: HeroSectionProps) {
  return (
    <section
      id="inicio"
      className="hero-backdrop relative overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24"
    >
      {/* Subtle classical architectural framing & ultra-thin barber line-art */}
      <div
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="mx-auto h-full max-w-6xl border-x border-[#D4A853]/[0.07]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] max-w-[92vw] text-[#D4A853] opacity-[0.05]">
          <BarberLineArtBackdrop className="w-full h-auto" />
        </div>
      </div>

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        {/* Live Full Status Pill right above the emblem & headline */}
        <div className="flex justify-center">
          <StatusPill status={status} variant="full" />
        </div>

        {/* Circular Crest Emblem — float applied ONLY on outer container, never on <img> */}
        <div className="mt-7 sm:mt-8 flex justify-center">
          <div className="crest-float-wrapper relative p-1.5 rounded-full border border-[#D4A853]/30 bg-[#1B1612]">
            <div className="h-28 w-28 sm:h-34 sm:w-34 rounded-full aspect-square overflow-hidden border border-[#D4A853]/70 bg-[#120F0C]">
              <img
                src={BRAND.logoSrc}
                alt="Barbearia Maciano — Tradição desde 2002"
                loading="eager"
                decoding="sync"
                className="h-full w-full rounded-full object-contain object-center"
              />
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs sm:text-sm font-medium tracking-[0.06em] sm:tracking-[0.14em] text-[#D4A853] text-balance tabular-nums">
          Tradição desde 2002 · Barbearia Clássica e Rápida
        </p>

        {/* Main High-Impact Headline */}
        <h1 className="font-display mx-auto mt-4 max-w-3xl text-[2.1rem] leading-[1.12] font-bold tracking-tight text-[#F8F5EF] text-balance sm:text-5xl lg:text-[3.5rem]">
          Torne-se um Barbeiro Profissional.{' '}
          <span className="text-[#D4A853]">Prático e Rápido.</span>
        </h1>

        {/* Direct Subtitle (max 2 balanced lines on desktop) */}
        <p className="mx-auto mt-5 max-w-[44rem] text-base leading-relaxed text-[#A89E90] text-balance sm:text-lg tabular-nums">
          Aprenda na prática com {BRAND.instructor} e a tradição de mais de 20 anos da{' '}
          {BRAND.name} — do zero ao seu próprio negócio em 30 horas de formação.
        </p>

        {/* 1 Primary CTA + 2 Compact Secondary Actions side-by-side on mobile without overflow */}
        <div className="mx-auto mt-8 flex max-w-md flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
          <a
            href="#cursos"
            className="cta-gold-shimmer flex items-center justify-center gap-2.5 w-full sm:w-auto min-h-[50px] px-7 py-3.5 text-center text-sm sm:text-base font-semibold leading-snug box-border overflow-hidden rounded-xl bg-[#D4A853] text-[#14100C] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[#E0B866] active:scale-[0.98] active:bg-[#C2953E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F5EF]"
          >
            <span className="relative z-10">Quero Me Inscrever</span>
          </a>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3.5">
            <button
              type="button"
              onClick={onOpenBooking}
              className="flex min-w-0 items-center justify-center gap-1.5 sm:gap-2 min-h-[48px] sm:min-h-[50px] cursor-pointer px-3 sm:px-5 py-3 text-center text-xs sm:text-sm font-medium leading-tight box-border overflow-hidden rounded-xl border border-[#D4A853]/45 bg-[#1B1612] text-[#F8F5EF] transition-[transform,border-color,background-color,color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853] hover:bg-[#221C16] hover:text-[#D4A853] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
            >
              <CalendarDays className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 text-[#D4A853]" aria-hidden="true" />
              <span>Agende seu Corte</span>
            </button>

            <a
              href="#apresentacao"
              className="flex min-w-0 items-center justify-center gap-1.5 sm:gap-2 min-h-[48px] sm:min-h-[50px] px-3 sm:px-5 py-3 text-center text-xs sm:text-sm font-medium leading-tight box-border overflow-hidden rounded-xl border border-[#D4A853]/30 bg-[#1B1612] text-[#F8F5EF] transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853]/75 hover:bg-[#221C16] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
            >
              <PlayOutlineIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 text-[#D4A853]" />
              <span>Assistir Vídeo</span>
            </a>
          </div>
        </div>

        {/* Compact Real Info Strip */}
        <div className="mt-10 sm:mt-12 rounded-xl border border-[#D4A853]/[0.14] bg-[#1B1612]/80 px-4 py-3.5">
          <ul className="grid grid-cols-1 gap-y-2.5 gap-x-4 text-xs sm:text-[13px] font-medium text-[#A89E90] sm:grid-cols-2 lg:flex lg:flex-nowrap lg:items-center lg:justify-center lg:gap-x-4">
            {INFO_ITEMS.map((item, idx) => (
              <li
                key={item}
                className="flex min-w-0 items-center justify-center gap-2.5 sm:whitespace-nowrap tabular-nums"
              >
                {idx > 0 && (
                  <span
                    className="hidden lg:inline-block h-1 w-1 shrink-0 rounded-full bg-[#D4A853]/70"
                    aria-hidden="true"
                  />
                )}
                <span className="text-[#F8F5EF]/90">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
