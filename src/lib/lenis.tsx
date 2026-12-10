"use client";

import type Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";

// Spec §6/§8: Lenis solo en desktop y sin reduced-motion, movido por el ticker de GSAP.
// shortcut: la instancia no se expone; cuando el loader o el marquee necesiten stop()/velocity, pasarla por context.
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
        lenis = new LenisCtor({ autoRaf: false, lerp: 0.1, anchors: true });
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(update);
        gsap.ticker.lagSmoothing(0);
      });
      return () => {
        alive = false;
        gsap.ticker.remove(update);
        gsap.ticker.lagSmoothing(500, 33);
        lenis?.destroy();
      };
    });
    return () => mm.revert();
  }, [reduced]);

  return null;
}
