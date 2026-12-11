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
        const nums = panels.map((p) => p.querySelector(".js-num")!);
        // El HTML ya trae el número final; esto lo repone si una cuenta quedó a medias.
        const settle = (i: number) => void (nums[i].textContent = pad(i + 1));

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
          const n = { v: 0 };
          gsap.to(n, {
            v: index + 1,
            duration: 0.6,
            ease: EASE.out,
            onUpdate: () =>
              void (nums[index].textContent = pad(Math.round(n.v))),
            onComplete: () => settle(index),
            onInterrupt: () => settle(index),
          });
          // Failsafe: si el ticker se frena (pestaña de fondo, ahorro de batería) nunca queda un 00.
          setTimeout(() => settle(index), 1000);
        };

        const reset = () => {
          current = -2;
          nums.forEach((_, i) => settle(i));
          panels.forEach((panel) => delete panel.dataset.state);
          delete root.dataset.pinned;
        };

        mm.add({ motion: MOTION_OK, desktop: "(min-width: 768px)" }, (ctx) => {
          const { motion, desktop } = ctx.conditions!;
          // Reduced motion: paneles apilados y quietos (sin data-state se ven todos).
          if (!motion) return;

          if (desktop) {
            // El layout horizontal existe solo con el pin: sin JS o con reduced motion quedan apilados.
            root.dataset.pinned = "";
            const wrap = root.parentElement!;
            const last = panels[panels.length - 1];
            // Termina con el último panel contra el margen derecho (auditoría, pregunta 4).
            const distance = () =>
              Math.max(
                0,
                last.offsetLeft +
                  last.offsetWidth -
                  track.clientWidth +
                  parseFloat(getComputedStyle(track).paddingRight),
              );
            // Sticky en CSS en vez de pin (auditoría #10: el pin sumaba CLS). El recorrido es el alto del
            // envoltorio y se mide antes de cada refresh.
            let margin = 0;
            const size = () => {
              wrap.style.height = `${innerHeight + distance()}px`;
              margin = parseFloat(getComputedStyle(track).paddingLeft);
            };
            size();
            ScrollTrigger.addEventListener("refreshInit", size);
            // Scroll libre: el recorrido puede quedar en cualquier punto. El contenido de un panel se apaga
            // mientras cruza un margen (a mitad de panel ya no se ve), en vez de quedar cortado contra el
            // borde de la pantalla. La línea del panel queda, como la grilla.
            const bodies = panels.map((p) =>
              p.querySelector<HTMLElement>(".js-edge")!,
            );
            const edges = () => {
              const x = gsap.getProperty(track, "x") as number;
              panels.forEach((p, i) => {
                const left = p.offsetLeft + x;
                const out = Math.max(
                  margin - left,
                  left + p.offsetWidth - (innerWidth - margin),
                  0,
                );
                bodies[i].style.opacity = String(
                  gsap.utils.clamp(0, 1, 1 - out / (p.offsetWidth / 2)),
                );
              });
            };
            // Spec §6: los paneles se desplazan en X con scrub 1.
            ScrollTrigger.create({
              trigger: wrap,
              start: "top top",
              end: "bottom bottom",
              scrub: 1,
              invalidateOnRefresh: true,
              animation: gsap.to(track, {
                x: () => -distance(),
                ease: "none",
                onUpdate: edges, // también mientras el scrub alcanza al scroll
              }),
              onRefresh: edges,
              onUpdate: (self) =>
                activate(Math.round(self.progress * (panels.length - 1))),
            });
            activate(0);
            // El cambio de layout mueve todo lo que viene después.
            ScrollTrigger.refresh();
            return () => {
              ScrollTrigger.removeEventListener("refreshInit", size);
              wrap.style.height = "";
              bodies.forEach((b) => (b.style.opacity = ""));
              reset();
            };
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

          return reset;
        });
      }),
    { scope: ref },
  );

  return (
    // Envoltorio del recorrido sticky en desktop: el JS le da el alto.
    <div data-pin-track>
      <section
        ref={ref}
        id="proceso"
        data-theme="black"
        aria-labelledby="proceso-title"
        className="group/proc relative top-0 flex flex-col overflow-x-clip bg-surface pt-[calc(var(--header-h)+2rem)] pb-24 text-ink data-pinned:sticky data-pinned:h-svh data-pinned:justify-center data-pinned:pb-12 md:pb-32"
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

        <ol className="js-track relative shell mt-12 flex flex-col gap-12 group-data-pinned/proc:flex-row group-data-pinned/proc:gap-0 md:mt-20">
          {PROCESS.steps.map((step, i) => (
            <li
              key={step.name}
              className="js-panel border-t border-rule pt-6 transition-opacity duration-500 ease-out-expo group-data-pinned/proc:w-[min(42rem,58vw)] group-data-pinned/proc:shrink-0 group-data-pinned/proc:border-t-0 group-data-pinned/proc:border-l group-data-pinned/proc:pt-0 group-data-pinned/proc:pr-10 group-data-pinned/proc:pl-6 group-data-pinned/proc:last:w-auto group-data-pinned/proc:last:pr-0 data-[state=out]:opacity-25 data-[state=past]:opacity-40"
            >
              <div className="js-edge">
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
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
