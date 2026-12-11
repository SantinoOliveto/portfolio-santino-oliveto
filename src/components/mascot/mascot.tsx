"use client";

import { useId, useImperativeHandle, useRef, type Ref } from "react";
import { MASCOT_EYES } from "@/components/mascot/mascot-eyes";
import { MOTION_OK, gsap, useGSAP } from "@/lib/gsap";
import { afterPaint } from "@/lib/defer";
import { cn } from "@/lib/utils";

export type MascotHandle = { blink: () => void };

type Props = {
  // "auto": color sobre naranja y mono sobre negro, según el data-theme del ancestro.
  variant: "color" | "mono" | "auto";
  // "pointer": pupilas al mouse (solo mouse; en touch respira y parpadea).
  // "touch": sigue el dedo y la inclinación del celu (hero mobile, docs/decisiones.md).
  follow?: "pointer" | "touch" | "none";
  className?: string;
  ref?: Ref<MascotHandle>;
};

// Spec §6/§7: pupilas ±14 unidades con lerp 0.2, cabeza ±4°, parpadeo 0.12 s,
// respira 1→1.02 en 3 s. Parpadeo cada 3–6 s con mouse y cada 6–10 s en touch.
const PUPIL = 14;
const TILT = 4;
const LERP = 0.2;
const PIVOT = "627 1150"; // base de la cabeza, en unidades del viewBox
// Cuadrado que encierra las dos variantes (bbox de la mono: 158,113 927×988). Misma escala en color y mono.
const VIEWBOX = "121 107 1000 1000";

