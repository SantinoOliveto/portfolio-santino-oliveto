"use client";

import dynamic from "next/dynamic";
import {
  type CSSProperties,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ButtonLink } from "@/components/ui/button-whatsapp";
import { GridLines } from "@/components/ui/grid-lines";
import { ArrowIcon } from "@/components/ui/icons";
import { Square } from "@/components/ui/nav-link";
import {
  COUNT,
  STEP,
  brightness,
  facing,
  frontOf,
} from "@/components/works/ring";
import { RingCSS } from "@/components/works/ring-css";
import { CARDS, PROJECTS, SHOTS_PER_PROJECT } from "@/content/projects";
import { DUR, EASE, MOTION_OK, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { afterPaint } from "@/lib/defer";
import { onIntro } from "@/lib/intro";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { asset, cn } from "@/lib/utils";

const RingGL = dynamic(() => import("@/components/works/ring-gl"), {
  ssr: false,
});

const LERP = 0.08; // spec §6: inercia lerp 0.08
const DESKTOP = "(min-width: 768px)";
const GL_SRCS = CARDS.map((c) => asset(c.src(1280, "avif")));
const pad = (n: number) => String(n).padStart(2, "0");

// Spec §9: WebGL solo con soporte, hardwareConcurrency ≥ 4 y sin saveData. Mobile y reduced motion van con el anillo CSS.
function canWebGL() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (!matchMedia(`${DESKTOP} and ${MOTION_OK}`).matches) return false;
  if ((nav.hardwareConcurrency ?? 0) < 4 || nav.connection?.saveData)
    return false;
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export function Works() {
  const ref = useRef<HTMLElement>(null);
  // angle sigue a base (scroll) + offset (drag, botones, teclado) con inercia.
  const ring = useRef({ base: 0, offset: 0, angle: 0, dir: -1 });
  const drag = useRef({ x: 0, t: 0, v: 0, dist: 0, moved: false, degPerPx: 0 });
  const visible = useRef(false);
  const [front, setFront] = useState(0);
  const [inView, setInView] = useState(false);
  const [gl, setGl] = useState<"off" | "load" | "on">("off");
  const reduced = useReducedMotion();
  const project = CARDS[front].project;

  // Lleva el objetivo a la card más cercana y avanza `cards` (positivo = siguiente).
  const settle = useCallback((cards = 0) => {
    const r = ring.current;
    r.offset =
      Math.round((r.base + r.offset) / STEP) * STEP - r.base - cards * STEP;
  }, []);

  // Click en una card: si ya está al frente abre el proyecto; si no, la trae por el camino corto.
  const pick = useCallback((i: number) => {
    if (drag.current.moved) return;
    const r = ring.current;
    const target = r.base + r.offset;
    if (i === frontOf(target)) {
      window.open(
        PROJECTS[CARDS[i].project].url,
        "_blank",
        "noopener,noreferrer",
      );
      return;
    }
    r.offset += ((((-i * STEP - target) % 360) + 540) % 360) - 180;
  }, []);

  const onReady = useCallback(() => setGl("on"), []);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    settle(e.key === "ArrowRight" ? 1 : -1);
  };

  // Visibilidad: pausa el loop fuera de pantalla y precarga el WebGL a una pantalla de distancia (spec §9).
  useEffect(() => {
    const section = ref.current!;
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      setInView(e.isIntersecting);
    });
    io.observe(section);
    let near: IntersectionObserver | undefined;
    let off = () => {};
    if (canWebGL()) {
      near = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          setGl("load");
          near!.disconnect();
        },
        { rootMargin: "100% 0px" },
      );
      // Recién después del loader: Three.js no compite con la carga del hero.
      off = onIntro(() => near!.observe(section));
    }
    return () => {
      io.disconnect();
      near?.disconnect();
      off();
    };
  }, []);

  // Drag / swipe horizontal. El scroll vertical sigue siendo del navegador (touch-action: pan-y).
  useEffect(() => {
    const stage = ref.current!.querySelector<HTMLElement>(".js-stage")!;
    const d = drag.current;
    const r = ring.current;

    const move = (e: PointerEvent) => {
      const dx = e.clientX - d.x;
      const dt = Math.max(e.timeStamp - d.t, 1);
      d.x = e.clientX;
      d.t = e.timeStamp;
      d.v = d.v * 0.6 + (dx / dt) * 0.4;
      d.dist += Math.abs(dx);
      if (d.dist > 6) d.moved = true;
      r.offset += dx * d.degPerPx;
    };
    const end = (e: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      // Tirón: proyecta la velocidad ~180 ms (máx. 2 cards) y redondea. Sin tirón si se canceló o con reduced motion.
      if (e.type === "pointerup" && matchMedia(MOTION_OK).matches)
        r.offset += gsap.utils.clamp(
          -2 * STEP,
          2 * STEP,
          d.v * 180 * d.degPerPx,
        );
      settle();
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      Object.assign(d, {
        x: e.clientX,
        t: e.timeStamp,
        v: 0,
        dist: 0,
        moved: false,
      });
      // Arrastrar el ancho de una card la mueve un lugar.
      const card = matchMedia(DESKTOP).matches ? 0.42 : 0.72;
      d.degPerPx = STEP / (innerWidth * card);
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
    };
    stage.addEventListener("pointerdown", down);
    return () => {
      stage.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [settle]);

  // Loop del anillo + pin en desktop.
  useGSAP(
    (ctx) =>
      afterPaint(ctx, () => {
        const section = ref.current!;
        const css = section.querySelector<HTMLElement>(".js-ring")!;
        const cards = gsap.utils.toArray<HTMLElement>(".js-card", section);
        const dims = gsap.utils.toArray<HTMLElement>(".js-card-dim", section);
        const r = ring.current;
        let last = 0;

        const render = () => {
          css.style.transform = `rotateY(${r.angle}deg)`;
          dims.forEach((el, i) => {
            el.style.opacity = String(1 - brightness(facing(i, r.angle)));
          });
          const f = frontOf(r.angle);
          if (f === last) return;
          cards[last].dataset.front = "false";
          cards[f].dataset.front = "true";
          last = f;
          setFront(f);
        };

        const mm = gsap.matchMedia();
        mm.add({ motion: MOTION_OK, desktop: DESKTOP }, (ctx) => {
          const { motion, desktop } = ctx.conditions!;

          const tick = () => {
            if (!visible.current) return;
            const d = r.base + r.offset - r.angle;
            if (Math.abs(d) < 0.01) {
              if (d === 0) return;
              r.angle += d;
            } else {
              r.dir = Math.sign(d);
              // Reduced motion: sin inercia, salta directo.
              r.angle += motion
                ? d * (1 - Math.pow(1 - LERP, gsap.ticker.deltaRatio(60)))
                : d;
            }
            render();
          };
          gsap.ticker.add(tick);

          // Spec §6: sección pineada; el scroll da la vuelta completa al anillo y frena en cada card.
          if (motion && desktop) {
            ScrollTrigger.create({
              trigger: section,
              pin: true,
              start: "top top",
              end: "+=200%",
              // El header y el flotante crean sus triggers antes: este se calcula primero para que cuenten el espacio del pin.
              refreshPriority: 1,
              snap: {
                snapTo: 1 / (COUNT - 1),
                duration: { min: 0.3, max: 0.8 },
                delay: 0.08,
                ease: "power3.inOut",
              },
              onUpdate: (self) => {
                r.base = -self.progress * STEP * (COUNT - 1);
              },
            });
            // Los triggers que ya existían se recalculan después del pin (sort aplica refreshPriority).
            ScrollTrigger.sort();
            ScrollTrigger.refresh();
          }

          return () => {
            gsap.ticker.remove(tick);
            r.base = 0;
          };
        });

        // Spec §7 ProjectCarousel: tilt solo con mouse y solo en la card del frente (anillo CSS).
        mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
          const stage = section.querySelector<HTMLElement>(".js-stage")!;
          let tilted: HTMLElement | null = null;
          const to = (el: HTMLElement, x: number, y: number) =>
            gsap.to(el, {
              rotationY: x * 8,
              rotationX: -y * 8,
              duration: DUR.base,
              ease: EASE.out,
              overwrite: "auto",
            });
          const move = (e: PointerEvent) => {
            const card = (e.target as Element).closest<HTMLElement>(
              ".js-card[data-front='true']",
            );
            const tilt = card?.querySelector<HTMLElement>(".js-tilt") ?? null;
            if (tilted && tilted !== tilt) to(tilted, 0, 0);
            tilted = tilt;
            if (!card || !tilt || e.buttons) return; // arrastrando: sin tilt
            const b = card.getBoundingClientRect();
            to(
              tilt,
              (e.clientX - b.left) / b.width - 0.5,
              (e.clientY - b.top) / b.height - 0.5,
            );
          };
          const leave = () => tilted && to(tilted, 0, 0);
          stage.addEventListener("pointermove", move);
          stage.addEventListener("pointerleave", leave);
          return () => {
            stage.removeEventListener("pointermove", move);
            stage.removeEventListener("pointerleave", leave);
          };
        });
      }),
    { scope: ref },
  );

  // Spec §6: el nombre (y el contador) cambian con roll vertical, 0.5 s expo.out.
  const shown = useRef(0);
  useGSAP(
    () => {
      const groups = [".js-work-name", ".js-work-count"].map((s) =>
        gsap.utils.toArray<HTMLElement>(s, ref.current),
      );
      const prev = shown.current;
      if (prev === project) {
        groups.forEach((g) =>
          gsap.set(g, { y: 0, yPercent: (i) => (i === project ? 0 : 110) }),
        );
        return;
      }
      shown.current = project;
      const from = ring.current.dir < 0 ? 110 : -110; // hacia adelante entra desde abajo
      const duration = reduced ? 0 : 0.5;
      groups.forEach((g) => {
        gsap.to(g[prev], {
          yPercent: -from,
          duration,
          ease: EASE.out,
          overwrite: true,
        });
        gsap.fromTo(
          g[project],
          { yPercent: from },
          { yPercent: 0, duration, ease: EASE.out, overwrite: true },
        );
      });
    },
    { dependencies: [project], scope: ref },
  );

  const card = CARDS[front];

  return (
    <section
      ref={ref}
      id="trabajos"
      data-theme="black"
      aria-labelledby="trabajos-title"
      className="relative z-10 flex flex-col overflow-hidden bg-surface pt-[calc(var(--header-h)+1.5rem)] pb-8 text-ink md:h-svh md:pb-10"
    >
      <GridLines />

      <div className="relative shell flex items-center justify-between font-mono text-label uppercase">
        <h2 id="trabajos-title" className="flex items-center gap-2">
          <Square active />
          Trabajos
        </h2>
        <div aria-hidden="true" className="flex tabular-nums">
          <Roll>
            {PROJECTS.map((_, i) => (
              <span key={i} className="js-work-count" style={hiddenUnless(i)}>
                {pad(i + 1)}
              </span>
            ))}
          </Roll>
          <span>/{pad(PROJECTS.length)}</span>
        </div>
      </div>

      <div
        role="group"
        aria-roledescription="carrusel"
        aria-label="Trabajos, girá para ver más"
        onKeyDown={onKey}
        className="flex flex-1 flex-col"
      >
        <div
          className="js-stage relative h-[100vw] max-h-[36rem] cursor-grab touch-pan-y select-none [--card-h:calc(var(--card-w)*0.625)] [--card-w:min(72vw,26rem)] [--ring-r:calc((var(--card-w)+1.25rem)*var(--count)/6.2832)] [--tilt:16deg] active:cursor-grabbing md:h-auto md:max-h-none md:flex-1 md:[--card-w:min(42vw,64svh)] md:[--tilt:7deg]"
          style={{ "--count": COUNT } as CSSProperties}
        >
          <RingCSS
            onPick={pick}
            className={gl === "on" ? "invisible opacity-0" : undefined}
          />
          {gl !== "off" && (
            <div
              className={cn(
                "absolute inset-0 transition-opacity duration-700",
                gl === "on" ? "opacity-100" : "opacity-0",
              )}
            >
              <RingGL
                srcs={GL_SRCS}
                ring={ring}
                running={inView}
                onReady={onReady}
                onPick={pick}
              />
            </div>
          )}
        </div>

        {/* Progreso: 5 + 5, una por captura (spec §8). */}
        <div aria-hidden="true" className="relative shell mt-4 flex gap-4">
          {PROJECTS.map((p, pi) => (
            <span key={p.slug} className="flex gap-1.5">
              {p.shots.map((_, si) => (
                <Square
                  key={si}
                  active={front === pi * SHOTS_PER_PROJECT + si}
                />
              ))}
            </span>
          ))}
        </div>

        <div className="relative shell mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Roll>
            {PROJECTS.map((p, i) => (
              <div
                key={p.slug}
                aria-hidden={i !== project}
                className="js-work-name"
                style={hiddenUnless(i)}
              >
                {/* pt: aire para la tilde de LÚCIDO dentro de la máscara del roll. */}
                <h3 className="pt-[0.15em] font-display text-display-l text-balance uppercase">
                  {p.name}
                </h3>
                <p className="mt-2 font-mono text-label text-tato-ash uppercase">
                  {p.sector}
                </p>
              </div>
            ))}
          </Roll>

          <div className="flex gap-2">
            <ButtonLink
              href={PROJECTS[project].url}
              label="Ver en vivo"
              diagonal
              className="flex-1 md:flex-none"
            />
            <StepButton label="Anterior" onClick={() => settle(-1)} back />
            <StepButton label="Siguiente" onClick={() => settle(1)} />
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {`${PROJECTS[project].name}: ${card.alt}, captura ${card.n} de ${SHOTS_PER_PROJECT}`}
      </p>
    </section>
  );
}

// Antes de hidratar solo se ve el primero; después manda GSAP.
const hiddenUnless = (i: number) =>
  i ? ({ transform: "translateY(110%)" } as CSSProperties) : undefined;

// Apila los hijos en la misma celda: el alto es el del más alto y el roll queda enmascarado.
function Roll({ children }: { children: React.ReactNode }) {
  return (
    <div className="line-mask grid overflow-hidden *:[grid-area:1/1]">
      {children}
    </div>
  );
}

function StepButton({
  label,
  onClick,
  back,
}: {
  label: string;
  onClick: () => void;
  back?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="group/step relative grid size-11 shrink-0 place-items-center overflow-hidden border border-ink transition-[scale] duration-200 ease-out-expo active:scale-97 md:size-12"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-accent transition-[clip-path] duration-400 ease-out-expo [clip-path:inset(100%_0_0_0)] group-hover/step:[clip-path:inset(0)] group-focus-visible/step:[clip-path:inset(0)]"
      />
      <ArrowIcon
        className={cn(
          "relative size-4 group-hover/step:text-surface group-focus-visible/step:text-surface",
          back && "rotate-180",
        )}
      />
    </button>
  );
}
