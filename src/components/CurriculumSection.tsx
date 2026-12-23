import type { CSSProperties } from 'react';
import { CURRICULUM_PILLARS } from '../data/siteData';

export function CurriculumSection() {
  return (
    <section
      id="grade"
      className="scroll-mt-20 relative border-t border-[#D4A853]/[0.14] bg-[#16120E] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Editorial Intro & Workload Callout */}
          <div className="reveal-item min-w-0 lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <h2 className="font-display text-3xl leading-tight font-bold text-[#F8F5EF] text-balance sm:text-4xl">
                O Que Você Vai Aprender{' '}
                <span className="text-[#D4A853]">na Prática</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A89E90] sm:text-base tabular-nums">
                Uma grade direta, construída na experiência real de bancada da Barbearia Maciano
                desde 2002 — sem conteúdo supérfluo.
              </p>

              {/* Workload Callout Box — clean static hairline border */}
              <div className="mt-6 rounded-xl border border-[#D4A853]/30 bg-[#1B1612] p-5">
                <p className="text-xs font-semibold tracking-[0.12em] text-[#D4A853]">
                  Carga Horária da Formação Completa
                </p>
                <p className="font-display mt-2 text-2xl font-bold text-[#F8F5EF] tabular-nums">
                  12 aulas de 2h30 cada
                </p>
                <p className="mt-1 text-sm font-medium text-[#A89E90] tabular-nums">
                  30 horas totais · Ensino teórico e prático com mentoria gratuita
                </p>
              </div>
            </div>
          </div>

          {/* Right Scannable 7-Pillar Numbered List */}
          <ol className="min-w-0 lg:col-span-8 divide-y divide-[#D4A853]/[0.12] rounded-2xl border border-[#D4A853]/[0.14] bg-[#1B1612]">
            {CURRICULUM_PILLARS.map((pillar, index) => (
              <li
                key={pillar.number}
                className="reveal-item flex flex-col gap-2.5 p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-6 transition-colors duration-150 hover:bg-[#221C16]/55"
                style={{ '--reveal-delay': `${index * 40}ms` } as CSSProperties}
              >
                <span className="font-display text-xl sm:text-2xl font-bold text-[#D4A853] tabular-nums shrink-0 sm:w-10">
                  {pillar.number}.
                </span>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-semibold leading-snug text-[#F8F5EF]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A89E90]">
                    {pillar.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
