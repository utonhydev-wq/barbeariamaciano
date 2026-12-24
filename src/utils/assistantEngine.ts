import { BRAND, buildWhatsAppUrl } from '../data/siteData';
import type { BusinessDayOption } from './bookingUtils';
import type { BusinessStatus } from './businessHours';

export interface AssistantAction {
  label: string;
  href: string;
  variant: 'whatsapp' | 'maps' | 'instagram' | 'review';
}

export interface AssistantReply {
  text: string;
  action?: AssistantAction;
}

export const QUICK_CHIPS = [
  'Agendar Corte',
  'Valores dos Cursos',
  'Local e Horários',
  'Fazer Inscrição',
] as const;

export function normalizeText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function hasAny(text: string, keywords: string[]): boolean {
  return keywords.some((kw) => text.includes(kw));
}

/**
 * Detects whether a user message asks to book a haircut/appointment
 * without confusing course enrollment queries ("vaga no curso").
 */
export function isBookingIntent(rawQuery: string): boolean {
  const q = normalizeText(rawQuery);
  if (!q) return false;

  // Exclude explicit course enrollment inquiries
  if (hasAny(q, ['curso', 'turma', 'matricula', 'inscric'])) {
    return false;
  }

  return hasAny(q, [
    'agendar',
    'agendamento',
    'agende',
    'cortar',
    'marcar corte',
    'marcar um corte',
    'marcar horario',
    'marcar um horario',
    'horario disponivel',
    'horarios disponiveis',
    'horarios livres',
    'horario livre',
    'tem vaga',
    'vaga hoje',
    'vaga amanha',
    'quero corte',
    'quero um corte',
    'reservar horario',
    'fazer barba',
    'fazer a barba',
    'fazer degrade',
    'fazer o pezinho',
  ]);
}

/**
 * Matches a typed service name against active Firestore service names.
 */
export function matchServiceFromText(
  rawQuery: string,
  serviceNames: string[]
): string | null {
  const q = normalizeText(rawQuery);
  if (!q || serviceNames.length === 0) return null;

  // Exact match first
  const exact = serviceNames.find((name) => normalizeText(name) === q);
  if (exact) return exact;

  // Contains longest matching service name (e.g., "Corte + Barba" before "Barba")
  const byLength = [...serviceNames].sort((a, b) => b.length - a.length);
  const included = byLength.find((name) => {
    const n = normalizeText(name);
    return q.includes(n) || (q.length >= 3 && n.includes(q));
  });
  return included ?? null;
}

/**
 * Matches a typed date (e.g., "hoje", "amanhã", "23/12", weekday) against upcoming business days.
 */
export function matchDateFromText(
  rawQuery: string,
  days: BusinessDayOption[]
): BusinessDayOption | null {
  const q = normalizeText(rawQuery);
  if (!q || days.length === 0) return null;

  if (q.includes('hoje')) {
    return days.find((d) => d.relativeTag === 'Hoje') ?? days[0];
  }
  if (q.includes('amanha')) {
    return days.find((d) => d.relativeTag === 'Amanhã') ?? null;
  }

  const dmMatch = q.match(/(\d{1,2})\/(\d{1,2})/);
  if (dmMatch) {
    const dd = dmMatch[1].padStart(2, '0');
    const mm = dmMatch[2].padStart(2, '0');
    const prefix = `${dd}/${mm}`;
    return days.find((d) => d.labelBr.startsWith(prefix)) ?? null;
  }

  const weekdayMap: Array<{ tokens: string[]; short: string }> = [
    { tokens: ['segunda', 'seg'], short: 'Seg' },
    { tokens: ['terca', 'ter'], short: 'Ter' },
    { tokens: ['quarta', 'qua'], short: 'Qua' },
    { tokens: ['quinta', 'qui'], short: 'Qui' },
    { tokens: ['sexta', 'sex'], short: 'Sex' },
    { tokens: ['sabado', 'sab'], short: 'Sáb' },
  ];

  for (const entry of weekdayMap) {
    if (entry.tokens.some((tok) => q.includes(tok))) {
      return days.find((d) => d.weekdayShort === entry.short) ?? null;
    }
  }

  return null;
}

