import { Lock } from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '../data/siteData';
import type { BusinessStatus } from '../utils/businessHours';
import { GoogleStarIcon, InstagramIcon, MapPinIcon, WhatsAppIcon } from './Icons';

interface LocationAndFooterProps {
  status: BusinessStatus;
  onOpenBarberArea: () => void;
}

export function LocationAndFooter({ status, onOpenBarberArea }: LocationAndFooterProps) {
  const whatsappDirectHref = buildWhatsAppUrl(
    'Olá Adriano! Vim pelo site da Barbearia Maciano e gostaria de informações sobre os cursos de barbeiro.'
  );

  return (
    <>
      <section
        id="localizacao"
        className="scroll-mt-20 relative border-t border-[#D4A853]/[0.14] bg-[#120F0C] py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="reveal-item mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl leading-tight font-bold text-[#F8F5EF] text-balance sm:text-4xl">
              Localização e{' '}
              <span className="text-[#D4A853]">Horário de Atendimento</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A89E90] sm:text-base">
              Venha conhecer nossa barbearia presencialmente em Jardim Jordão ou fale conosco pelos
              canais oficiais.
            </p>
          </div>

          <div className="mt-11 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Info & Official Channels Card — clean static border, NO Border Beam */}
            <div className="reveal-item flex min-w-0 flex-col justify-between rounded-2xl border border-[#D4A853]/[0.14] bg-[#1B1612] p-6 sm:p-8 lg:col-span-5">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-semibold tracking-[0.14em] text-[#D4A853]">
                    Endereço Oficial
                  </h3>
                  <p className="mt-2 text-base font-medium leading-relaxed text-[#F8F5EF] tabular-nums">
                    {BRAND.address}
                  </p>
                </div>

                <div className="border-t border-[#D4A853]/[0.12] pt-5">
                  <h3 className="text-xs font-semibold tracking-[0.14em] text-[#D4A853]">
                    Horário de Funcionamento
                  </h3>
                  <p className="mt-2 text-base font-medium text-[#F8F5EF] tabular-nums">
                    {BRAND.hoursSummary}
                  </p>
                  <p
                    className={`mt-1.5 text-sm font-medium tabular-nums ${
                      status.isOpen ? 'text-emerald-300' : 'text-rose-200'
                    }`}
                  >
                    {status.fullLabel}
                  </p>
                </div>

                <div className="border-t border-[#D4A853]/[0.12] pt-5">
                  <h3 className="text-xs font-semibold tracking-[0.14em] text-[#D4A853]">
                    Canais Oficiais
                  </h3>
                  <div className="mt-3.5 flex flex-col gap-2.5">
                    <a
                      href={whatsappDirectHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2.5 w-full min-h-[46px] px-5 py-3 text-center text-sm font-semibold leading-snug box-border overflow-hidden rounded-xl bg-[#D4A853] text-[#14100C] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[#E0B866] active:scale-[0.98] active:bg-[#C2953E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F5EF]"
                    >
                      <WhatsAppIcon className="h-[18px] w-[18px] shrink-0" />
                      <span className="tabular-nums">WhatsApp {BRAND.phoneDisplay}</span>
                    </a>

                    <a
                      href={BRAND.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2.5 w-full min-h-[46px] px-5 py-3 text-center text-sm font-medium leading-snug box-border overflow-hidden rounded-xl border border-[#D4A853]/[0.18] bg-[#221C16] text-[#F8F5EF] transition-[transform,border-color,color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853]/65 hover:text-[#D4A853] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
                    >
                      <MapPinIcon className="h-[18px] w-[18px] shrink-0 text-[#D4A853]" />
                      <span>Abrir Rota no Google Maps</span>
                    </a>

                    <a
                      href={BRAND.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2.5 w-full min-h-[46px] px-5 py-3 text-center text-sm font-medium leading-snug box-border overflow-hidden rounded-xl border border-[#D4A853]/[0.14] bg-[#16120E] text-[#F8F5EF] transition-[transform,border-color,color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853]/65 hover:text-[#D4A853] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
                    >
                      <InstagramIcon className="h-[18px] w-[18px] shrink-0 text-[#D4A853]" />
                      <span>Instagram {BRAND.instagramHandle}</span>
                    </a>

                    <a
                      href={BRAND.googleReviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2.5 w-full min-h-[46px] px-5 py-3 text-center text-sm font-medium leading-snug box-border overflow-hidden rounded-xl border border-[#D4A853]/[0.14] bg-[#16120E] text-[#F8F5EF] transition-[transform,border-color,color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853]/65 hover:text-[#D4A853] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
                    >
                      <GoogleStarIcon className="h-[18px] w-[18px] shrink-0 text-[#D4A853]" />
                      <span>Avaliar no Google</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Embedded Google Map */}
            <div
              className="reveal-item flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#D4A853]/[0.14] bg-[#1B1612] lg:col-span-7"
              style={{ '--reveal-delay': '70ms' } as React.CSSProperties}
            >
              <iframe
                title="Mapa de localização da Barbearia Maciano — R. São Bento, 106, Jardim Jordão, Jaboatão dos Guararapes - PE"
                src={BRAND.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[320px] w-full flex-1 border-0 sm:h-[380px] lg:h-full lg:min-h-[420px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Complete Editorial Footer */}
      <footer
        className="border-t border-[#D4A853]/[0.14] bg-[#0F0C09]"
        style={{ paddingBottom: 'calc(1.75rem + env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 border-b border-[#D4A853]/[0.12] pb-8 md:flex-row">
            {/* Brand Identity */}
            <div className="flex flex-col items-center gap-3 text-center md:flex-row md:text-left">
              <span className="block h-12 w-12 shrink-0 rounded-full aspect-square overflow-hidden border border-[#D4A853]/55 bg-[#120F0C]">
                <img
                  src={BRAND.logoSrc}
                  alt="Brasão Barbearia Maciano"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full rounded-full object-contain object-center"
                />
              </span>
              <div>
                <p className="font-display text-lg font-bold text-[#F8F5EF] tabular-nums">
                  {BRAND.name} — Tradição desde {BRAND.foundedYear}
                </p>
                <p className="mt-0.5 text-xs sm:text-sm text-[#A89E90] tabular-nums">
                  {BRAND.addressShort}
                </p>
              </div>
            </div>

            {/* Symmetric Social Icons */}
            <div className="flex items-center gap-3">
              <a
                href={whatsappDirectHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp oficial ${BRAND.phoneDisplay}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D4A853]/[0.16] bg-[#1B1612] text-[#A89E90] transition-[transform,border-color,color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853] hover:bg-[#221C16] hover:text-[#D4A853] active:scale-[0.96]"
              >
                <WhatsAppIcon className="h-[18px] w-[18px] shrink-0" />
              </a>
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram ${BRAND.instagramHandle}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D4A853]/[0.16] bg-[#1B1612] text-[#A89E90] transition-[transform,border-color,color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853] hover:bg-[#221C16] hover:text-[#D4A853] active:scale-[0.96]"
              >
                <InstagramIcon className="h-[18px] w-[18px] shrink-0" />
              </a>
              <a
                href={BRAND.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir localização no Google Maps"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D4A853]/[0.16] bg-[#1B1612] text-[#A89E90] transition-[transform,border-color,color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853] hover:bg-[#221C16] hover:text-[#D4A853] active:scale-[0.96]"
              >
                <MapPinIcon className="h-[18px] w-[18px] shrink-0" />
              </a>
              <a
                href={BRAND.googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Avaliar a Barbearia Maciano no Google"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D4A853]/[0.16] bg-[#1B1612] text-[#A89E90] transition-[transform,border-color,color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853] hover:bg-[#221C16] hover:text-[#D4A853] active:scale-[0.96]"
              >
                <GoogleStarIcon className="h-[18px] w-[18px] shrink-0" />
              </a>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-2.5 text-center text-xs text-[#A89E90]/85 sm:flex-row sm:text-left tabular-nums">
            <p>
              © {new Date().getFullYear()} {BRAND.name}. Todos os direitos reservados.
            </p>
            <div className="flex min-w-0 flex-col items-center gap-2 sm:flex-row sm:gap-4">
              <p>Instrutor: {BRAND.instructorFullName} · Jardim Jordão, Jaboatão – PE</p>
              <button
                type="button"
                onClick={onOpenBarberArea}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs text-[#A89E90]/70 transition-colors duration-150 hover:text-[#D4A853] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
              >
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Área do Barbeiro</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
