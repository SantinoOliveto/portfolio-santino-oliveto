"use client";

import type Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { sectionStart } from "@/lib/sections";
import { useReducedMotion } from "@/lib/use-reduced-motion";

// La instancia queda acá para la scrollbar custom y el anillo; `hold` frena el snap del anillo mientras
// se arrastra la scrollbar.
export const scroller: { lenis?: Lenis; hold: boolean } = { hold: false };

// Lleva a una sección (nav, menú, logo, flecha del hero, scrollbar). El destino sale de sectionStart:
// conoce los pines y el header escondido (auditoría #5, #6, #8). Con Lenis va suave; sin Lenis (mobile,
// reduced motion) es nativo.
export function goTo(el: HTMLElement) {
  const section = el.closest<HTMLElement>("main section[data-theme]");
  const top = section
    ? sectionStart(section, sectionStart(section, true) > window.scrollY)
    : 0; // #main: arriba de todo
  if (scroller.lenis) return scroller.lenis.scrollTo(top);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: reduced ? "instant" : "smooth" });
}

// Links internos (#seccion): mismo destino que el nav, no el de la caja del elemento.
const onClick = (e: MouseEvent) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  const el = a && document.getElementById(a.hash.slice(1));
  if (!el || e.defaultPrevented) return;
  e.preventDefault();
  goTo(el);
};

// Spec §6/§8: Lenis solo en desktop y sin reduced-motion, movido por el ticker de GSAP.
// Scroll libre (ronda de retoques): el único snap es el del anillo de Trabajos (works.tsx).
export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      // Import dinámico: en mobile Lenis no se usa, así que no se descarga.
      let lenis: Lenis | undefined;
      let alive = true;
      const update = (time: number) => lenis?.raf(time * 1000);
      import("lenis").then(({ default: LenisCtor }) => {
        if (!alive) return;
        lenis = new LenisCtor({ autoRaf: false, lerp: 0.1 });
        lenis.on("scroll", ScrollTrigger.update);
        scroller.lenis = lenis;
        gsap.ticker.add(update);
        gsap.ticker.lagSmoothing(0);
      });

      return () => {
        alive = false;
        scroller.lenis = undefined;
        gsap.ticker.remove(update);
        gsap.ticker.lagSmoothing(500, 33);
        lenis?.destroy();
      };
    });
    return () => mm.revert();
  }, [reduced]);

  return null;
}
