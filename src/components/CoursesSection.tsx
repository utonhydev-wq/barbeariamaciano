import type { CSSProperties } from 'react';
import { COURSES, buildWhatsAppUrl } from '../data/siteData';
import { CheckMarkIcon, WhatsAppIcon } from './Icons';

export function CoursesSection() {
  return (
    <section
      id="cursos"
      className="scroll-mt-20 relative border-t border-[#D4A853]/[0.14] bg-[#120F0C] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="reveal-item mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl leading-tight font-bold text-[#F8F5EF] text-balance sm:text-4xl">
            Escolha o Nível Ideal para{' '}
            <span className="text-[#D4A853]">Sua Formação</span>
          </h2>
          <p className="mt-3.5 text-sm leading-relaxed text-[#A89E90] sm:text-base">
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
                className={`reveal-item relative flex min-w-0 flex-col rounded-2xl border p-6 transition-transform duration-200 hover:-translate-y-0.5 ${
                  isFeatured
                    ? 'border-[#D4A853]/45 bg-[#221C16]'
                    : 'border-[#D4A853]/[0.14] bg-[#1B1612]'
                }`}
                style={
                  {
                    '--reveal-delay': `${index * 60}ms`,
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

                <div className="relative z-10 flex flex-1 flex-col min-w-0">
                  {/* Top descriptor / discreet highlight badge */}
                  <div className="flex items-center justify-between gap-2 min-h-[26px]">
                    {course.badge ? (
                      <span className="inline-block rounded-md border border-[#D4A853]/45 bg-[#D4A853]/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#E8C97E] whitespace-nowrap tabular-nums">
                        {course.badge}
                      </span>
                    ) : (
                      <span className="text-xs font-semibold tracking-[0.12em] text-[#D4A853]/90 tabular-nums">
                        {course.level}
                      </span>
                    )}
                  </div>

                  {/* Course Title & Price (aligned cleanly across all 4 cards) */}
                  <h3 className="font-display mt-3 text-[1.4rem] xl:text-[1.32rem] leading-tight font-bold text-[#F8F5EF] sm:whitespace-nowrap">
                    {course.name}
                  </h3>

                  <div className="mt-3 flex flex-col gap-0.5 border-b border-[#D4A853]/[0.14] pb-4">
                    <span className="text-3xl font-bold tracking-tight text-[#D4A853] tabular-nums whitespace-nowrap">
                      {course.price}
                    </span>
                    <span className="text-xs text-[#A89E90]">parcelável no cartão</span>
                  </div>

                  {/* Summary */}
                  <p className="mt-4 text-sm leading-relaxed text-[#A89E90] tabular-nums">
                    {course.summary}
                  </p>

                  {/* Feature Checklist */}
                  <ul className="mt-5 flex-1 space-y-2.5">
                    {course.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm leading-snug text-[#F8F5EF]/92"
                      >
                        <CheckMarkIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#D4A853]" />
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
                      className={`flex items-center justify-center gap-2.5 w-full min-h-[48px] px-5 py-3.5 text-center text-sm font-semibold leading-snug box-border overflow-hidden rounded-xl transition-[transform,background-color,border-color,color] duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F5EF] ${
                        isFeatured
                          ? 'cta-gold-shimmer bg-[#D4A853] text-[#14100C] hover:bg-[#E0B866] active:bg-[#C2953E]'
                          : 'border border-[#D4A853]/40 bg-[#221C16] text-[#F8F5EF] hover:border-[#D4A853] hover:bg-[#D4A853] hover:text-[#14100C]'
                      }`}
                    >
                      <WhatsAppIcon className="h-[18px] w-[18px] shrink-0 relative z-10" />
                      <span className="relative z-10">{course.ctaLabel}</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs sm:text-sm text-[#A89E90]">
          Ficou em dúvida sobre qual nível escolher? Fale diretamente com Adriano Maciano pelo
          WhatsApp ou tire sua dúvida no atendente ao lado.
        </p>
      </div>
    </section>
  );
}
