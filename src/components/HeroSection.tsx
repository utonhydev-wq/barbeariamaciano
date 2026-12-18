import { BRAND } from '../data/siteData';
import type { BusinessStatus } from '../utils/businessHours';
import { BarberLineArtBackdrop, PlayOutlineIcon } from './Icons';
import { StatusPill } from './StatusPill';

interface HeroSectionProps {
  status: BusinessStatus;
}

const INFO_ITEMS = [
  'Tradição desde 2002',
  '12 Aulas de 2h30 (30h totais)',
  'Parcelamento no Cartão',
  'Jardim Jordão, Jaboatão – PE',
] as const;

export function HeroSection({ status }: HeroSectionProps) {
  return (
    <section
      id="inicio"
      className="hero-backdrop relative overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24"
    >
      {/* Subtle classical architectural framing lines (pure CSS/SVG, pointer-events-none) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="mx-auto h-full max-w-6xl border-x border-[#C99E44]/[0.07]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] max-w-[92vw] text-[#C99E44]/[0.05]">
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
          <div className="crest-float-wrapper relative p-1.5 rounded-full border border-[#C99E44]/30 bg-[#1B1410]">
            <div className="h-28 w-28 sm:h-34 sm:w-34 rounded-full aspect-square overflow-hidden border border-[#C99E44]/75 bg-[#12100E]">
              <img
                src={BRAND.logoSrc}
                alt="Barbearia Maciano — Tradição desde 2002"
                loading="eager"
                decoding="sync"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs sm:text-sm font-medium tracking-[0.06em] sm:tracking-[0.14em] text-[#C99E44] text-balance">
          Tradição desde 2002 · Barbearia Clássica e Rápida
        </p>

        {/* Main High-Impact Headline */}
        <h1 className="font-display mx-auto mt-4 max-w-3xl text-[2.1rem] leading-[1.12] font-bold tracking-tight text-[#F5EFE6] text-balance sm:text-5xl lg:text-[3.5rem]">
          Torne-se um Barbeiro Profissional.{' '}
          <span className="text-[#C99E44]">Prático e Rápido.</span>
        </h1>

        {/* Direct Subtitle (max 2 lines on desktop) */}
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#C7B9A5] sm:text-lg">
          Aprenda na prática com {BRAND.instructor} e a tradição de mais de 20 anos da{' '}
          {BRAND.name} — do zero ao seu próprio negócio em 30 horas de formação.
        </p>

        {/* Primary & Secondary CTAs visible above the fold */}
        <div className="mx-auto mt-8 flex max-w-md flex-col items-stretch justify-center gap-3.5 sm:max-w-none sm:flex-row sm:items-center">
          <a
            href="#cursos"
            className="cta-gold-shimmer flex items-center justify-center gap-2.5 w-full sm:w-auto min-h-[50px] px-7 py-3.5 text-center text-sm sm:text-base font-semibold leading-snug box-border overflow-hidden rounded-xl bg-[#C99E44] text-[#12100E] transition-colors duration-200 hover:bg-[#D8B059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFE6]"
          >
            <span className="relative z-10">Quero Me Inscrever</span>
          </a>

          <a
            href="#apresentacao"
            className="flex items-center justify-center gap-2.5 w-full sm:w-auto min-h-[50px] px-6 py-3.5 text-center text-sm sm:text-base font-medium leading-snug box-border overflow-hidden rounded-xl border border-[#C99E44]/40 bg-[#1B1410] text-[#F5EFE6] transition-colors duration-200 hover:border-[#C99E44] hover:bg-[#251A13] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
          >
            <PlayOutlineIcon className="w-4 h-4 shrink-0 text-[#C99E44]" />
            <span>Assistir Apresentação</span>
          </a>
        </div>

        {/* Compact Real Info Strip */}
        <div className="mt-10 sm:mt-12 border-y border-[#3A291E]/85 bg-[#1B1410]/65 px-4 py-4">
          <ul className="grid grid-cols-1 gap-y-2.5 gap-x-4 text-xs sm:text-sm font-medium text-[#C7B9A5] sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:justify-center lg:gap-x-6">
            {INFO_ITEMS.map((item, idx) => (
              <li
                key={item}
                className="flex items-center justify-center gap-2.5 tabular-nums"
              >
                {idx > 0 && (
                  <span
                    className="hidden lg:inline-block h-1 w-1 rounded-full bg-[#C99E44]/70"
                    aria-hidden="true"
                  />
                )}
                <span className="text-[#F5EFE6]/90">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
