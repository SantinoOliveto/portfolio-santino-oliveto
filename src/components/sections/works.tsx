"use client";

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
  LOOP,
  SLOTS,
  STEP,
  brightness,
  clampAngle,
  facing,
  frontOf,
} from "@/components/works/ring";
import { RingCSS } from "@/components/works/ring-css";
import { PROJECTS } from "@/content/projects";
import { DUR, EASE, MOTION_OK, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { afterPaint } from "@/lib/defer";
import { scroller } from "@/lib/lenis";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";

const LERP = 0.08; // spec §6: inercia lerp 0.08
const DESKTOP = "(min-width: 768px)";
const HOVER = "(hover: hover) and (pointer: fine)";
// Mini video de cada card: cuánto queda cada captura y cuánto dura el fundido a la siguiente (s).
const HOLD = 1.6;
const FADE = 0.5;
const pad = (n: number) => String(n).padStart(2, "0");

// Las capturas de una card se funden una tras otra con un zoom lento, y su tramo de la barra avanza.
function buildPlayer(card: HTMLElement) {
  const shots = gsap.utils.toArray<HTMLElement>(".js-shot", card);
  const fills = gsap.utils.toArray<HTMLElement>(".js-fill", card);
  const last = shots.length - 1;
  const tl = gsap.timeline({ paused: true, repeat: -1 });
  shots.forEach((shot, s) => {
    const start = s * HOLD;
    const end = start + HOLD;
    tl.fromTo(
      fills[s],
      { scaleX: 0 },
      { scaleX: 1, duration: HOLD, ease: "none" },
      start,
    ).fromTo(
      shot,
      { scale: 1 },
      { scale: 1.06, duration: HOLD + FADE, ease: "none" },
      Math.max(0, start - FADE),
    );
    if (s < last) {
      // La siguiente entra por encima; la actual se esconde ya tapada.
      tl.fromTo(
        shots[s + 1],
        { opacity: 0 },
        { opacity: 1, duration: FADE, ease: "power1.inOut" },
        end - FADE,
      ).set(shot, { opacity: 0 }, end);
    } else {
      // Vuelta a la portada: queda lista debajo y la última se va.
      tl.set(shots[0], { opacity: 1, scale: 1 }, end - FADE)
        .to(
          shot,
          { opacity: 0, duration: FADE, ease: "power1.inOut" },
          end - FADE,
        )
        .set(fills, { scaleX: 0 }, end);
    }
  });
  return tl;
}

export function Works() {
  const ref = useRef<HTMLElement>(null);
  // angle sigue a base (scroll) + offset (drag, botones, teclado) con inercia.
  const ring = useRef({ base: 0, offset: 0, angle: 0, dir: -1 });
  // Recorrido sticky de desktop: con él, el proyecto se elige con el scroll.
  const track = useRef<ScrollTrigger | null>(null);
  const drag = useRef({ x: 0, t: 0, v: 0, dist: 0, moved: false, degPerPx: 0 });
  const visible = useRef(false);
  // Touch: corre el video de la card del frente mientras la sección está en pantalla (lo arma el setup).
  const autoplay = useRef(() => {});
  const [front, setFront] = useState(0);
  const reduced = useReducedMotion();

  // Lleva el objetivo a la card más cercana y avanza `cards` (positivo = siguiente), sin pasar los topes.
  const settle = useCallback((cards = 0) => {
    const r = ring.current;
    const target = clampAngle(
      Math.round((r.base + r.offset) / STEP) * STEP - cards * STEP,
    );
    r.offset = target - r.base;
    // Desktop: botones, drag y teclado llevan el scroll al proyecto; el offset se absorbe al llegar
    // (onUpdate). Antes movían solo el anillo y la rueda quedaba en otro proyecto (auditoría #11).
    const t = track.current;
    if (!t) return;
    const y = t.start + ((t.end - t.start) * -target) / (STEP * (COUNT - 1));
    if (scroller.lenis) scroller.lenis.scrollTo(y);
    else window.scrollTo({ top: y });
  }, []);

  // Click en una card: si ya está al frente abre el proyecto; si no, la trae por el camino corto.
  const pick = useCallback(
    (i: number) => {
      if (drag.current.moved) return;
      const r = ring.current;
      const target = r.base + r.offset;
      if (i === frontOf(clampAngle(target))) {
        window.open(PROJECTS[i].url, "_blank", "noopener,noreferrer");
        return;
      }
      const d = -i * STEP - target;
      r.offset += LOOP ? (((d % 360) + 540) % 360) - 180 : d;
      settle();
    },
    [settle],
  );

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    settle(e.key === "ArrowRight" ? 1 : -1);
  };

  // Visibilidad: pausa el giro y el video fuera de pantalla.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      autoplay.current();
    });
    io.observe(ref.current!);
    return () => io.disconnect();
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
      const card = matchMedia(DESKTOP).matches ? 0.5 : 0.8;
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
          autoplay.current();
        };

        const mm = gsap.matchMedia();
        mm.add({ motion: MOTION_OK, desktop: DESKTOP }, (ctx) => {
          const { motion, desktop } = ctx.conditions!;

          const tick = () => {
            if (!visible.current) return;
            const d = clampAngle(r.base + r.offset) - r.angle;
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

          // Spec §6: sección fija mientras el scroll recorre las cards (una pantalla por proyecto). Es sticky
          // en CSS y no un pin de ScrollTrigger: el paso a position: fixed sumaba CLS 1 (auditoría #10).
          // Frena en cada proyecto: es el único snap de la página (scroll libre, docs/decisiones.md).
          // ScrollTrigger solo encaja con el scroll adentro del recorrido: pasado un extremo, se sale libre.
          if (motion && desktop && COUNT > 1) {
            track.current = ScrollTrigger.create({
              trigger: section.parentElement,
              start: "top top",
              end: "bottom bottom",
              snap: {
                // Al proyecto más cercano a donde iba a frenar (con la inercia), no al siguiente en el
                // sentido del scroll: así entrar o salir unos px no salta un proyecto entero.
                snapTo: (p) =>
                  scroller.hold ? p : Math.round(p * (COUNT - 1)) / (COUNT - 1),
                directional: false,
                delay: 0.05,
                duration: { min: 0.3, max: 0.8 },
                ease: "power3.inOut",
                // ScrollTrigger decide cuando Lenis todavía arrastra su inercia: si no se corta, Lenis
                // pisa la animación del snap y la deshace (auditoría, bloque P0).
                onStart: () =>
                  scroller.lenis?.scrollTo(window.scrollY, {
                    immediate: true,
                    force: true,
                  }),
              },
              onUpdate: (self) => {
                const base = -self.progress * STEP * (COUNT - 1);
                const moved = base - r.base;
                r.base = base;
                // El scroll que va hacia donde apunta el offset lo absorbe: al llegar queda en 0.
                if (moved * r.offset > 0)
                  r.offset =
                    Math.sign(r.offset) *
                    Math.max(0, Math.abs(r.offset) - Math.abs(moved));
              },
            });
          }

          return () => {
            gsap.ticker.remove(tick);
            track.current = null;
            r.base = 0;
          };
        });

        // Video de las cards. Reduced motion: queda la portada fija.
        mm.add({ motion: MOTION_OK, fine: HOVER }, (ctx) => {
          const { motion, fine } = ctx.conditions!;
          if (!motion) return;
          const players = cards.map(buildPlayer);
          if (fine) {
            // Mouse: corre mientras el cursor está encima y se pausa al salir.
            const handlers = players.map((tl) => [
              () => tl.play(),
              () => tl.pause(),
            ]);
            cards.forEach((card, i) => {
              card.addEventListener("pointerenter", handlers[i][0]);
              card.addEventListener("pointerleave", handlers[i][1]);
            });
            return () =>
              cards.forEach((card, i) => {
                card.removeEventListener("pointerenter", handlers[i][0]);
                card.removeEventListener("pointerleave", handlers[i][1]);
              });
          }
          // Touch: solo la del frente y con la sección en pantalla; las demás vuelven a la portada.
          autoplay.current = () =>
            players.forEach((tl, i) =>
              i === last && visible.current ? tl.play() : tl.pause(0),
            );
          autoplay.current();
          return () => {
            autoplay.current = () => {};
          };
        });

        // Spec §7 ProjectCarousel: tilt solo con mouse y solo en la card del frente (anillo CSS).
        mm.add(`${MOTION_OK} and ${HOVER}`, () => {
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
      if (prev === front) {
        groups.forEach((g) =>
          gsap.set(g, { y: 0, yPercent: (i) => (i === front ? 0 : 110) }),
        );
        return;
      }
      shown.current = front;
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
          g[front],
          { yPercent: from },
          { yPercent: 0, duration, ease: EASE.out, overwrite: true },
        );
      });
    },
    { dependencies: [front], scope: ref },
  );

  return (
    // Recorrido del sticky: una pantalla por proyecto, solo en desktop con motion (spec §8: mobile sin pines).
    <div
      data-pin-track
      className="motion-safe:md:h-[calc(var(--count)*100svh)]"
      style={{ "--count": COUNT } as CSSProperties}
    >
      <section
        ref={ref}
        id="trabajos"
        data-theme="black"
        aria-labelledby="trabajos-title"
        className="relative top-0 z-10 flex flex-col overflow-hidden bg-surface pt-[calc(var(--header-h)+1.5rem)] pb-8 text-ink max-md:min-h-svh md:h-svh md:pb-10 motion-safe:md:sticky"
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
          // Radio de un anillo de SLOTS cards (ring.ts): con pocos proyectos ocupan un arco y las vecinas asoman.
          // Mobile (ronda 2): card vertical 390:844 con el nombre superpuesto (misma celda de grilla). 70% del alto
          // (antes 80%) para que la sección entre en una pantalla de 390×844 con los botones (auditoría #13).
          className="mt-6 grid flex-1 [--card-h:calc(var(--card-w)*844/390)] [--card-w:min(80vw,calc(70svh*390/844))] [--ring-r:calc((var(--card-w)+1.25rem)*var(--slots)/6.2832)] [--tilt:6deg] md:mt-0 md:flex md:flex-col md:[--card-h:calc(var(--card-w)*0.625)] md:[--card-w:min(56vw,74svh)] md:[--tilt:7deg] md:portrait:[--card-w:min(88vw,66svh)] md:[@media(max-height:800px)]:[--card-w:min(56vw,62svh)]"
          style={{ "--slots": SLOTS } as CSSProperties}
        >
          <div className="js-stage relative h-(--card-h) cursor-grab touch-pan-y select-none [grid-area:1/1] active:cursor-grabbing md:h-auto md:flex-1">
            <RingCSS onPick={pick} />
          </div>

          {/* Progreso: un punto por proyecto. */}
          <div aria-hidden="true" className="relative shell mt-4 flex gap-1.5">
            {PROJECTS.map((p, i) => (
              <Square key={p.slug} active={front === i} />
            ))}
          </div>

          <div className="contents md:relative md:shell md:mt-6 md:flex md:flex-row md:items-end md:justify-between">
            {/* Mobile: encima de la card del frente; los toques pasan al escenario (drag y click). */}
            <Roll className="pointer-events-none z-10 mx-auto mb-9 w-(--card-w) self-end px-4 [grid-area:1/1] md:pointer-events-auto md:mx-0 md:mb-0 md:w-auto md:px-0">
              {PROJECTS.map((p, i) => (
                <div
                  key={p.slug}
                  aria-hidden={i !== front}
                  className="js-work-name"
                  style={hiddenUnless(i)}
                >
                  {/* pt: aire para la tilde de LÚCIDO dentro de la máscara del roll. */}
                  <h3 className="pt-[0.15em] font-display text-display-l text-balance uppercase">
                    {p.name}
                  </h3>
                  <p className="mt-2 font-mono text-label text-tato-ash uppercase">
                    {p.sector}
                    {p.status && ` · ${p.status}`}
                  </p>
                  {/* Va en el mismo bloque que el nombre: rota con el mismo roll. */}
                  {/* Mobile entera (retoques finales); en desktop sigue cortada en 2 líneas. */}
                  <p className="mt-3 max-w-[44ch] text-body md:line-clamp-2">
                    {p.description}
                  </p>
                </div>
              ))}
            </Roll>

            <div className="relative mt-6 flex gap-2 max-md:shell md:mt-0">
              <ButtonLink
                href={PROJECTS[front].url}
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
          {`Proyecto ${front + 1} de ${COUNT}: ${PROJECTS[front].name}`}
        </p>
      </section>
    </div>
  );
}

// Antes de hidratar solo se ve el primero; después manda GSAP.
const hiddenUnless = (i: number) =>
  i ? ({ transform: "translateY(110%)" } as CSSProperties) : undefined;

// Apila los hijos en la misma celda: el alto es el del más alto y el roll queda enmascarado.
function Roll({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "line-mask grid overflow-hidden *:[grid-area:1/1]",
        className,
      )}
    >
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
