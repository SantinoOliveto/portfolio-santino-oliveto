"use client";

import { useRef } from "react";
import { EASE, gsap, useGSAP } from "@/lib/gsap";

const SIZE = 88;
// Spec §6/§7: punto 12 px, link 24 px, card 88 px con "VER", CTA "DALE". Se escala un círculo
// de 88 px para animar solo transform. data-cursor="ver" | "dale" marca las zonas con texto.
const SCALE = { dot: 12 / SIZE, link: 24 / SIZE, label: 1 };
const LERP = 0.15;
const LINKS = "a, button, [role='button'], label, summary";

// Se monta solo con mouse y sin reduced motion (ver CursorMount).
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = ref.current!;
    const text = el.querySelector("span")!;
    const html = document.documentElement;
    const pos = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const setX = gsap.quickSetter(el, "x", "px");
    const setY = gsap.quickSetter(el, "y", "px");
    let shown = false;
    let mode = "";

    gsap.set(el, { xPercent: -50, yPercent: -50, scale: SCALE.dot });

    const show = (on: boolean) => {
      if (on === shown) return;
      shown = on;
      html.classList.toggle("has-cursor", on);
      gsap.to(el, { autoAlpha: on ? 1 : 0, duration: 0.2, overwrite: "auto" });
    };

    const setMode = (next: string, zone?: HTMLElement | null) => {
      if (next === mode) return;
      mode = next;
      const label = next === "ver" || next === "dale";
      if (label) {
        text.textContent = next;
        // Con texto va sólido con los colores de la sección: en difference sobre naranja sale celeste e ilegible.
        el.dataset.theme =
          zone?.closest<HTMLElement>("[data-theme]")?.dataset.theme ?? "black";
        el.dataset.label = "";
      } else delete el.dataset.label;
      gsap.to(el, {
        scale: label ? SCALE.label : next ? SCALE.link : SCALE.dot,
        duration: 0.4,
        ease: EASE.out,
        overwrite: "auto",
      });
      gsap.to(text, { autoAlpha: label ? 1 : 0, duration: 0.2 });
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return show(false);
      target.x = e.clientX;
      target.y = e.clientY;
      // Al reaparecer arranca donde está el mouse, sin viajar desde la última posición.
      if (!shown) Object.assign(pos, target);
      show(true);
      const t = e.target instanceof Element ? e.target : null;
      const zone = t?.closest<HTMLElement>("[data-cursor]");
      setMode(zone?.dataset.cursor ?? (t?.closest(LINKS) ? "link" : ""), zone);
    };
    const hide = () => show(false);
    const leave = (e: MouseEvent) => !e.relatedTarget && hide();

    const tick = () => {
      const k = 1 - Math.pow(1 - LERP, gsap.ticker.deltaRatio());
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      setX(pos.x);
      setY(pos.y);
    };

    gsap.ticker.add(tick);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("keydown", hide); // con teclado se oculta (spec §7)
    document.addEventListener("mouseout", leave);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("keydown", hide);
      document.removeEventListener("mouseout", leave);
      html.classList.remove("has-cursor");
    };
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none invisible fixed top-0 left-0 z-100 flex size-22 items-center justify-center rounded-full bg-tato-cream font-mono text-label text-tato-black uppercase opacity-0 mix-blend-difference data-label:bg-ink data-label:text-surface data-label:mix-blend-normal"
    >
      <span className="invisible opacity-0" />
    </div>
  );
}
