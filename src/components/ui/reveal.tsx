"use client";

import { type ReactNode, useRef } from "react";
import {
  DUR,
  EASE,
  MOTION_OK,
  REDUCED_MOTION,
  SplitText,
  gsap,
  useGSAP,
} from "@/lib/gsap";
import { afterPaint } from "@/lib/defer";

// Entradas de sección por clase, para que el contenido siga siendo server component:
// .js-title (títulos), .js-fade (labels y textos), .js-cells > .js-cell (grillas), .js-words (manifiesto),
// .js-draw (íconos de trazo con pathLength=1, se dibujan al entrar).
export function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    (ctx) =>
      afterPaint(ctx, () => {
        const q = gsap.utils.selector(ref);
        const titles = q(".js-title");
        const fades = q(".js-fade");
        const groups = q(".js-cells");
        const cells = q(".js-cell");
        const once = (trigger: Element, start = "top 80%") => ({
          trigger,
          start,
          once: true,
        });
        const mm = gsap.matchMedia();

        mm.add(MOTION_OK, () => {
          // Spec §6 títulos de sección: líneas desde abajo con máscara, 0.8 s power4.out, stagger 0.06, una vez.
          titles.forEach((title) =>
            SplitText.create(title, {
              type: "lines",
              mask: "lines",
              linesClass: "line", // la máscara queda .line-mask: aire para tildes (ATRÁS, QUÉ, PÁGINA)
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 140, // 110 deja asomar las tildes dentro de la máscara (auditoría #21)
                  duration: DUR.slow,
                  ease: EASE.text,
                  stagger: 0.06,
                  scrollTrigger: once(title),
                }),
            }),
          );
          fades.forEach((el) =>
            gsap.from(el, {
              autoAlpha: 0,
              y: 12,
              duration: 0.6,
              ease: EASE.out,
              scrollTrigger: once(el, "top 85%"),
            }),
          );
          // Spec §5.8: fade + escala 0.9 → 1, stagger 0.03 en diagonal desde arriba a la izquierda.
          groups.forEach((group) =>
            gsap.from(group.querySelectorAll(".js-cell"), {
              autoAlpha: 0,
              scale: 0.9,
              duration: 0.6,
              ease: EASE.out,
              stagger: { each: 0.03, grid: "auto", from: "start" },
              scrollTrigger: once(group),
            }),
          );
          // Íconos: cada trazo se dibuja escalonado, después del fade de su bloque.
          q(".js-draw").forEach((icon) =>
            gsap.from(icon.children, {
              strokeDashoffset: 1,
              duration: 1,
              ease: "power2.inOut",
              stagger: 0.15,
              delay: 0.2,
              scrollTrigger: once(icon, "top 85%"),
            }),
          );
          // Spec §6 manifiesto: cada palabra de 0.15 a 1 con scrub 0.5. Sin pin, el recorrido va
          // de que entra a que llega al 40% de la pantalla (docs/decisiones.md).
          q(".js-words").forEach((text) =>
            SplitText.create(text, {
              type: "words",
              aria: "none", // el texto ya está aria-hidden con su copia sr-only al lado
              autoSplit: true,
              onSplit: (self) =>
                gsap.fromTo(
                  self.words,
                  { opacity: 0.15 },
                  {
                    opacity: 1,
                    ease: "none",
                    stagger: 0.1,
                    scrollTrigger: {
                      trigger: text,
                      start: "top 85%",
                      end: "bottom 40%",
                      scrub: 0.5,
                    },
                  },
                ),
            }),
          );
        });

        // Spec §9: fade 0.2 s sin desplazamiento ni stagger; el manifiesto queda entero.
        mm.add(REDUCED_MOTION, () => {
          [...titles, ...fades, ...cells].forEach((el) =>
            gsap.from(el, {
              autoAlpha: 0,
              duration: DUR.fast,
              scrollTrigger: once(el, "top 85%"),
            }),
          );
        });
      }),
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
