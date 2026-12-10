"use client";

import { ScrollTrigger, useGSAP } from "@/lib/gsap";

// El footer sticky está "en pantalla" detrás del main desde el principio y Chrome lo tomaba como LCP
// (el wordmark gigante). Queda en opacidad 0 hasta que el main empieza a destaparlo.
export function CurtainGate() {
  useGSAP(() => {
    const main = document.querySelector("main")!;
    const footer = document.querySelector<HTMLElement>("body > footer")!;
    ScrollTrigger.create({
      trigger: main,
      start: "bottom bottom",
      // onEnter/onLeaveBack y no onToggle: en el scroll máximo el trigger cuenta como "salido".
      onEnter: () => void (footer.style.opacity = "1"),
      onLeaveBack: () => void (footer.style.opacity = ""),
    });
    // Con Tab a un link del footer tapado: baja hasta el final para que se vea.
    const focus = () =>
      window.scrollTo({ top: document.documentElement.scrollHeight });
    footer.addEventListener("focusin", focus);
    return () => footer.removeEventListener("focusin", focus);
  });
  return null;
}
