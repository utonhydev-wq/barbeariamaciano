import { BRAND, buildWhatsAppUrl } from '../data/siteData';
import type { BusinessStatus } from '../utils/businessHours';
import { GoogleStarIcon, InstagramIcon, MapPinIcon, WhatsAppIcon } from './Icons';

interface LocationAndFooterProps {
  status: BusinessStatus;
}

export function LocationAndFooter({ status }: LocationAndFooterProps) {
  const whatsappDirectHref = buildWhatsAppUrl(
    'Olá Adriano! Vim pelo site da Barbearia Maciano e gostaria de informações sobre os cursos de barbeiro.'
  );

  return (
    <>
      <section
        id="localizacao"
        className="scroll-mt-20 relative border-t border-[#3A291E]/75 bg-[#12100E] py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="reveal-item mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl leading-tight font-bold text-[#F5EFE6] text-balance sm:text-4xl">
              Localização e Horário de Atendimento
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C7B9A5] sm:text-base">
              Venha conhecer nossa barbearia presencialmente em Jardim Jordão ou fale conosco pelos
              canais oficiais.
            </p>
          </div>

          <div className="mt-11 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Info & Official Channels Card — clean static border, NO Border Beam */}
            <div className="reveal-item flex flex-col justify-between rounded-2xl border border-[#3A291E] bg-[#1B1410] p-6 sm:p-8 lg:col-span-5">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-semibold tracking-[0.14em] text-[#C99E44]">
                    Endereço Oficial
                  </h3>
                  <p className="mt-2 text-base font-medium leading-relaxed text-[#F5EFE6]">
                    {BRAND.address}
                  </p>
                </div>

                <div className="border-t border-[#3A291E]/80 pt-5">
                  <h3 className="text-xs font-semibold tracking-[0.14em] text-[#C99E44]">
                    Horário de Funcionamento
                  </h3>
                  <p className="mt-2 text-base font-medium text-[#F5EFE6]">
                    {BRAND.hoursSummary}
                  </p>
                  <p
                    className={`mt-1.5 text-sm font-medium tabular-nums ${
                      status.isOpen ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {status.fullLabel}
                  </p>
                </div>

                <div className="border-t border-[#3A291E]/80 pt-5">
                  <h3 className="text-xs font-semibold tracking-[0.14em] text-[#C99E44]">
                    Canais Oficiais
                  </h3>
                  <div className="mt-3.5 flex flex-col gap-2.5">
                    <a
                      href={whatsappDirectHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2.5 w-full min-h-[46px] px-5 py-3 text-center text-sm font-semibold leading-snug box-border overflow-hidden rounded-xl bg-[#C99E44] text-[#12100E] transition-colors duration-200 hover:bg-[#D8B059] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFE6]"
                    >
                      <WhatsAppIcon className="h-4 w-4 shrink-0" />
                      <span>WhatsApp {BRAND.phoneDisplay}</span>
                    </a>

                    <a
                      href={BRAND.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2.5 w-full min-h-[46px] px-5 py-3 text-center text-sm font-medium leading-snug box-border overflow-hidden rounded-xl border border-[#3A291E] bg-[#251A13] text-[#F5EFE6] transition-colors duration-200 hover:border-[#C99E44]/60 hover:text-[#C99E44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
                    >
                      <MapPinIcon className="h-4 w-4 shrink-0 text-[#C99E44]" />
                      <span>Abrir Rota no Google Maps</span>
                    </a>

                    <a
                      href={BRAND.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2.5 w-full min-h-[46px] px-5 py-3 text-center text-sm font-medium leading-snug box-border overflow-hidden rounded-xl border border-[#3A291E] bg-[#12100E] text-[#F5EFE6] transition-colors duration-200 hover:border-[#C99E44]/60 hover:text-[#C99E44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
                    >
                      <InstagramIcon className="h-4 w-4 shrink-0 text-[#C99E44]" />
                      <span>Instagram {BRAND.instagramHandle}</span>
                    </a>

                    <a
                      href={BRAND.googleReviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2.5 w-full min-h-[46px] px-5 py-3 text-center text-sm font-medium leading-snug box-border overflow-hidden rounded-xl border border-[#3A291E] bg-[#12100E] text-[#F5EFE6] transition-colors duration-200 hover:border-[#C99E44]/60 hover:text-[#C99E44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
                    >
                      <GoogleStarIcon className="h-4 w-4 shrink-0 text-[#C99E44]" />
                      <span>Avaliar no Google</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Embedded Google Map */}
            <div
              className="reveal-item flex flex-col overflow-hidden rounded-2xl border border-[#3A291E] bg-[#1B1410] lg:col-span-7"
              style={{ '--reveal-delay': '80ms' } as React.CSSProperties}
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
        className="border-t border-[#3A291E] bg-[#0F0C0A]"
        style={{ paddingBottom: 'calc(1.75rem + env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 border-b border-[#3A291E]/75 pb-8 md:flex-row">
            {/* Brand Identity */}
            <div className="flex flex-col items-center gap-3 text-center md:flex-row md:text-left">
              <span className="block h-12 w-12 shrink-0 rounded-full aspect-square overflow-hidden border border-[#C99E44]/60 bg-[#1B1410]">
                <img
                  src={BRAND.logoSrc}
                  alt="Brasão Barbearia Maciano"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </span>
              <div>
                <p className="font-display text-lg font-bold text-[#F5EFE6]">
                  {BRAND.name} — Tradição desde {BRAND.foundedYear}
                </p>
                <p className="mt-0.5 text-xs sm:text-sm text-[#C7B9A5]">{BRAND.addressShort}</p>
              </div>
            </div>

            {/* Symmetric Social Icons */}
            <div className="flex items-center gap-3">
              <a
                href={whatsappDirectHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp oficial ${BRAND.phoneDisplay}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#3A291E] bg-[#1B1410] text-[#C7B9A5] transition-colors duration-200 hover:border-[#C99E44] hover:text-[#C99E44]"
              >
                <WhatsAppIcon className="h-[18px] w-[18px]" />
              </a>
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram ${BRAND.instagramHandle}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#3A291E] bg-[#1B1410] text-[#C7B9A5] transition-colors duration-200 hover:border-[#C99E44] hover:text-[#C99E44]"
              >
                <InstagramIcon className="h-[18px] w-[18px]" />
              </a>
              <a
                href={BRAND.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir localização no Google Maps"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#3A291E] bg-[#1B1410] text-[#C7B9A5] transition-colors duration-200 hover:border-[#C99E44] hover:text-[#C99E44]"
              >
                <MapPinIcon className="h-[18px] w-[18px]" />
              </a>
              <a
                href={BRAND.googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Avaliar a Barbearia Maciano no Google"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#3A291E] bg-[#1B1410] text-[#C7B9A5] transition-colors duration-200 hover:border-[#C99E44] hover:text-[#C99E44]"
              >
                <GoogleStarIcon className="h-[18px] w-[18px]" />
              </a>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-2 text-center text-xs text-[#C7B9A5]/80 sm:flex-row sm:text-left">
            <p>
              © {new Date().getFullYear()} {BRAND.name}. Todos os direitos reservados.
            </p>
            <p>Instrutor: {BRAND.instructorFullName} · Jardim Jordão, Jaboatão – PE</p>
          </div>
        </div>
      </footer>
    </>
  );
}
