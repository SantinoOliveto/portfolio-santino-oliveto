"use client";

import { useRef, useState } from "react";
import { Mascot, type MascotHandle } from "@/components/mascot/mascot";
import { EASE, gsap, useGSAP } from "@/lib/gsap";
import { INTRO_KEY, finishIntro } from "@/lib/intro";

// Spec §6/§8: contador 000→100 atado a la carga de fuentes, salida con clip-path hacia arriba.
// count: hasta 90 por tiempo; cap: tope total del contador si las fuentes tardan; exit: salida.
// Total típico: ~1.4 s desktop y ~0.95 s mobile (docs/decisiones.md).
const TIMING = {
  desktop: { count: 0.5, cap: 1.2, exit: 0.8 },
  mobile: { count: 0.25, cap: 0.4, exit: 0.6 },
};
const OPEN = "inset(0% 0% 0% 0%)";
const GONE = "inset(0% 0% 100% 0%)";

const wait = (s: number) => new Promise((r) => setTimeout(r, s * 1000));

export function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const mascot = useRef<MascotHandle>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    (_, contextSafe) => {
      const root = document.documentElement;
      // Visita repetida o reduced motion: el script del <head> ya lo ocultó antes de pintar.
      if (root.dataset.intro === "skip") {
        finishIntro();
        setGone(true);
        return;
      }
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {
        // Sin sessionStorage (modo privado estricto): se vuelve a ver en la próxima visita, nada más.
      }

      const panel = ref.current!;
      const t = window.matchMedia("(max-width: 767px)").matches
        ? TIMING.mobile
        : TIMING.desktop;
      const n = { v: 0 };
      const render = () => {
        counterRef.current!.textContent = String(Math.round(n.v)).padStart(
          3,
          "0",
        );
      };

      root.style.overflow = "hidden";
      gsap.to(n, {
        v: 90,
        duration: t.count,
        ease: "power2.out",
        onUpdate: render,
      });
      gsap.delayedCall(0.1, () => mascot.current?.blink());

      const exit = contextSafe!(() => {
        gsap
          .timeline()
          .to(n, { v: 100, duration: 0.12, ease: "none", onUpdate: render })
          .call(() => mascot.current?.wink())
          .to(panel, { clipPath: GONE, duration: t.exit, ease: EASE.inOut })
          .to(
            ".js-loader-content",
            { yPercent: -30, duration: t.exit, ease: EASE.inOut },
            "<",
          )
          // El titular empieza a subir mientras la cortina destapa el hero.
          .call(finishIntro, [], `<${t.exit * 0.4}`)
          .call(() => {
            root.style.overflow = "";
            setGone(true);
          });
      });

      // Sigue cuando cargaron las fuentes y pasó el mínimo, sin pasarse del tope.
      Promise.all([
        Promise.race([document.fonts.ready, wait(t.cap - 0.12)]),
        wait(t.count),
      ]).then(exit);

      return () => {
        root.style.overflow = "";
      };
    },
    { scope: ref },
  );

  if (gone) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-lenis-prevent
      data-theme="orange"
      className="js-loader fixed inset-0 z-[100] touch-none bg-surface text-ink"
      style={{ clipPath: OPEN }}
    >
      <div className="js-loader-content relative shell flex h-full items-center justify-center">
        <Mascot ref={mascot} variant="mono" follow="none" className="size-40" />
        <span
          ref={counterRef}
          className="absolute right-(--margin) bottom-6 font-mono text-display-l tabular-nums md:bottom-12"
        >
          000
        </span>
      </div>
    </div>
  );
}
