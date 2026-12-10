"use client";

import { useRef } from "react";
import { GridLines } from "@/components/ui/grid-lines";
import { Reveal } from "@/components/ui/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import { PROCESS } from "@/content/sections";
import { EASE, MOTION_OK, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { afterPaint } from "@/lib/defer";

const pad = (n: number) => String(n).padStart(2, "0");

export function Process() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (ctx) =>
      afterPaint(ctx, () => {
        const root = ref.current!;
        const track = root.querySelector<HTMLElement>(".js-track")!;
        const panels = gsap.utils.toArray<HTMLElement>(".js-panel", root);
        const counted = new Set<number>();
        const mm = gsap.matchMedia();

        // Spec §7 ProcessPanel: Fuera · Activo · Pasado. El número cuenta desde 00 la primera vez que se activa.
        let current = -2;
        const activate = (index: number) => {
          if (index === current) return;
          current = index;
          panels.forEach((panel, i) => {
            panel.dataset.state =
              i < index ? "past" : i === index ? "on" : "out";
          });
          if (index < 0 || counted.has(index)) return;
          counted.add(index);
          const num = panels[index].querySelector(".js-num")!;
          const n = { v: 0 };
          gsap.to(n, {
            v: index + 1,
            duration: 0.6,
            ease: EASE.out,
            onUpdate: () => void (num.textContent = pad(Math.round(n.v))),
          });
        };

        mm.add({ motion: MOTION_OK, desktop: "(min-width: 768px)" }, (ctx) => {
          const { motion, desktop } = ctx.conditions!;
          // Reduced motion: paneles apilados y quietos (sin data-state se ven todos).
          if (!motion) return;

          if (desktop) {
            // El layout horizontal existe solo con el pin: sin JS o con reduced motion quedan apilados.
            root.dataset.pinned = "";
            const distance = () => track.scrollWidth - track.clientWidth;
            // Spec §6: sección pineada, los paneles se desplazan en X con scrub 1.
            ScrollTrigger.create({
              trigger: root,
              pin: true,
              start: "top top",
              end: () => `+=${distance()}`,
              scrub: 1,
              invalidateOnRefresh: true,
              refreshPriority: 1,
              animation: gsap.to(track, { x: () => -distance(), ease: "none" }),
              onUpdate: (self) =>
                activate(Math.round(self.progress * (panels.length - 1))),
            });
            activate(0);
            ScrollTrigger.sort();
            ScrollTrigger.refresh();
          } else {
            // Mobile (spec §8): apilados, sin pin; se activa el panel que cruza el 60% de la pantalla.
            panels.forEach((panel, i) =>
              ScrollTrigger.create({
                trigger: panel,
                start: "top 60%",
                onEnter: () => activate(i),
                onLeaveBack: () => activate(i - 1),
              }),
            );
            activate(-1);
          }

          return () => {
            current = -2;
            panels.forEach((panel) => delete panel.dataset.state);
            delete root.dataset.pinned;
          };
        });
      }),
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="proceso"
      data-theme="black"
      aria-labelledby="proceso-title"
      className="group/proc relative flex flex-col overflow-x-clip bg-surface py-24 text-ink data-pinned:h-svh data-pinned:pt-[calc(var(--header-h)+2rem)] data-pinned:pb-12 md:py-32"
    >
      <GridLines />
      <Reveal className="relative shell">
        <SectionLabel>Proceso</SectionLabel>
        <h2
          id="proceso-title"
          className="js-title mt-6 font-display text-display-xl leading-[0.95] text-balance uppercase"
        >
          {PROCESS.title}
        </h2>
      </Reveal>

      <ol className="js-track relative shell mt-12 flex flex-col gap-12 group-data-pinned/proc:mt-auto group-data-pinned/proc:flex-row group-data-pinned/proc:gap-0 md:mt-20">
        {PROCESS.steps.map((step, i) => (
          <li
            key={step.name}
            className="js-panel border-t border-rule pt-6 transition-opacity duration-500 ease-out-expo group-data-pinned/proc:w-[min(42rem,58vw)] group-data-pinned/proc:shrink-0 group-data-pinned/proc:border-t-0 group-data-pinned/proc:border-l group-data-pinned/proc:pt-0 group-data-pinned/proc:pr-10 group-data-pinned/proc:pl-6 data-[state=out]:opacity-25 data-[state=past]:opacity-40"
          >
            <span
              aria-hidden="true"
              className="js-num block font-display text-display-xxl leading-[0.85] text-accent tabular-nums"
            >
              {pad(i + 1)}
            </span>
            <h3 className="mt-6 font-display text-display-l uppercase md:mt-8">
              <span className="sr-only">Paso {i + 1}: </span>
              {step.name}
            </h3>
            <p className="mt-4 max-w-[34ch] text-body-l">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
