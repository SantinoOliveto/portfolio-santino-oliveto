"use client";

import type Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { mainSections, sectionTop } from "@/lib/sections";
import { useReducedMotion } from "@/lib/use-reduced-motion";

// La instancia queda acá para la scrollbar custom; `hold` frena el snap mientras se arrastra.
export const scroller: { lenis?: Lenis; hold: boolean } = { hold: false };

// Snap híbrido (ronda 2): al soltar cerca del inicio de una sección, encaja con una animación suave.
// Lejos de un inicio (secciones más altas que la pantalla) el scroll queda libre.
const SNAP_RANGE = 0.25; // fracción del alto de pantalla
const SNAP_WAIT = 150; // ms sin scroll para considerar que el usuario soltó

function snapTarget(y: number) {
  // Dentro de un pin con recorrido no actúa: Trabajos tiene su propio snap y Proceso scrubbea.
  const inPin = ScrollTrigger.getAll().some(
    (t) =>
      t.pin && t.vars.pinSpacing !== false && y > t.start + 1 && y < t.end - 1,
  );
  if (inPin) return null;
  const header =
    document.querySelector<HTMLElement>("body > header")?.offsetHeight ?? 0;
  const points = mainSections().map((s) => {
    // [data-snap-at]: la sección encaja en su contenido y no en su borde (el degradé de Propuesta).
    const at = s.querySelector<HTMLElement>("[data-snap-at]");
    return at ? sectionTop(at) - header : sectionTop(s);
  });
  points.push(ScrollTrigger.maxScroll(window)); // el footer entero
  const range = innerHeight * SNAP_RANGE;
  let best: number | null = null;
  for (const p of points)
    if (
      Math.abs(p - y) < range &&
      (best === null || Math.abs(p - y) < Math.abs(best - y))
    )
      best = p;
  return best;
}

// Spec §6/§8: Lenis solo en desktop y sin reduced-motion, movido por el ticker de GSAP.
// El snap vive acá: sin Lenis (mobile, reduced motion) no hay snap.
export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      // Import dinámico: en mobile Lenis no se usa, así que no se descarga.
      let lenis: Lenis | undefined;
      let alive = true;
      let timer = 0;
      const settle = () => {
        const y = window.scrollY;
        const p = scroller.hold ? null : snapTarget(y);
        if (p !== null && Math.abs(p - y) > 1)
          lenis?.scrollTo(p, {
            duration: 0.9,
            easing: (t) => 1 - Math.pow(2, -10 * t), // expo.out
          });
      };
      const update = (time: number) => lenis?.raf(time * 1000);
      import("lenis").then(({ default: LenisCtor }) => {
        if (!alive) return;
        lenis = new LenisCtor({ autoRaf: false, lerp: 0.1, anchors: true });
        lenis.on("scroll", ScrollTrigger.update);
        lenis.on("scroll", () => {
          clearTimeout(timer);
          timer = window.setTimeout(settle, SNAP_WAIT);
        });
        scroller.lenis = lenis;
        gsap.ticker.add(update);
        gsap.ticker.lagSmoothing(0);
      });
      return () => {
        alive = false;
        clearTimeout(timer);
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
