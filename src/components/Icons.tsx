import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function WhatsAppIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.3-1.65a11.87 11.87 0 0 0 5.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42Zm-8.46 18.32h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.64-.24-.37a9.86 9.86 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.91-9.9a9.84 9.84 0 0 1 7 2.91 9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.87-9.9 9.87Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function MapPinIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 21.5s7-6.2 7-11.5a7 7 0 1 0-14 0c0 5.3 7 11.5 7 11.5Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function GoogleStarIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 2.4 14.95 8.4l6.62.96-4.79 4.67 1.13 6.59L12 17.5l-5.91 3.12 1.13-6.59-4.79-4.67 6.62-.96L12 2.4Z" />
    </svg>
  );
}

export function PlusIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M8 3.25v9.5M3.25 8h9.5" />
    </svg>
  );
}

export function CloseIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M3.75 3.75 12.25 12.25M12.25 3.75 3.75 12.25" />
    </svg>
  );
}

export function MenuIcon({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function CheckMarkIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M3.25 8.5 6.4 11.65 12.75 4.75" />
    </svg>
  );
}

export function PlayOutlineIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <polygon points="7 5.2 15.6 10 7 14.8 7 5.2" />
    </svg>
  );
}

export function SendArrowIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M3.2 9.8 16.8 3.6 13.4 16.4 9.5 11.4 3.2 9.8Z" />
      <path d="M16.8 3.6 9.5 11.4" />
    </svg>
  );
}

/**
 * Authorial inline SVG combining a speech bubble and minimalist barber scissors.
 * Used exclusively on the floating AI assistant trigger and chat header.
 */
export function BarberChatIcon({ className = 'w-6 h-6', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Classic tailored chat contour */}
      <path d="M16 4.5C9.65 4.5 4.5 9.15 4.5 14.9c0 2.55 1.02 4.89 2.7 6.7L5.8 26.8l5.45-1.85c1.48.49 3.08.75 4.75.75 6.35 0 11.5-4.65 11.5-10.4S22.35 4.5 16 4.5Z" />
      {/* Minimalist crossed barber scissors inside bubble */}
      <circle cx="12.2" cy="18.2" r="1.95" />
      <circle cx="19.8" cy="18.2" r="1.95" />
      <path d="M13.5 16.7 19.6 9.9" />
      <path d="M18.5 16.7 12.4 9.9" />
      <circle cx="16" cy="13.85" r="0.65" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Editorial line-art ornament: straight razor, scissors & comb divider.
 * Always wrapped in pointer-events-none overflow-hidden containers.
 */
export function BarberLineArtBackdrop({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Minimalist crossed straight razor & scissors crest */}
      <circle cx="128" cy="86" r="10" />
      <circle cx="192" cy="86" r="10" />
      <path d="M135 78 189 22" />
      <path d="M185 78 131 22" />
      <circle cx="160" cy="52" r="2.2" />
      {/* Comb silhouette on left */}
      <path d="M36 52h56v14H36z" />
      <path d="M44 52v8M52 52v8M60 52v8M68 52v8M76 52v8M84 52v8" />
      {/* Straight razor outline on right */}
      <path d="M228 60h56c2 0 4-2 4-4v-6h-60v10Z" />
      <path d="M236 60l46 14" />
    </svg>
  );
}

/**
 * Corner bracket flourish for classic barbershop editorial framing.
 */
export function CornerFlourishes() {
  return (
    <div
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <span className="absolute top-3 left-3 h-4 w-4 border-t border-l border-[#D4A853]/35" />
      <span className="absolute top-3 right-3 h-4 w-4 border-t border-r border-[#D4A853]/35" />
      <span className="absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#D4A853]/35" />
      <span className="absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#D4A853]/35" />
    </div>
  );
}
