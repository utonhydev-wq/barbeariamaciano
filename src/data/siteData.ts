export const BRAND = {
  name: 'Barbearia Maciano',
  tagline: 'Tradição desde 2002 • Barbearia Clássica e Rápida',
  instructor: 'Adriano Maciano',
  instructorFullName: 'Adriano Maciano De Luna',
  foundedYear: 2002,
  phoneDisplay: '(81) 99943-2152',
  phoneRaw: '5581999432152',
  address: 'R. São Bento, 106 - Jardim Jordão, Jaboatão dos Guararapes - PE, 54320-050',
  addressShort: 'R. São Bento, 106 — Jardim Jordão, Jaboatão dos Guararapes – PE',
  hoursSummary: 'Segunda a Sábado, das 09h às 19h (Domingo fechado)',
  instagramHandle: '@barbearia_maciano2002',
  instagramUrl: 'https://www.instagram.com/barbearia_maciano2002/',
  mapsUrl: 'https://maps.app.goo.gl/V6g4wrH8oPpAQcuA7',
  mapsEmbedUrl:
    'https://www.google.com/maps?q=R.+S%C3%A3o+Bento,+106+-+Jardim+Jord%C3%A3o,+Jaboat%C3%A3o+dos+Guararapes+-+PE,+54320-050&output=embed',
  googleReviewUrl:
    'https://search.google.com/local/writereview?placeid=ChIJKc98wOXhqgcREF0loPdoa8w',
  logoSrc: '/assets/aistudio/Screenshot_20261130-231521_ChatGPT_ce50b38c.png',
  videoPosterSrc: '/video-poster.jpg',
  videoSrc:
    '/assets/aistudio/barbearia_maciano2002_1795473096_4037042884745094475_45103824127_ebd2dd03.mp4',
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND.phoneRaw}?text=${encodeURIComponent(message)}`;
}

export interface CourseItem {
  id: string;
  level: string;
  name: string;
  price: string;
  priceNumeric: number;
  highlight?: boolean;
  badge?: string;
  summary: string;
  features: string[];
  ctaLabel: string;
  whatsappMessage: string;
  beamDelay: string;
  beamDuration: string;
}

export const COURSES: CourseItem[] = [
  {
    id: 'basico',
    level: 'Nível 01',
    name: 'Curso Básico',
    price: 'R$ 350',
    priceNumeric: 350,
    summary:
      'Porta de entrada prática para quem quer começar do zero na profissão com acompanhamento na bancada.',
    features: [
      'Aulas teóricas iniciais e mentoria gratuita',
      'Conhecimento das ferramentas do barbeiro na prática',
      'Noções de simetrias e postura profissional',
      'Primeiros cortes clássicos: Social e Militar',
    ],
    ctaLabel: 'Inscrever no Curso Básico',
    whatsappMessage:
      'Olá Adriano! Tenho interesse no Curso Básico (R$ 350) da Barbearia Maciano. Gostaria de saber as próximas turmas e como fazer minha inscrição.',
    beamDelay: '0s',
    beamDuration: '7.5s',
  },
  {
    id: 'intermediario',
    level: 'Nível 02',
    name: 'Curso Intermediário',
    price: 'R$ 550',
    priceNumeric: 550,
    summary:
      'Para quem já conhece a base e quer dominar máquina, tesoura e transições limpas no dia a dia.',
    features: [
      'Corte na tesoura aplicado na prática',
      'Domínio de máquina e seus movimentos essenciais',
      'Técnicas de Degradê, Quadrado e Surfista',
      'Simetrias e acabamento profissional de bancada',
    ],
    ctaLabel: 'Inscrever no Intermediário',
    whatsappMessage:
      'Olá Adriano! Tenho interesse no Curso Intermediário (R$ 550) da Barbearia Maciano. Gostaria de saber as próximas turmas e formas de pagamento.',
    beamDelay: '-2.1s',
    beamDuration: '8.2s',
  },
  {
    id: 'avancado',
    level: 'Nível 03',
    name: 'Curso Avançado',
    price: 'R$ 750',
    priceNumeric: 750,
    summary:
      'Aperfeiçoamento de alto padrão para cortar com velocidade, precisão e acabamento de excelência.',
    features: [
      'Domínio avançado da navalha na prática',
      'Técnica completa de Degradê Navalhado',
      'Confecções e simetrias avançadas',
      'Acabamento fino de barba e sobrancelha + mentoria',
    ],
    ctaLabel: 'Inscrever no Avançado',
    whatsappMessage:
      'Olá Adriano! Tenho interesse no Curso Avançado (R$ 750) da Barbearia Maciano. Gostaria de saber as datas das próximas turmas e como garantir minha vaga.',
    beamDelay: '-4.2s',
    beamDuration: '8.8s',
  },
  {
    id: 'completo',
    level: 'Formação Completa',
    name: 'Curso Completo',
    price: 'R$ 950',
    priceNumeric: 950,
    highlight: true,
    badge: 'Formação Completa • 30 Horas',
    summary:
      'A jornada do zero ao barbeiro pronto para trabalhar ou empreender: 12 aulas de 2h30 cada (30 horas), parcelável no cartão.',
    features: [
      'Todos os 7 módulos práticos + Mentoria Gratuita',
      'Modelos: Social, Militar, Quadrado, Surfista, Degradê e Navalhado',
      'Bônus: Curso Básico de Designer de Barba e Sobrancelha',
      'Participação no Sorteio do Kit Completo do Barbeiro',
    ],
    ctaLabel: 'Garantir Vaga no Completo',
    whatsappMessage:
      'Olá Adriano! Quero garantir minha vaga no Curso Completo (R$ 950 — 30 horas) da Barbearia Maciano. Gostaria de informações sobre as turmas e parcelamento no cartão.',
    beamDelay: '-1.2s',
    beamDuration: '7s',
  },
];

export interface CurriculumPillar {
  number: string;
  title: string;
  detail: string;
}

export const CURRICULUM_PILLARS: CurriculumPillar[] = [
  {
    number: '01',
    title: 'Aulas teóricas e mentoria gratuita',
    detail:
      'Base sólida de atendimento, postura profissional, visão de microempresário e acompanhamento direto com Adriano Maciano.',
  },
  {
    number: '02',
    title: 'Conhecendo as simetrias e confecções',
    detail:
      'Proporção craniana, divisões limpas e leitura de formato para entregar cortes equilibrados em qualquer cliente.',
  },
  {
    number: '03',
    title: 'Conhecendo as ferramentas do barbeiro na prática',
    detail:
      'Escolha, regulagem, higienização e relação real com cada equipamento essencial da bancada.',
  },
  {
    number: '04',
    title: 'Aprendendo a cortar na tesoura na prática',
    detail:
      'Controle de empunhadura, ângulos de corte, conexão de topo e laterais com naturalidade e precisão.',
  },
  {
    number: '05',
    title: 'Aprendendo a cortar na máquina e seus movimentos na prática',
    detail:
      'Uso correto dos pentes, movimento em C, limpeza de marcações e agilidade sem perder a qualidade.',
  },
  {
    number: '06',
    title: 'Aprendendo a manusear a navalha na prática',
    detail:
      'Segurança, inclinação de lâmina, pezinho limpo e transições suaves para acabamento de alto nível.',
  },
  {
    number: '07',
    title: 'Modelos na prática: Social, Militar, Quadrado, Surfista, Degradê e Navalhado',
    detail:
      'Execução passo a passo dos 6 cortes mais pedidos nas barbearias para você sair pronto para atender.',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Preciso ter experiência anterior para começar o curso?',
    answer:
      'Não precisa ter nenhuma experiência. As aulas são estruturadas passo a passo, começando do zero absoluto — desde o primeiro contato com as ferramentas e simetrias até a execução prática dos cortes na bancada com acompanhamento direto de Adriano Maciano.',
  },
  {
    question: 'Qual a diferença entre os cursos Básico, Intermediário, Avançado e Completo?',
    answer:
      'O Básico (R$ 350) é a porta de entrada com teoria, ferramentas e cortes Social e Militar. O Intermediário (R$ 550) aprofunda tesoura, máquina, Degradê, Quadrado e Surfista. O Avançado (R$ 750) foca em navalha, Degradê Navalhado e acabamento fino. Já o Curso Completo (R$ 950) reúne toda a jornada em 12 aulas de 2h30 (30 horas totais), inclui o bônus de Designer de Barba e Sobrancelha e garante sua participação no sorteio do Kit Completo do Barbeiro.',
  },
  {
    question: 'Posso parcelar o valor do curso no cartão?',
    answer:
      'Sim! Facilitamos o pagamento com opção de parcelamento no cartão de crédito para você investir na sua profissão com tranquilidade. Chame no WhatsApp (81) 99943-2152 para conferir as condições de parcelamento da próxima turma.',
  },
  {
    question: 'Como funciona a carga horária, o bônus e o sorteio do kit?',
    answer:
      'A Formação Completa possui 12 aulas presenciais de 2h30 cada, totalizando 30 horas de ensino teórico e prático com mentoria gratuita. Quem faz a formação recebe de bônus o Curso Básico de Designer de Barba e Sobrancelha e concorre ao sorteio de um Kit Completo do Barbeiro (Capa, Tesoura, Navalha, Pente e 1 Máquina sem Fio).',
  },
  {
    question: 'Onde acontecem as aulas e qual o horário de atendimento?',
    answer:
      'As aulas acontecem presencialmente na Barbearia Maciano, localizada na R. São Bento, 106 - Jardim Jordão, Jaboatão dos Guararapes - PE, 54320-050. Nosso horário oficial de funcionamento é de Segunda a Sábado, das 09:00 às 19:00 (Domingo fechado).',
  },
];

export const NAV_LINKS = [
  { href: '#apresentacao', label: 'Apresentação' },
  { href: '#cursos', label: 'Cursos' },
  { href: '#grade', label: 'Grade' },
  { href: '#bonus', label: 'Bônus' },
  { href: '#localizacao', label: 'Localização' },
  { href: '#duvidas', label: 'Dúvidas' },
] as const;
