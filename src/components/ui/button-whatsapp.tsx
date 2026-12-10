"use client";

import { useRef } from "react";
import { ArrowIcon, WhatsAppIcon } from "@/components/ui/icons";
import { NEW_TAB, WHATSAPP_URL } from "@/content/site";
import { useMagnetic } from "@/lib/use-magnetic";
import { cn } from "@/lib/utils";

const MOVE = "transition-transform duration-400 ease-out-expo";

type ButtonProps = { label: string; className?: string; size?: "lg" };

export function ButtonWhatsApp(props: ButtonProps) {
  return <ButtonLink href={WHATSAPP_URL} whatsapp {...props} />;
}

// La variante sale sola del data-theme: naranja/negro sobre negro (Primario), negro/naranja sobre naranja (Invertido).
// Link externo siempre: abre en otra pestaña. `diagonal` gira la flecha a ↗ (y su roll sale en diagonal).
export function ButtonLink({
  href,
  label,
  className,
  whatsapp,
  diagonal,
  size,
}: ButtonProps & { href: string; whatsapp?: boolean; diagonal?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useMagnetic(ref);

  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group/btn relative inline-flex items-center overflow-hidden border border-accent bg-accent text-button text-surface uppercase transition-[scale] duration-200 ease-out-expo active:scale-97",
        size === "lg" ? "h-14 md:h-16" : "h-11 md:h-12",
        className,
      )}
    >
      <Face label={label} whatsapp={whatsapp} diagonal={diagonal} />
      {/* Hover: la cara invertida entra con clip-path desde abajo, sin animar colores. */}
      <Face
        label={label}
        whatsapp={whatsapp}
        diagonal={diagonal}
        hidden
        className={cn(
          "absolute inset-0 bg-surface text-accent [clip-path:inset(100%_0_0_0)] group-hover/btn:[clip-path:inset(0)] group-focus-visible/btn:[clip-path:inset(0)]",
          "transition-[clip-path] duration-400 ease-out-expo",
        )}
      />
      <span className="sr-only">{NEW_TAB}</span>
    </a>
  );
}

function Face({
  label,
  hidden,
  whatsapp,
  diagonal,
  className,
}: {
  label: string;
  hidden?: boolean;
  whatsapp?: boolean;
  diagonal?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden={hidden}
      className={cn(
        "flex h-full w-full items-center justify-center gap-2 px-4",
        className,
      )}
    >
      {whatsapp && <WhatsAppIcon className="size-4 shrink-0" />}
      <span className="pt-px">{label}</span>
      {/* La flecha sale por la derecha y la copia entra por la izquierda. */}
      <span
        className={cn(
          "relative size-4 shrink-0 overflow-hidden",
          diagonal && "-rotate-45",
        )}
      >
        <ArrowIcon
          className={cn(
            "absolute inset-0 size-4 group-hover/btn:translate-x-[150%] group-focus-visible/btn:translate-x-[150%]",
            MOVE,
          )}
        />
        <ArrowIcon
          className={cn(
            "absolute inset-0 size-4 -translate-x-[150%] group-hover/btn:translate-x-0 group-focus-visible/btn:translate-x-0",
            MOVE,
          )}
        />
      </span>
    </span>
  );
}
