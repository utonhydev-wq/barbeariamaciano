import { useState } from 'react';
import { FAQ_ITEMS } from '../data/siteData';
import { PlusIcon } from './Icons';

export function FaqSection() {
  // All questions MUST start closed (null — never 0)
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="duvidas"
      className="scroll-mt-20 relative border-t border-[#D4A853]/[0.14] bg-[#16120E] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="reveal-item text-center">
          <h2 className="font-display text-3xl leading-tight font-bold text-[#F8F5EF] text-balance sm:text-4xl">
            Dúvidas <span className="text-[#D4A853]">Frequentes</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A89E90] sm:text-base">
            Respostas diretas sobre experiência prévia, pagamento, carga horária e matrículas.
          </p>
        </div>

        <div className="mt-10 divide-y divide-[#D4A853]/[0.12] rounded-2xl border border-[#D4A853]/[0.14] bg-[#1B1612] overflow-hidden">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-button-${idx}`;

            return (
              <div key={item.question} className="reveal-item">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(idx)}
                    className="flex w-full min-h-[58px] cursor-pointer items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left transition-colors duration-150 hover:bg-[#221C16]/75 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D4A853]"
                  >
                    <span className="text-sm sm:text-base font-semibold leading-snug text-[#F8F5EF]">
                      {item.question}
                    </span>

                    {/* Circular + button that rotates 45deg into × (NO chevron-down) */}
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                        isOpen
                          ? 'border-[#D4A853] bg-[#D4A853]/15 text-[#D4A853]'
                          : 'border-[#D4A853]/40 bg-[#120F0C] text-[#D4A853]'
                      }`}
                    >
                      <PlusIcon
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-45' : 'rotate-0'
                        }`}
                      />
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="px-5 pb-5 sm:px-6 sm:pb-6"
                >
                  <p className="border-t border-[#D4A853]/[0.12] pt-3.5 text-sm leading-relaxed text-[#A89E90] sm:text-[15px] tabular-nums">
                    {item.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
