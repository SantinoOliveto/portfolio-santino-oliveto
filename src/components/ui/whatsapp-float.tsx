"use client";

import { useRef } from "react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { NEW_TAB, WHATSAPP_URL } from "@/content/site";
import {
  DUR,
  EASE,
  REDUCED_MOTION,
  ScrollTrigger,
  gsap,
  useGSAP,
} from "@/lib/gsap";
import { watchSections } from "@/lib/sections";

// Spec §7/§8: flotante solo en mobile, oculto en el hero y en el CTA final. También mientras se ve
// cualquier parte de Trabajos (auditoría, pregunta 2): tapaba la flecha "Siguiente" del carrusel.
const HIDDEN_IN = new Set(["inicio", "contacto"]);

export function WhatsAppFloat() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add({ mobile: "(max-width: 767px)", reduce: REDUCED_MOTION }, (ctx) => {
      const { mobile, reduce } = ctx.conditions!;
      if (!mobile) return;
      let visible = false;
      let hiddenHere = true;
      let inWorks = false;
      gsap.set(el, { autoAlpha: 0, scale: reduce ? 1 : 0.6 });

      const toggle = () => {
        const show = !hiddenHere && !inWorks;
        if (show === visible) return;
        visible = show;
        gsap.to(el, {
          autoAlpha: show ? 1 : 0,
          scale: show || reduce ? 1 : 0.6,
          duration: reduce ? DUR.fast : DUR.base,
          ease: EASE.out,
          overwrite: true,
        });
      };

      watchSections(
        () => {
          const box = el.getBoundingClientRect();
          return box.top + box.height / 2;
        },
        (section) => {
          // Toma el tema de la sección de abajo: invertido sobre naranja, primario sobre negro.
          el.dataset.theme = section.dataset.theme;
          hiddenHere = HIDDEN_IN.has(section.id);
          toggle();
        },
      );
      ScrollTrigger.create({
        trigger: document.getElementById("trabajos"),
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          inWorks = self.isActive;
          toggle();
        },
      });
    });
  });

  return (
    <div
      ref={ref}
      data-theme="orange"
      className="invisible fixed right-(--margin) bottom-[calc(var(--margin)+env(safe-area-inset-bottom))] z-40 opacity-0 md:hidden"
    >
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex size-14 items-center justify-center rounded-full bg-accent text-surface transition-[scale] duration-200 ease-out-expo active:scale-97"
      >
        <WhatsAppIcon className="size-6" />
        <span className="sr-only">Escribime por WhatsApp {NEW_TAB}</span>
      </a>
    </div>
  );
}
