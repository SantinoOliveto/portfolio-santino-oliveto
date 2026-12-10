"use client";

import type { RefObject } from "react";
import { DUR, EASE, MOTION_OK, gsap, useGSAP } from "@/lib/gsap";

const MAX = 12;

// Spec §6: magnético hasta 12 px (0.4 s expo.out), vuelve con elastic. Solo mouse y sin reduced motion.
export function useMagnetic(ref: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
      let box = el.getBoundingClientRect();
      // El rect se toma al entrar: medirlo en cada move incluiría el propio desplazamiento.
      const enter = () => (box = el.getBoundingClientRect());
      const move = (e: PointerEvent) => {
        const pull = (d: number) => gsap.utils.clamp(-MAX, MAX, d * 0.35);
        gsap.to(el, {
          x: pull(e.clientX - box.left - box.width / 2),
          y: pull(e.clientY - box.top - box.height / 2),
          duration: DUR.base,
          ease: EASE.out,
          overwrite: "auto",
        });
      };
      const leave = () =>
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: DUR.slow,
          ease: EASE.mascot,
          overwrite: "auto",
        });
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    });
  });
}
