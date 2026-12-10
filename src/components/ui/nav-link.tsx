import { cn } from "@/lib/utils";

const MOVE = "transition-transform duration-400 ease-out-expo";

// Spec §7 NavLink: □ en reposo, ■ en la sección activa.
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
      <Square active={active} />
      <RollText>{label}</RollText>
    </a>
  );
}
