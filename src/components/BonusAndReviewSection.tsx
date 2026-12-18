import { BRAND } from '../data/siteData';
import { CornerFlourishes, GoogleStarIcon } from './Icons';

const KIT_ITEMS = ['Capa', 'Tesoura', 'Navalha', 'Pente', '1 Máquina sem Fio'] as const;

export function BonusAndReviewSection() {
  return (
    <section
      id="bonus"
      className="scroll-mt-20 relative border-t border-[#3A291E]/75 bg-[#12100E] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="reveal-item mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl leading-tight font-bold text-[#F5EFE6] text-balance sm:text-4xl">
            Bônus Exclusivos e Sorteio do Kit
          </h2>
          <p className="mt-3.5 text-sm leading-relaxed text-[#C7B9A5] sm:text-base">
            Além da formação completa em corte masculino, quem se matricula na turma ganha um
            diferencial de faturamento e concorre às ferramentas para iniciar na profissão.
          </p>
        </div>

        {/* Two Editorial Bonus Cards — clean static borders, NO Border Beam */}
        <div className="mt-11 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <article className="reveal-item relative flex flex-col justify-between rounded-2xl border border-[#3A291E] bg-[#1B1410] p-6 sm:p-8">
            <CornerFlourishes />
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#C99E44]">
                Bônus 01 · Incluso na Formação Completa
              </p>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#F5EFE6]">
                Curso Básico de Designer de Barba e Sobrancelha
              </h3>
              <p className="mt-3.5 text-sm leading-relaxed text-[#C7B9A5] sm:text-base">
                Aprenda o alinhamento limpo de barba e sobrancelha masculina para agregar valor ao
                seu atendimento e aumentar o faturamento por cliente já nos primeiros serviços.
              </p>
            </div>
            <div className="mt-6 border-t border-[#3A291E]/85 pt-4 text-xs sm:text-sm font-medium text-[#E5C57A]">
              Mais valor por cadeira sem custo adicional na matrícula completa.
            </div>
          </article>

          <article
            className="reveal-item relative flex flex-col justify-between rounded-2xl border border-[#C99E44]/35 bg-[#251A13] p-6 sm:p-8"
            style={{ '--reveal-delay': '80ms' } as React.CSSProperties}
          >
            <CornerFlourishes />
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#C99E44]">
                Bônus 02 · Participação na Turma
              </p>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#F5EFE6]">
                Sorteio de um Kit Completo do Barbeiro
              </h3>
              <p className="mt-3.5 text-sm leading-relaxed text-[#C7B9A5] sm:text-base">
                Concorra a um conjunto completo de ferramentas de trabalho para sair pronto para
                atender seus primeiros clientes — até mesmo começando no espaço da sua casa:
              </p>

              <div className="mt-5 border-y border-[#3A291E] py-3.5">
                <p className="text-sm font-semibold text-[#F5EFE6] leading-relaxed">
                  {KIT_ITEMS.join('  •  ')}
                </p>
              </div>
            </div>
            <div className="mt-5 text-xs sm:text-sm font-medium text-[#E5C57A]">
              Sorteio realizado entre os alunos participantes da Formação Completa.
            </div>
          </article>
        </div>

        {/* Google Review Block — Real Trust without Fake Testimonials */}
        <div className="reveal-item mt-14 rounded-2xl border border-[#3A291E] bg-[#1B1410] p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="flex items-center gap-1 text-[#C99E44]" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <GoogleStarIcon key={idx} className="h-4 w-4" />
                ))}
              </div>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#F5EFE6] sm:text-[1.75rem]">
                Já Passou pela Cadeira ou Foi Aluno da {BRAND.name}?
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#C7B9A5] sm:text-base">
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
                className="flex items-center justify-center gap-2.5 w-full lg:w-auto min-h-[48px] px-6 py-3.5 text-center text-sm font-semibold leading-snug box-border overflow-hidden rounded-xl border border-[#C99E44]/60 bg-[#251A13] text-[#F5EFE6] transition-colors duration-200 hover:bg-[#C99E44] hover:text-[#12100E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E44]"
              >
                <GoogleStarIcon className="h-4 w-4 shrink-0 text-[#C99E44]" />
                <span>Avaliar a Barbearia Maciano no Google</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
