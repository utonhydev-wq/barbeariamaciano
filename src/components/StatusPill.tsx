import type { BusinessStatus } from '../utils/businessHours';

interface StatusPillProps {
  status: BusinessStatus;
  variant: 'compact' | 'full';
}

export function StatusPill({ status, variant }: StatusPillProps) {
  const isOpen = status.isOpen;

  const containerClasses = isOpen
    ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
    : 'border-rose-500/35 bg-rose-950/60 text-rose-200';

  const dotClasses = isOpen ? 'bg-emerald-400' : 'bg-[#FB7185]';
  const ringClasses = isOpen ? 'bg-emerald-400/70' : 'bg-[#FB7185]/70';

  if (variant === 'compact') {
    return (
      <span
        role="status"
        aria-live="polite"
        data-testid="header-status-pill"
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-medium tracking-wide whitespace-nowrap ${containerClasses}`}
      >
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span
            className={`status-dot-ring absolute inline-flex h-full w-full rounded-full ${ringClasses}`}
          />
          <span className={`relative inline-flex h-2 w-2 rounded-full ${dotClasses}`} />
        </span>
        <span>{status.compactLabel}</span>
      </span>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="hero-status-pill"
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium tracking-wide ${containerClasses}`}
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
        <span
          className={`status-dot-ring absolute inline-flex h-full w-full rounded-full ${ringClasses}`}
        />
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${dotClasses}`} />
      </span>
      <span className="tabular-nums">{status.fullLabel}</span>
    </div>
  );
}
