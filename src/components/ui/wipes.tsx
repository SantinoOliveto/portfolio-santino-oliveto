"use client";

import { afterPaint } from "@/lib/defer";
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

// Spec §6 cambio de sección: la sección entra con clip-path inset(100% 0 0 0) → inset(0), scrub,
// en el primer 40% de pantalla. El borde del color nuevo arranca abajo y alcanza al de la sección
// al final; debajo se ve el envoltorio [data-wipe], pintado con el color de la sección anterior.
// Va al final de la página: se crea después de los pines para medir bien.
// Solo desktop (ronda 1): en mobile repintar el clip-path de una sección entera en cada frame corta el scroll.
export function SectionWipes() {
  useGSAP((ctx) =>
    afterPaint(ctx, () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 768px)`, () => {
        const lag = gsap.parseEase("power3.in");
        const sections = [
          ...document.querySelectorAll<HTMLElement>("[data-wipe]"),
        ].map((wrap) => {
          const section = wrap.querySelector<HTMLElement>("section")!;
          ScrollTrigger.create({
            trigger: wrap,
            start: "top bottom",
            end: "top 60%",
            onUpdate: ({ progress: p }) => {
              const inset = 0.4 * innerHeight * (p - lag(p));
              section.style.clipPath =
                inset > 0 ? `inset(${inset}px 0 0 0)` : "";
            },
          });
          return section;
        });
        return () => sections.forEach((s) => (s.style.clipPath = ""));
      });
    }),
  );
  return null;
}
