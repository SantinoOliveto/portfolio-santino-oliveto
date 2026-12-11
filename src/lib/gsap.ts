import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
// Celu: mostrar/ocultar la barra de direcciones no recalcula los triggers (evita saltos al scrollear).
ScrollTrigger.config({ ignoreMobileResize: true });

// Tokens de motion de docs/spec.md §6.
export const DUR = { fast: 0.2, base: 0.4, slow: 0.8, xslow: 1.2 } as const;
export const EASE = {
  out: "expo.out",
  inOut: "expo.inOut",
  text: "power4.out",
  mascot: "elastic.out(1, 0.5)",
} as const;

// Usar con gsap.matchMedia(): la animación completa solo corre bajo MOTION_OK; bajo REDUCED_MOTION va la versión de §9.
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
