"use client";

import { useRef } from "react";
import { Mascot } from "@/components/mascot/mascot";
import { GridLines } from "@/components/ui/grid-lines";
import { ArrowDiagonalIcon } from "@/components/ui/icons";
import {
  DUR,
  EASE,
  MOTION_OK,
  REDUCED_MOTION,
  SplitText,
  gsap,
  useGSAP,
} from "@/lib/gsap";
import { onIntro } from "@/lib/intro";
import { cn } from "@/lib/utils";

const ROLL =
  "absolute inset-0 size-full transition-transform duration-400 ease-out-expo";

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const hero = ref.current!;
      const title = hero.querySelector<HTMLElement>(".js-hero-title")!;
      const rest = gsap.utils.toArray<HTMLElement>(".js-hero-in");
      const grid = hero.querySelector(".js-hero-grid");
      const mascot = hero.querySelector(".js-hero-mascot");
      const mm = gsap.matchMedia();

      // La entrada arranca cuando el loader suelta la pantalla (o enseguida si se salteó).
      const intro = () => {
        // Spec §6: líneas desde abajo dentro de máscara, 1 s power4.out, stagger 0.08.
        SplitText.create(title, {
          type: "lines",
          mask: "lines",
          linesClass: "line",
          autoSplit: true,
          onSplit: (self) => {
            gsap.set(title, { autoAlpha: 1 });
            return gsap.from(self.lines, {
              yPercent: 140, // 110 deja asomar las tildes dentro de la máscara (auditoría #21)
              duration: 1,
              ease: EASE.text,
              stagger: 0.08,
            });
          },
        });
        // Bajada, label de scroll y flecha después del titular: fade + y 12 px, 0.6 s expo.out.
        gsap.fromTo(
          rest,
          { autoAlpha: 0, y: 12 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            ease: EASE.out,
            stagger: 0.06,
            delay: 0.6,
          },
        );
        // Mascota (mobile y tablet): entra con rebote, el único elemento que rebota (spec §1).
        gsap.fromTo(
          mascot,
          { autoAlpha: 0, scale: 0.6, transformOrigin: "50% 100%" },
          {
            autoAlpha: 1,
            scale: 1,
            duration: DUR.xslow,
            ease: EASE.mascot,
            delay: 0.3,
          },
        );
      };
      // Se registra en el context de la query (no con contextSafe): si onIntro la corre en el acto,
      // contextSafe metería el context de useGSAP dentro de este y al revertir GSAP entra en un ciclo.
      mm.add(MOTION_OK, (ctx) =>
        onIntro(ctx.add("intro", intro) as () => void),
      );

      mm.add(REDUCED_MOTION, () => {
        gsap.to([title, ...rest, mascot], { autoAlpha: 1, duration: DUR.fast });
      });

      // Desktop: hero pineado y la sección siguiente lo tapa. Capas a distinta profundidad:
      // titular sube 20% y escala a 0.92, grilla −5%. Mobile sin pin ni parallax (spec §8).
      mm.add(`${MOTION_OK} and (min-width: 768px)`, () => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              pin: true,
              pinSpacing: false,
              scrub: 0.6,
              // Sin pinSpacing, al terminar el pin el hero queda debajo de Propuesta y se transparentaba
              // por el final del degradé (auditoría #5): pasado el pin se esconde.
              onLeave: () => gsap.set(hero, { autoAlpha: 0 }),
              onEnterBack: () => gsap.set(hero, { autoAlpha: 1 }),
            },
          })
          .to(
            title,
            {
              yPercent: -20,
              scale: 0.92,
              transformOrigin: "0% 100%",
              ease: "none",
            },
            0,
          )
          .to(grid, { yPercent: -5, ease: "none" }, 0);
        // Si se pasa a mobile con el hero escondido, vuelve a verse.
        return () => gsap.set(hero, { clearProps: "opacity,visibility" });
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="inicio"
      data-theme="orange"
      aria-labelledby="hero-title"
      className="relative h-svh overflow-hidden bg-surface text-ink"
    >
      <GridLines tall className="js-hero-grid" />

      <div className="relative shell flex h-full flex-col pt-[calc(var(--header-h)+--spacing(6))] pb-6 md:pt-[calc(var(--header-h)+--spacing(8))] md:pb-12">
        {/* Mobile y tablet (auditoría, pregunta 3): la mascota llena el hueco entre el header y el titular
            y sigue el dedo o la inclinación. */}
        <div className="js-hero-mascot js-reveal flex min-h-0 flex-1 items-center justify-center py-6 lg:hidden">
          <Mascot
            variant="color"
            follow="touch"
            className="aspect-square h-full max-h-80 max-w-full md:max-h-[28rem]"
          />
        </div>

        <div className="@container mt-auto">
          <h1
            id="hero-title"
            className="js-hero-title js-reveal font-display text-hero uppercase"
          >
            Tu emprendimiento,
            <br /> tu página.
          </h1>
          {/* Subtítulo pegado al titular y alineado con él (ronda 2). */}
          <p className="js-hero-in js-reveal mt-4 text-body-l md:mt-6">
            Llamativa y accesible.
          </p>
        </div>

        <div className="mt-6 grid-page items-end md:mt-10">
          <p
            aria-hidden="true"
            className="js-hero-in js-reveal col-span-2 font-mono text-label uppercase md:col-span-4 lg:col-span-6"
          >
            [ Scroll ]
          </p>
          <a
            href="#propuesta"
            aria-label="Seguir bajando"
            className="js-hero-in js-reveal group/arrow relative col-span-2 size-(--text-display-xl) justify-self-end overflow-hidden md:col-span-4 lg:col-span-6"
          >
            {/* Hover: la flecha se va en diagonal y entra otra desde arriba a la izquierda. */}
            <ArrowDiagonalIcon
              className={cn(
                ROLL,
                "group-hover/arrow:translate-x-full group-hover/arrow:translate-y-full group-focus-visible/arrow:translate-x-full group-focus-visible/arrow:translate-y-full",
              )}
            />
            <ArrowDiagonalIcon
              className={cn(
                ROLL,
                "-translate-x-full -translate-y-full group-hover/arrow:translate-x-0 group-hover/arrow:translate-y-0 group-focus-visible/arrow:translate-x-0 group-focus-visible/arrow:translate-y-0",
              )}
            />
          </a>
        </div>
      </div>
    </section>
  );
}
