import { cn } from "@/lib/utils";

const MOVE = "transition-transform duration-400 ease-out-expo";

// □ en reposo, ■ activo: menú mobile, puntos de Trabajos y labels de sección.
export function Square({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="relative size-2 shrink-0 border border-current"
    >
      <span
        className={cn(
          "absolute inset-0 bg-current",
          MOVE,
          active ? "scale-100" : "scale-0",
        )}
      />
    </span>
  );
}

// Text roll: el texto sube y una copia entra desde abajo. Necesita un ancestro con `group`.
export function RollText({ children }: { children: string }) {
  const roll = cn(
    MOVE,
    "block group-hover:-translate-y-full group-focus-visible:-translate-y-full",
  );
  return (
    <span className="relative block overflow-hidden">
      <span className={roll}>{children}</span>
      <span
        aria-hidden="true"
        className={cn(roll, "absolute inset-x-0 top-full")}
      >
        {children}
      </span>
    </span>
  );
}

// Íconos del nav (ronda 2): trazo fino de 1.25 y puntas rectas, en lugar del □/■.
const NAV_ICONS: Record<string, React.ReactNode> = {
  // Dos cards apiladas.
  trabajos: <path d="M2.5 5.5h9v8h-9zM5 3h8.5v8" />,
  // Escalones: un paso tras otro.
  proceso: <path d="M2 13.5h4v-4h4v-4h4v-3" />,
  // Persona.
  "sobre-mi": (
    <>
      <circle cx="8" cy="5" r="2.5" />
      <path d="M3 14c0-2.8 2.2-4.75 5-4.75s5 1.95 5 4.75" />
    </>
  ),
};

// La sección activa se marca con una línea bajo el texto (aria-current).
export function NavLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <a
      href={href}
      aria-current={active ? "true" : undefined}
      className="group flex min-h-11 items-center gap-2 font-mono text-label uppercase"
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="square"
        aria-hidden="true"
        focusable="false"
        className="size-3.5 shrink-0"
      >
        {NAV_ICONS[href.slice(1)]}
      </svg>
      <span className="relative after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-400 after:ease-out-expo group-aria-[current=true]:after:scale-x-100">
        <RollText>{label}</RollText>
      </span>
    </a>
  );
}
