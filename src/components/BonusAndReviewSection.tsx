import { BRAND } from '../data/siteData';
import { CornerFlourishes, GoogleStarIcon } from './Icons';

const KIT_ITEMS = ['Capa', 'Tesoura', 'Navalha', 'Pente', '1 Máquina sem Fio'] as const;

export function BonusAndReviewSection() {
  return (
    <section
      id="bonus"
      className="scroll-mt-20 relative border-t border-[#D4A853]/[0.14] bg-[#120F0C] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="reveal-item mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl leading-tight font-bold text-[#F8F5EF] text-balance sm:text-4xl">
            Bônus Exclusivos e{' '}
            <span className="text-[#D4A853]">Sorteio do Kit</span>
          </h2>
          <p className="mt-3.5 text-sm leading-relaxed text-[#A89E90] sm:text-base">
            Além da formação completa em corte masculino, quem se matricula na turma ganha um
            diferencial de faturamento e concorre às ferramentas para iniciar na profissão.
          </p>
        </div>

        {/* Two Editorial Bonus Cards — clean static borders, NO Border Beam */}
        <div className="mt-11 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <article className="reveal-item relative flex min-w-0 flex-col justify-between rounded-2xl border border-[#D4A853]/[0.14] bg-[#1B1612] p-6 sm:p-8 transition-transform duration-200 hover:-translate-y-0.5">
            <CornerFlourishes />
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#D4A853] tabular-nums">
                Bônus 01 · Incluso na Formação Completa
              </p>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#F8F5EF]">
                Curso Básico de Designer de Barba e Sobrancelha
              </h3>
              <p className="mt-3.5 text-sm leading-relaxed text-[#A89E90] sm:text-base">
                Aprenda o alinhamento limpo de barba e sobrancelha masculina para agregar valor ao
                seu atendimento e aumentar o faturamento por cliente já nos primeiros serviços.
              </p>
            </div>
            <div className="mt-6 border-t border-[#D4A853]/[0.14] pt-4 text-xs sm:text-sm font-medium text-[#E0B866]">
              Mais valor por cadeira sem custo adicional na matrícula completa.
            </div>
          </article>

          <article
            className="reveal-item relative flex min-w-0 flex-col justify-between rounded-2xl border border-[#D4A853]/30 bg-[#221C16] p-6 sm:p-8 transition-transform duration-200 hover:-translate-y-0.5"
            style={{ '--reveal-delay': '70ms' } as React.CSSProperties}
          >
            <CornerFlourishes />
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#D4A853] tabular-nums">
                Bônus 02 · Participação na Turma
              </p>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#F8F5EF]">
                Sorteio de um Kit Completo do Barbeiro
              </h3>
              <p className="mt-3.5 text-sm leading-relaxed text-[#A89E90] sm:text-base">
                Concorra a um conjunto completo de ferramentas de trabalho para sair pronto para
                atender seus primeiros clientes — até mesmo começando no espaço da sua casa:
              </p>

              <div className="mt-5 border-y border-[#D4A853]/[0.16] py-3.5">
                <p className="text-sm font-semibold text-[#F8F5EF] leading-relaxed tabular-nums">
                  {KIT_ITEMS.join('  •  ')}
                </p>
              </div>
            </div>
            <div className="mt-5 text-xs sm:text-sm font-medium text-[#E0B866]">
              Sorteio realizado entre os alunos participantes da Formação Completa.
            </div>
          </article>
        </div>

        {/* Google Review Block — Real Trust without Fake Testimonials */}
        <div className="reveal-item mt-14 rounded-2xl border border-[#D4A853]/[0.14] bg-[#1B1612] p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl min-w-0">
              <div className="flex items-center gap-1 text-[#D4A853]" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <GoogleStarIcon key={idx} className="h-4 w-4" />
                ))}
              </div>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#F8F5EF] sm:text-[1.75rem]">
                Já Passou pela Cadeira ou Foi Aluno da {BRAND.name}?
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A89E90] sm:text-base tabular-nums">
                Construímos nossa reputação no atendimento real em Jardim Jordão desde{' '}
                {BRAND.foundedYear}. Deixe sua avaliação sincera no Google e ajude novos alunos e
                clientes a conhecerem nosso trabalho.
              </p>
            </div>

            <div className="w-full lg:w-auto lg:shrink-0">
              <a
                href={BRAND.googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-center gap-2.5 w-full lg:w-auto min-h-[48px] px-6 py-3.5 text-center text-sm font-semibold leading-snug box-border overflow-hidden rounded-xl border border-[#D4A853]/50 bg-[#221C16] text-[#F8F5EF] transition-[transform,background-color,border-color,color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853] hover:bg-[#D4A853] hover:text-[#14100C] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
              >
                <GoogleStarIcon className="h-[18px] w-[18px] shrink-0 text-[#D4A853] transition-colors duration-200 group-hover:text-[#14100C]" />
                <span>Avaliar a Barbearia Maciano no Google</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
