import { siWhatsapp } from "simple-icons";

type IconProps = { className?: string };

export function WhatsAppIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={siWhatsapp.path} />
    </svg>
  );
}

// Flecha gigante del hero: trazo grueso y puntas rectas, en la línea de Anton.
export function ArrowDiagonalIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="11"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Con caps cuadradas el trazo llega justo al borde del viewBox: alinea con la grilla. */}
      <path d="M10 10 88 88M94.5 30v64.5H30" />
    </svg>
  );
}

export function ArrowIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M1.5 8h12M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}

// Sobre del mail del footer: mismo trazo que ArrowIcon.
export function MailIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M1.5 3.5h13v9h-13ZM2 4l6 5 6-5" />
    </svg>
  );
}
