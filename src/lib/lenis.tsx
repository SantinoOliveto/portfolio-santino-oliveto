"use client";

import type Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { mainSections, sectionEnd, sectionStart } from "@/lib/sections";
import { useReducedMotion } from "@/lib/use-reduced-motion";

// La instancia queda acá para la scrollbar custom y el anillo; `hold` frena el snap mientras se arrastra.
export const scroller: { lenis?: Lenis; hold: boolean } = { hold: false };

const EPS = 2; // px: a esta distancia de una parada ya se está encajado

// Snap direccional (auditoría, pregunta 1 C). Cada sección es un tramo [inicio, final]: si es más alta
// que la pantalla (o es un pin con recorrido) adentro el scroll es libre. Entre el final de una y el
// inicio de la siguiente no hay dónde quedarse: encaja en la que viene, en el sentido en que se iba.
// Así nunca deshace un movimiento. Un pin con [data-snap-steps] (el anillo de Trabajos) reparte
// paradas en su recorrido, una por proyecto. Devuelve null si no hay que moverse.
export function snapY(y: number, down: boolean) {
  const stops = mainSections().flatMap((s) => {
    const start = sectionStart(s, down);
    const end = Math.max(start, sectionEnd(s));
    const steps = Number(s.dataset.snapSteps);
    if (!steps || end === start) return [[start, end]];
    return Array.from({ length: steps + 1 }, (_, i) => {
      const at = start + ((end - start) * i) / steps;
      return [at, at];
    });
  });
  const max = ScrollTrigger.maxScroll(window);
  stops.push([max, max]); // el footer entero
  if (stops.some(([a, b]) => y >= a - EPS && y <= b + EPS)) return null;
  for (let i = 1; i < stops.length; i++) {
    const from = stops[i - 1][1];
    const to = stops[i][0];
    if (y > from && y < to) return down ? to : from;
  }
  return null;
}

// Lleva a una sección (nav, menú, logo, flecha del hero, scrollbar). Con Lenis calcula el destino con
// sectionStart (conoce los pines: auditoría #8). Sin Lenis (mobile, reduced motion) va nativo, que
// respeta el scroll-margin y el snap CSS.
export function goTo(el: HTMLElement) {
  const lenis = scroller.lenis;
  if (!lenis) return el.scrollIntoView();
  const section = el.closest<HTMLElement>("main section[data-theme]");
  if (!section) return lenis.scrollTo(0); // #main: arriba de todo
  const down = sectionStart(section, true) > window.scrollY;
  lenis.scrollTo(sectionStart(section, down));
}

// Spec §6/§8: Lenis solo en desktop y sin reduced-motion, movido por el ticker de GSAP.
// El snap vive acá: en mobile lo hace el CSS (globals.css) y con reduced motion no hay.
export function SmoothScroll() {
  const reduced = useReducedMotion();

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

      // Un solo trigger para toda la página. El snap de ScrollTrigger espera a que el scroll frene
      // (con Lenis, cuando termina su inercia) y decide con la posición y el sentido del último scroll.
      const page: ScrollTrigger = ScrollTrigger.create({
        start: 0,
        end: "max",
        snap: {
          snapTo: () => {
            if (scroller.hold) return page.progress;
            const y = snapY(page.scroll(), page.direction > 0);
            return y === null ? page.progress : y / Math.max(page.end, 1);
          },
          directional: true,
          inertia: true,
          delay: 0.05,
          duration: { min: 0.4, max: 0.9 },
          ease: "power3.inOut",
          // ScrollTrigger decide cuando Lenis todavía arrastra los últimos px de su inercia. Si no se
          // corta, Lenis pisa la animación del snap, el sentido se lee al revés y el snap deshace el
          // movimiento. Cortada en el lugar, la rueda puede interrumpir el snap igual que siempre.
          onStart: () =>
            scroller.lenis?.scrollTo(window.scrollY, {
              immediate: true,
              force: true,
            }),
        },
      });

      // Links internos (#seccion): mismo destino que el snap, no el de la caja del elemento.
      const onClick = (e: MouseEvent) => {
        const a = (e.target as Element).closest<HTMLAnchorElement>(
          'a[href^="#"]',
        );
        const el = a && document.getElementById(a.hash.slice(1));
        if (!el || e.defaultPrevented) return;
        e.preventDefault();
        goTo(el);
      };
      document.addEventListener("click", onClick);

      return () => {
        alive = false;
        page.kill();
        document.removeEventListener("click", onClick);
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
