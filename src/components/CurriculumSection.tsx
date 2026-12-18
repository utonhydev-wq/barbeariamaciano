import type { CSSProperties } from 'react';
import { CURRICULUM_PILLARS } from '../data/siteData';

export function CurriculumSection() {
  return (
    <section
      id="grade"
      className="scroll-mt-20 relative border-t border-[#3A291E]/75 bg-[#15100D] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Editorial Intro & Workload Callout */}
          <div className="reveal-item lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <h2 className="font-display text-3xl leading-tight font-bold text-[#F5EFE6] text-balance sm:text-4xl">
                O Que Você Vai Aprender na Prática
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#C7B9A5] sm:text-base">
                Uma grade direta, construída na experiência real de bancada da Barbearia Maciano
                desde 2002 — sem conteúdo supérfluo.
              </p>

              {/* Workload Callout Box — clean static hairline border */}
              <div className="mt-6 rounded-xl border border-[#C99E44]/35 bg-[#1B1410] p-5">
                <p className="text-xs font-semibold tracking-[0.12em] text-[#C99E44]">
                  Carga Horária da Formação Completa
                </p>
                <p className="font-display mt-2 text-2xl font-bold text-[#F5EFE6] tabular-nums">
                  12 aulas de 2h30 cada
                </p>
                <p className="mt-1 text-sm font-medium text-[#C7B9A5] tabular-nums">
                  30 horas totais · Ensino teórico e prático com mentoria gratuita
                </p>
              </div>
            </div>
          </div>

          {/* Right Scannable 7-Pillar Numbered List */}
          <ol className="lg:col-span-8 divide-y divide-[#3A291E]/80 rounded-2xl border border-[#3A291E] bg-[#1B1410]">
            {CURRICULUM_PILLARS.map((pillar, index) => (
              <li
                key={pillar.number}
                className="reveal-item flex flex-col gap-2.5 p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-6"
                style={{ '--reveal-delay': `${index * 45}ms` } as CSSProperties}
              >
                <span className="font-display text-xl sm:text-2xl font-bold text-[#C99E44] tabular-nums shrink-0 sm:w-10">
                  {pillar.number}.
                </span>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-semibold leading-snug text-[#F5EFE6]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#C7B9A5]">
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
