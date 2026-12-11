"use client";

import { useRef } from "react";
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { afterPaint } from "@/lib/defer";
import { cn } from "@/lib/utils";

const LAP = 40; // spec §6: 40 s por vuelta
const HOVER = "(hover: hover) and (pointer: fine)";

// Spec §6/§7: loop infinito; la velocidad sube con la del scroll y el sentido lo da la dirección del scroll.
// Pausado en hover (solo mouse) y estático con reduced motion. La fila 2 va al revés.
// Es decorativo: el texto va una vez en sr-only.
export function Marquee({ rows }: { rows: string[][] }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    (ctx) =>
      afterPaint(ctx, () => {
        const root = ref.current!;
        const tracks = gsap.utils.toArray<HTMLElement>(
          ".js-marquee-track",
          root,
        );
        const mm = gsap.matchMedia();

        mm.add(MOTION_OK, () => {
          const pos = tracks.map(() => 0); // xPercent en [-50, 0): media pista = una copia
          const set = tracks.map((t) => gsap.quickSetter(t, "xPercent"));
          const wrap = gsap.utils.wrap(-50, 0);
          const s = { dir: 1, boost: 0, hover: 1, speed: 1, on: false };

          // La velocidad del scroll sale de ScrollTrigger: anda igual con Lenis (desktop) y con scroll nativo (mobile).
          ScrollTrigger.create({
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => (s.on = self.isActive),
            onUpdate: (self) => {
              s.dir = self.direction;
              s.boost = Math.max(
                s.boost,
                Math.min(Math.abs(self.getVelocity()) / 400, 6),
              );
            },
          });

          const tick = (_: number, dt: number) => {
            if (!s.on) return;
            const k = gsap.ticker.deltaRatio(60);
            s.boost *= Math.pow(0.94, k);
            s.speed +=
              (s.dir * (1 + s.boost) * s.hover - s.speed) *
              (1 - Math.pow(0.9, k));
            pos.forEach((x, i) => {
              pos[i] = wrap(
                x - (i % 2 ? -1 : 1) * s.speed * (50 / LAP) * (dt / 1000),
              );
              set[i](pos[i]);
            });
          };
          gsap.ticker.add(tick);

          const pause = () => (s.hover = 0);
          const play = () => (s.hover = 1);
          const fine = matchMedia(HOVER).matches;
          if (fine) {
            root.addEventListener("pointerenter", pause);
            root.addEventListener("pointerleave", play);
          }
          return () => {
            gsap.ticker.remove(tick);
            root.removeEventListener("pointerenter", pause);
            root.removeEventListener("pointerleave", play);
          };
        });
      }),
    { scope: ref },
  );

  return (
    <div ref={ref} className="relative overflow-hidden border-y border-rule">
      <p className="sr-only">{rows.flat().join(", ")}</p>
      {rows.map((row, r) => (
        <div
          key={r}
          aria-hidden="true"
          className={cn("py-3 md:py-4", r % 2 && "bg-ink text-surface")}
        >
          {/* Dos copias iguales: al llegar a -50% la pista vuelve a 0 sin salto. Cada copia repite la fila para cubrir pantallas anchas. */}
          <div className="js-marquee-track flex w-max will-change-transform">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0">
                {[...row, ...row].map((word, i) => (
                  <span
                    key={i}
                    className="flex items-center font-display text-display-l whitespace-nowrap uppercase"
                  >
                    {word}
                    <span className="mx-[0.35em] size-[0.28em] bg-current" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
