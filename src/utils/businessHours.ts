export interface BusinessStatus {
  isOpen: boolean;
  compactLabel: 'Aberto' | 'Fechado';
  fullLabel: string;
  nextTransitionLabel: string;
  weekday: string;
  hour: number;
  minute: number;
}

const OPEN_HOUR = 9;
const CLOSE_HOUR = 19;

function getSaoPauloClock(date: Date): { weekday: string; hour: number; minute: number } {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(date);
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

  return { weekday, hour, minute };
}

export function getBusinessStatus(now: Date = new Date()): BusinessStatus {
  const { weekday, hour, minute } = getSaoPauloClock(now);
  const isSunday = weekday === 'Sun';
  const isSaturday = weekday === 'Sat';

  const isOpen = !isSunday && hour >= OPEN_HOUR && hour < CLOSE_HOUR;

  if (isOpen) {
    return {
      isOpen: true,
      compactLabel: 'Aberto',
      fullLabel: 'Aberto agora • Fecha às 19:00',
      nextTransitionLabel: 'Fecha às 19:00',
      weekday,
      hour,
      minute,
    };
  }

  let nextOpening = 'amanhã às 09:00';
  if (isSunday || (isSaturday && hour >= CLOSE_HOUR)) {
    nextOpening = 'segunda às 09:00';
  } else if (hour < OPEN_HOUR) {
    nextOpening = 'hoje às 09:00';
  }

  return {
    isOpen: false,
    compactLabel: 'Fechado',
    fullLabel: `Fechado agora • Abre ${nextOpening}`,
    nextTransitionLabel: `Abre ${nextOpening}`,
    weekday,
    hour,
    minute,
  };
}
