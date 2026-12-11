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
        "group/btn relative inline-flex items-center overflow-hidden border border-accent bg-accent text-surface uppercase transition-[scale] duration-200 ease-out-expo active:scale-97",
        // lg (CTA final): mismo peso y tracking que text-button, más grande. En menos de 375 px baja a 14 px para entrar en una línea.
        size === "lg"
          ? "h-16 text-[0.875rem] leading-none font-semibold tracking-[0.04em] min-[375px]:text-[1rem] md:h-20 md:text-[1.25rem]"
          : "h-11 text-button md:h-12",
        className,
      )}
    >
      <Face
        label={label}
        whatsapp={whatsapp}
        diagonal={diagonal}
        lg={size === "lg"}
      />
      {/* Hover: la cara invertida entra con clip-path desde abajo, sin animar colores. */}
      <Face
        label={label}
        whatsapp={whatsapp}
        diagonal={diagonal}
        lg={size === "lg"}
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
  lg,
  className,
}: {
  label: string;
  hidden?: boolean;
  whatsapp?: boolean;
  diagonal?: boolean;
  lg?: boolean;
  className?: string;
}) {
  const icon = lg ? "size-5 md:size-6" : "size-4";
  return (
    <span
      aria-hidden={hidden}
      className={cn(
        "flex h-full w-full items-center justify-center",
        lg ? "gap-2 px-4 min-[375px]:px-5 md:gap-3 md:px-10" : "gap-2 px-4",
        className,
      )}
    >
      {whatsapp && <WhatsAppIcon className={cn(icon, "shrink-0")} />}
      <span className={cn("pt-px", lg && "whitespace-nowrap")}>{label}</span>
      {/* La flecha sale por la derecha y la copia entra por la izquierda. */}
      <span
        className={cn(
          "relative shrink-0 overflow-hidden",
          icon,
          diagonal && "-rotate-45",
        )}
      >
        <ArrowIcon
          className={cn(
            "absolute inset-0 size-full group-hover/btn:translate-x-[150%] group-focus-visible/btn:translate-x-[150%]",
            MOVE,
          )}
        />
        <ArrowIcon
          className={cn(
            "absolute inset-0 size-full -translate-x-[150%] group-hover/btn:translate-x-0 group-focus-visible/btn:translate-x-0",
            MOVE,
          )}
        />
      </span>
    </span>
  );
}
