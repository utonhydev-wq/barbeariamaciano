import type { CSSProperties } from 'react';
import { COURSES, buildWhatsAppUrl } from '../data/siteData';
import { CheckMarkIcon, WhatsAppIcon } from './Icons';

export function CoursesSection() {
  return (
    <section
      id="cursos"
      className="scroll-mt-20 relative border-t border-[#3A291E]/75 bg-[#12100E] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="reveal-item mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl leading-tight font-bold text-[#F5EFE6] text-balance sm:text-4xl">
            Escolha o Nível Ideal para Sua Formação
          </h2>
          <p className="mt-3.5 text-sm leading-relaxed text-[#C7B9A5] sm:text-base">
            Quatro níveis progressivos presenciais em Jardim Jordão, com prática direta na bancada
            e opção de parcelamento no cartão.
          </p>
        </div>

        {/* 4 Main Course Cards — Pure CSS Border Beam applied EXCLUSIVELY here */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {COURSES.map((course, index) => {
            const isFeatured = Boolean(course.highlight);
            const whatsappHref = buildWhatsAppUrl(course.whatsappMessage);

            return (
              <article
                key={course.id}
                className={`reveal-item relative flex flex-col rounded-2xl border p-6 transition-transform duration-200 hover:-translate-y-0.5 ${
                  isFeatured
                    ? 'border-[#C99E44]/55 bg-[#251A13]'
                    : 'border-[#3A291E] bg-[#1B1410]'
                }`}
                style={
                  {
                    '--reveal-delay': `${index * 70}ms`,
                  } as CSSProperties
                }
              >
                {/* Border Beam layer (compositor-only rotation masked to 1.5px rim) */}
                <span className="course-beam-mask" aria-hidden="true">
                  <span
                    className={`course-beam-spinner ${
                      isFeatured ? 'course-beam-spinner--featured' : ''
                    }`}
                    style={
                      {
                        '--beam-duration': course.beamDuration,
                        '--beam-delay': course.beamDelay,
                      } as CSSProperties
                    }
                  />
                </span>

                <div className="relative z-10 flex flex-1 flex-col">
                  {/* Top descriptor / discreet highlight badge */}
                  <div className="flex items-center justify-between gap-2 min-h-[26px]">
                    {course.badge ? (
                      <span className="inline-block rounded-md border border-[#C99E44]/50 bg-[#C99E44]/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#E7C679] whitespace-nowrap">
                        {course.badge}
                      </span>
                    ) : (
                      <span className="text-xs font-semibold tracking-[0.12em] text-[#C99E44]/85">
                        {course.level}
                      </span>
                    )}
                  </div>

                  {/* Course Title & Price (aligned cleanly across all 4 cards) */}
                  <h3 className="font-display mt-3 text-[1.4rem] xl:text-[1.32rem] leading-tight font-bold text-[#F5EFE6] whitespace-nowrap">
                    {course.name}
                  </h3>

                  <div className="mt-3 flex flex-col gap-0.5 border-b border-[#3A291E]/85 pb-4">
                    <span className="text-3xl font-bold tracking-tight text-[#C99E44] tabular-nums whitespace-nowrap">
                      {course.price}
                    </span>
                    <span className="text-xs text-[#C7B9A5]">parcelável no cartão</span>
                  </div>

                  {/* Summary */}
                  <p className="mt-4 text-sm leading-relaxed text-[#C7B9A5]">{course.summary}</p>

                  {/* Feature Checklist */}
                  <ul className="mt-5 flex-1 space-y-2.5">
                    {course.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm leading-snug text-[#F5EFE6]/92"
                      >
                        <CheckMarkIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#C99E44]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Pre-filled WhatsApp CTA — zero mobile overflow */}
                  <div className="mt-6 pt-2">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center justify-center gap-2.5 w-full min-h-[48px] px-5 py-3.5 text-center text-sm font-semibold leading-snug box-border overflow-hidden rounded-xl transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFE6] ${
                        isFeatured
                          ? 'cta-gold-shimmer bg-[#C99E44] text-[#12100E] hover:bg-[#D8B059]'
                          : 'border border-[#C99E44]/45 bg-[#251A13] text-[#F5EFE6] hover:border-[#C99E44] hover:bg-[#C99E44] hover:text-[#12100E]'
                      }`}
                    >
                      <WhatsAppIcon className="h-4 w-4 shrink-0 relative z-10" />
                      <span className="relative z-10">{course.ctaLabel}</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs sm:text-sm text-[#C7B9A5]">
          Ficou em dúvida sobre qual nível escolher? Fale diretamente com Adriano Maciano pelo
          WhatsApp ou tire sua dúvida no atendente ao lado.
        </p>
      </div>
    </section>
  );
}