export function Mascot({ variant, follow = "pointer", className, ref }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/[^\w-]/g, "");
  const actions = useRef<MascotHandle>({ blink: () => {} });

  useImperativeHandle(
    ref,
    () => ({
      blink: () => actions.current.blink(),
    }),
    [],
  );

  useGSAP(
    (ctx) =>
      afterPaint(ctx, () => {
        const svg = svgRef.current!;
        const q = gsap.utils.selector(svg);
        const mm = gsap.matchMedia();

        mm.add(MOTION_OK, () => {
          const fine = window.matchMedia(
            "(hover: hover) and (pointer: fine)",
          ).matches;

          // Respira el <svg> entero (capa propia, lo compone la GPU): escalar un <g> adentro repinta
          // todo el dibujo en cada frame y en mobile traba el scroll. El origen es PIVOT en % del viewBox.
          gsap.to(svg, {
            scale: 1.02,
            transformOrigin: "50.6% 104.3%",
            duration: 1.5,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });

          // Párpado: el rect crece hasta data-full y la línea del borde baja con él; yoyo lo reabre.
          const close = (half: number) => {
            const vars = {
              duration: half,
              ease: "power2.inOut",
              yoyo: true,
              repeat: 1,
            };
            const data = (el: Element, key: string) =>
              Number((el as SVGElement).dataset[key]);
            return gsap
              .timeline()
              .to(
                q(".js-lid"),
                {
                  ...vars,
                  attr: {
                    height: (_: number, el: Element) => data(el, "full"),
                  },
                },
                0,
              )
              .to(
                q(".js-line"),
                {
                  ...vars,
                  opacity: 1,
                  attr: {
                    y: (_: number, el: Element) =>
                      data(el, "y") + data(el, "full"),
                  },
                },
                0,
              );
          };
          // Sin guiño (ronda 1): solo el parpadeo normal.
          actions.current = { blink: () => close(0.06) };

          let next: gsap.core.Tween | undefined;
          const schedule = () => {
            next = gsap.delayedCall(
              fine ? gsap.utils.random(3, 6) : gsap.utils.random(6, 10),
              () => {
                actions.current.blink();
                schedule();
              },
            );
          };
          schedule();

          // Seguimiento: el destino va de -1 a 1 y el ticker lo persigue con lerp.
          const track = follow === "touch" || (follow === "pointer" && fine);
          const target = { x: 0, y: 0 };
          const cur = { x: 0, y: 0 };
          const pupils = q(".js-pupil");
          const tilt = q(".js-tilt");
          gsap.set(tilt, { svgOrigin: PIVOT });
          const setX = gsap.quickSetter(pupils, "x", "px");
          const setY = gsap.quickSetter(pupils, "y", "px");
          const setRot = gsap.quickSetter(tilt, "rotation", "deg");

          const lookAt = (px: number, py: number) => {
            const box = svg.getBoundingClientRect();
            const clamp = gsap.utils.clamp(-1, 1);
            target.x = clamp(
              (px - (box.left + box.width / 2)) / (innerWidth / 2),
            );
            target.y = clamp(
              (py - (box.top + box.height / 2)) / (innerHeight / 2),
            );
          };
          const onPointer = (e: PointerEvent) => lookAt(e.clientX, e.clientY);
          const onTouch = (e: TouchEvent) =>
            lookAt(e.touches[0].clientX, e.touches[0].clientY);
          const onRelease = () => Object.assign(target, { x: 0, y: 0 });
          // gamma: izquierda/derecha; beta: adelante/atrás, con el celu agarrado a ~40°.
          const onTilt = (e: DeviceOrientationEvent) => {
            if (e.gamma == null || e.beta == null) return;
            const clamp = gsap.utils.clamp(-1, 1);
            target.x = clamp(e.gamma / 30);
            target.y = clamp((e.beta - 40) / 30);
          };
          // iOS pide permiso para la orientación: ahí solo sigue el dedo (no metemos un prompt).
          const canTilt =
            "DeviceOrientationEvent" in window &&
            typeof (
              DeviceOrientationEvent as unknown as {
                requestPermission?: unknown;
              }
            ).requestPermission !== "function";

          let visible = true;
          const io = new IntersectionObserver(
            ([entry]) => (visible = entry.isIntersecting),
          );
          const update = () => {
            // Quieto (o fuera de pantalla) no se escribe nada: cada cambio repinta el SVG.
            if (
              !visible ||
              (Math.abs(target.x - cur.x) < 1e-3 &&
                Math.abs(target.y - cur.y) < 1e-3)
            )
              return;
            cur.x += (target.x - cur.x) * LERP;
            cur.y += (target.y - cur.y) * LERP;
            setX(cur.x * PUPIL);
            setY(cur.y * PUPIL);
            setRot(cur.x * TILT);
          };

          if (track) {
            io.observe(svg);
            gsap.ticker.add(update);
            if (follow === "pointer")
              window.addEventListener("pointermove", onPointer);
            if (follow === "touch") {
              window.addEventListener("touchstart", onTouch, { passive: true });
              window.addEventListener("touchmove", onTouch, { passive: true });
              window.addEventListener("touchend", onRelease);
              if (canTilt) window.addEventListener("deviceorientation", onTilt);
            }
          }

          return () => {
            next?.kill();
            io.disconnect();
            gsap.ticker.remove(update);
            window.removeEventListener("pointermove", onPointer);
            window.removeEventListener("touchstart", onTouch);
            window.removeEventListener("touchmove", onTouch);
            window.removeEventListener("touchend", onRelease);
            window.removeEventListener("deviceorientation", onTilt);
            actions.current = { blink: () => {} };
          };
        });
      }),
    { scope: svgRef, dependencies: [follow] },
  );

  const variants =
    variant === "auto" ? (["color", "mono"] as const) : [variant];

  return (
    <svg
      ref={svgRef}
      viewBox={VIEWBOX}
      aria-hidden="true"
      focusable="false"
      className={cn("overflow-visible will-change-transform", className)}
    >
      <g className="js-tilt">
        {variants.map((v) => (
          <g
            key={v}
            className={cn(
              variant === "auto" &&
                (v === "color"
                  ? "in-data-[theme=black]:hidden"
                  : "hidden in-data-[theme=black]:inline"),
            )}
          >
            <use href={`#tato-base-${v}`} />
            {MASCOT_EYES[v].map((eye, i) => {
              const clipId = `${uid}-${v}-${i}`;
              return (
                <g key={i}>
                  <clipPath id={clipId}>
                    <path d={eye.clip} />
                  </clipPath>
                  <g clipPath={`url(#${clipId})`}>
                    <path
                      className="js-pupil"
                      d={eye.pupil.d}
                      fill={eye.pupil.fill}
                    />
                    <rect
                      className="js-lid"
                      data-full={eye.lid.full}
                      x={eye.lid.x}
                      y={eye.lid.y}
                      width={eye.lid.width}
                      height={0}
                      fill={eye.lid.fill}
                    />
                    <rect
                      className="js-line"
                      data-full={eye.lid.full}
                      data-y={eye.line.y}
                      x={eye.line.x}
                      y={eye.line.y}
                      width={eye.line.width}
                      height={eye.line.height}
                      fill={eye.line.fill}
                      opacity={0}
                    />
                  </g>
                </g>
              );
            })}
          </g>
        ))}
      </g>
    </svg>
  );
}