export function generateAssistantReply(
  rawQuery: string,
  status: BusinessStatus
): AssistantReply {
  const q = normalizeText(rawQuery);

  if (!q) {
    return {
      text: `Olá! Sou o atendente virtual da ${BRAND.name}. Como posso te ajudar hoje sobre nossos cursos com ${BRAND.instructor}?`,
    };
  }

  // Specific individual course inquiries first (before generic "valores")
  if (hasAny(q, ['basico', 'iniciante', 'zero', '350']) && !hasAny(q, ['completo', 'todos', 'valores'])) {
    return {
      text: 'O Curso Básico custa R$ 350 e é ideal para começar do zero. Inclui aulas teóricas iniciais, mentoria gratuita, ferramentas do barbeiro na prática, noções de simetrias e os primeiros cortes clássicos (Social e Militar). Também parcelamos no cartão.',
      action: {
        label: 'Falar sobre o Curso Básico',
        href: buildWhatsAppUrl(
          'Olá Adriano! Tenho interesse no Curso Básico (R$ 350) da Barbearia Maciano. Gostaria de saber as próximas turmas.'
        ),
        variant: 'whatsapp',
      },
    };
  }

  if (hasAny(q, ['intermediario', '550']) && !hasAny(q, ['completo', 'valores'])) {
    return {
      text: 'O Curso Intermediário custa R$ 550. É indicado para quem já tem a base e quer dominar corte na tesoura, movimentos de máquina, Degradê, Quadrado, Surfista e acabamento profissional de bancada.',
      action: {
        label: 'Falar sobre o Intermediário',
        href: buildWhatsAppUrl(
          'Olá Adriano! Tenho interesse no Curso Intermediário (R$ 550) da Barbearia Maciano. Pode me passar as datas das turmas?'
        ),
        variant: 'whatsapp',
      },
    };
  }

  if (hasAny(q, ['avancado', '750']) && !hasAny(q, ['completo', 'valores'])) {
    return {
      text: 'O Curso Avançado custa R$ 750 e foca em velocidade, precisão e acabamento de alto padrão: domínio da navalha na prática, Degradê Navalhado, confecções e simetrias avançadas, barba, sobrancelha e mentoria.',
      action: {
        label: 'Falar sobre o Avançado',
        href: buildWhatsAppUrl(
          'Olá Adriano! Tenho interesse no Curso Avançado (R$ 750) da Barbearia Maciano. Gostaria de saber como me inscrever.'
        ),
        variant: 'whatsapp',
      },
    };
  }

  if (
    hasAny(q, ['completo', '30h', '30 horas', '12 aulas', '950', 'formacao', 'recomendado'])
  ) {
    return {
      text: 'O Curso Completo (R$ 950) é a formação mais recomendada: são 12 aulas presenciais de 2h30 cada (30 horas totais), parceláveis no cartão. Cobre todos os 7 módulos práticos com mentoria gratuita + Bônus de Designer de Barba e Sobrancelha + participação no Sorteio do Kit Completo do Barbeiro!',
      action: {
        label: 'Garantir Vaga no Completo',
        href: buildWhatsAppUrl(
          'Olá Adriano! Quero garantir minha vaga no Curso Completo (R$ 950 — 30 horas) da Barbearia Maciano.'
        ),
        variant: 'whatsapp',
      },
    };
  }

  // Prices / all courses
  if (hasAny(q, ['valor', 'valores', 'preco', 'precos', 'quanto', 'custa', 'investimento', 'niveis', 'cursos'])) {
    return {
      text: 'Temos 4 opções progressivas presenciais (com opção de parcelar no cartão):\n• Básico: R$ 350\n• Intermediário: R$ 550\n• Avançado: R$ 750\n• Completo (30h • 12 aulas + bônus e sorteio do kit): R$ 950',
      action: {
        label: 'Consultar Turmas no WhatsApp',
        href: buildWhatsAppUrl(
          'Olá Adriano! Vi os valores dos cursos no site da Barbearia Maciano e gostaria de saber as próximas turmas disponíveis.'
        ),
        variant: 'whatsapp',
      },
    };
  }

  // Payment / installments
  if (hasAny(q, ['cartao', 'parcel', 'dividir', 'pagamento', 'pagar', 'pix', 'credito', 'debito'])) {
    return {
      text: 'Facilitamos a sua entrada na profissão: você pode parcelar o curso no cartão de crédito! Fale direto com Adriano Maciano no WhatsApp para simular as parcelas da turma atual.',
      action: {
        label: 'Ver Condições no WhatsApp',
        href: buildWhatsAppUrl(
          'Olá Adriano! Gostaria de saber as condições de parcelamento no cartão para o curso de barbeiro.'
        ),
        variant: 'whatsapp',
      },
    };
  }

  // Bonuses & Kit Raffle
  if (hasAny(q, ['bonus', 'sorteio', 'kit', 'barba', 'sobrancelha', 'capa', 'maquina sem fio', 'brinde'])) {
    return {
      text: 'Na Formação Completa você recebe 2 diferenciais exclusivos:\n1) Bônus: Curso Básico de Designer de Barba e Sobrancelha.\n2) Participação no Sorteio de um Kit Completo do Barbeiro (Capa, Tesoura, Navalha, Pente e 1 Máquina sem Fio) para já começar a atender.',
      action: {
        label: 'Quero Participar da Turma',
        href: buildWhatsAppUrl(
          'Olá Adriano! Quero saber mais sobre o Curso Completo com o bônus de barba/sobrancelha e o sorteio do Kit do Barbeiro.'
        ),
        variant: 'whatsapp',
      },
    };
  }

  // Curriculum / techniques
  if (
    hasAny(q, [
      'grade',
      'modulo',
      'aprende',
      'aprender',
      'conteudo',
      'aula',
      'degrade',
      'navalha',
      'tesoura',
      'maquina',
      'simetria',
      'social',
      'militar',
      'surfista',
      'quadrado',
    ])
  ) {
    return {
      text: 'O ensino é teórico e prático na bancada com mentoria gratuita em 7 pilares: Teoria e Mentoria, Simetrias e Confecções, Ferramentas na Prática, Tesoura, Máquina e Movimentos, Navalha na Prática e os 6 modelos: Social, Militar, Quadrado, Surfista, Degradê e Navalhado.',
      action: {
        label: 'Tirar Dúvidas com Adriano',
        href: buildWhatsAppUrl(
          'Olá Adriano! Gostaria de saber mais detalhes sobre a grade prática do curso de barbeiro.'
        ),
        variant: 'whatsapp',
      },
    };
  }

  // Location & live opening hours
  if (
    hasAny(q, [
      'local',
      'endereco',
      'onde',
      'fica',
      'mapa',
      'rota',
      'jardim jordao',
      'jaboatao',
      'sao bento',
      'horario',
      'horarios',
      'aberto',
      'fechado',
      'abre',
      'fecha',
      'funcionamento',
      'domingo',
      'sabado',
    ])
  ) {
    return {
      text: `Status agora: ${status.fullLabel}.\n\nFuncionamos de Segunda a Sábado, das 09:00 às 19:00 (Domingo fechado).\nEndereço: ${BRAND.address}.`,
      action: {
        label: 'Abrir Rota no Google Maps',
        href: BRAND.mapsUrl,
        variant: 'maps',
      },
    };
  }

  // Google Review
  if (hasAny(q, ['avaliar', 'avaliacao', 'google', 'estrelas', 'nota', 'review', 'depoimento'])) {
    return {
      text: 'Já foi aluno ou cliente da Barbearia Maciano? Sua avaliação no Google ajuda outros futuros barbeiros a conhecerem nosso trabalho desde 2002.',
      action: {
        label: 'Avaliar no Google',
        href: BRAND.googleReviewUrl,
        variant: 'review',
      },
    };
  }

  // Instagram
  if (hasAny(q, ['instagram', 'insta', 'rede', 'social', 'fotos', 'video', 'seguir'])) {
    return {
      text: `Acompanhe o dia a dia das turmas, cortes e novidades no nosso Instagram oficial: ${BRAND.instagramHandle}.`,
      action: {
        label: `Abrir ${BRAND.instagramHandle}`,
        href: BRAND.instagramUrl,
        variant: 'instagram',
      },
    };
  }

  // Instructor / history / mentorship
  if (hasAny(q, ['adriano', 'professor', 'instrutor', 'quem', 'tradicao', '2002', 'mentoria', 'historia'])) {
    return {
      text: `${BRAND.instructor} comanda a ${BRAND.name}, tradição desde ${BRAND.foundedYear} em Jardim Jordão. O curso foi pensado para jovens, iniciantes e quem quer ser microempresário, conquistar renda própria e montar sua barbearia com mentoria gratuita na bancada.`,
      action: {
        label: 'Falar com Adriano no WhatsApp',
        href: buildWhatsAppUrl(
          'Olá Adriano! Vi a apresentação da Barbearia Maciano e quero saber mais sobre o curso.'
        ),
        variant: 'whatsapp',
      },
    };
  }

  // Enrollment / contact / WhatsApp
  if (hasAny(q, ['inscric', 'matricul', 'vaga', 'turma', 'whatsapp', 'zap', 'telefone', 'contato', 'falar', 'quero'])) {
    return {
      text: `Para garantir sua vaga, consultar datas das próximas turmas e combinar o pagamento, chame diretamente no WhatsApp oficial ${BRAND.phoneDisplay}. (${status.fullLabel})`,
      action: {
        label: 'Fazer Inscrição no WhatsApp',
        href: buildWhatsAppUrl(
          'Olá Adriano! Quero fazer minha inscrição no curso de barbeiro da Barbearia Maciano. Quais são as próximas turmas?'
        ),
        variant: 'whatsapp',
      },
    };
  }

  // Greetings
  if (hasAny(q, ['ola', 'oi', 'bom dia', 'boa tarde', 'boa noite', 'tudo bem', 'opa', 'eai'])) {
    return {
      text: `Olá! Bem-vindo à ${BRAND.name} (${status.fullLabel}). Posso te passar os valores dos 4 cursos, detalhes do Curso Completo de 30h, parcelamento no cartão, bônus ou nosso endereço em Jardim Jordão. O que deseja saber?`,
    };
  }

  // Helpful fallback
  return {
    text: `Posso te ajudar com valores (Básico R$ 350, Intermediário R$ 550, Avançado R$ 750 e Completo R$ 950), grade de 30 horas, parcelamento no cartão, sorteio do kit e horários (${status.fullLabel}). Se preferir, fale direto com Adriano no WhatsApp ${BRAND.phoneDisplay}.`,
    action: {
      label: 'Chamar no WhatsApp',
      href: buildWhatsAppUrl(
        `Olá Adriano! Vim pelo site da Barbearia Maciano e tenho uma dúvida: ${rawQuery.slice(0, 140)}`
      ),
      variant: 'whatsapp',
    },
  };
}
