"use client";

import { useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { goTo, scroller } from "@/lib/lenis";
import { mainSections, sectionTop, watchSections } from "@/lib/sections";

// Misma query que el @custom-variant scrollbar-custom de globals.css (ahí se esconde la nativa).
const QUERY =
  "(scripting: enabled) and (min-width: 768px) and (hover: hover) and (pointer: fine)";
const pad = (n: number) => String(n).padStart(2, "0");

// Scrollbar propia (ronda 2): una línea fina con una marca por sección y el número de la sección
// actual al lado del thumb. Toma el color del tema de la sección que tiene debajo.
// aria-hidden: es un atajo de mouse; rueda y teclado scrollean igual.
export function Scrollbar() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(QUERY, () => {
      const rail = ref.current!;
      const track = rail.querySelector<HTMLElement>(".js-track")!;
      const thumb = rail.querySelector<HTMLElement>(".js-thumb")!;
      const label = rail.querySelector<HTMLElement>(".js-label")!;
      const sections = mainSections();
      const marks = sections.map(() => {
        const mark = document.createElement("span");
        mark.className =
          "absolute top-0 right-0 h-px w-1.5 bg-current/50 transition-[width,background-color] duration-400 ease-out-expo data-on:w-3 data-on:bg-current";
        return mark;
      });
      rail.querySelector(".js-marks")!.replaceChildren(...marks);

      let max = 1;
      let travel = 0;
      let size = 0;
      const update = () => {
        const top = (window.scrollY / max) * travel;
        thumb.style.transform = `translateY(${top}px)`;
        // Color: el tema de lo que queda debajo del thumb (con dos secciones en pantalla, manda la suya).
        // Con un barrido a medio camino, el clip-path deja pasar el hit al envoltorio del color anterior.
        const y = track.getBoundingClientRect().top + top + size / 2;
        const under = document
          .elementsFromPoint(innerWidth - 32, y)
          .find((el) => !rail.contains(el))
          ?.closest<HTMLElement>("[data-theme]");
        if (under) rail.dataset.theme = under.dataset.theme;
      };
      const layout = () => {
        max = Math.max(ScrollTrigger.maxScroll(window), 1);
        const h = track.clientHeight;
        size = Math.max(40, (h * innerHeight) / (max + innerHeight));
        travel = h - size;
        thumb.style.height = `${size}px`;
        sections.forEach((s, i) => {
          marks[i].style.transform =
            `translateY(${(Math.min(sectionTop(s), max) / max) * travel}px)`;
        });
        update();
      };

      // Mientras se scrollea se ve el número de sección; se apaga al rato de frenar.
      let idle = 0;
      const onScroll = () => {
        update();
        rail.dataset.active = "";
        clearTimeout(idle);
        idle = window.setTimeout(() => delete rail.dataset.active, 900);
      };

      watchSections(
        () => innerHeight / 2,
        (section) => {
          const i = sections.indexOf(section);
          if (i < 0) return; // footer: queda la última
          marks.forEach((m, j) => m.toggleAttribute("data-on", i === j));
          label.textContent = pad(i + 1);
        },
      );

      // Arrastrar el thumb mueve al instante; un click en la línea va hasta ahí con el scroll suave.
      let grab = -1;
      const to = (clientY: number) =>
        gsap.utils.clamp(
          0,
          max,
          ((clientY - track.getBoundingClientRect().top - grab) /
            Math.max(travel, 1)) *
            max,
        );
      const go = (y: number, immediate: boolean) =>
        scroller.lenis
          ? scroller.lenis.scrollTo(y, { immediate })
          : window.scrollTo({
              top: y,
              behavior: immediate ? "instant" : "smooth",
            });
      const down = (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const t = thumb.getBoundingClientRect();
        if (e.clientY >= t.top && e.clientY <= t.bottom) {
          grab = e.clientY - t.top;
          scroller.hold = true;
          rail.setPointerCapture(e.pointerId);
        } else {
          // Click sobre una marca: a esa sección, con el mismo destino que el nav. Si no, hasta ahí.
          const near = marks.findIndex(
            (m) => Math.abs(m.getBoundingClientRect().top - e.clientY) < 8,
          );
          if (near >= 0) return goTo(sections[near]);
          grab = t.height / 2;
          go(to(e.clientY), false);
          grab = -1;
        }
      };
      const move = (e: PointerEvent) => grab >= 0 && go(to(e.clientY), true);
      const up = () => {
        grab = -1;
        scroller.hold = false;
      };

      layout();
      ScrollTrigger.addEventListener("refresh", layout);
      window.addEventListener("scroll", onScroll, { passive: true });
      rail.addEventListener("pointerdown", down);
      rail.addEventListener("pointermove", move);
      rail.addEventListener("pointerup", up);
      rail.addEventListener("pointercancel", up);
      return () => {
        clearTimeout(idle);
        scroller.hold = false;
        ScrollTrigger.removeEventListener("refresh", layout);
        window.removeEventListener("scroll", onScroll);
        rail.removeEventListener("pointerdown", down);
        rail.removeEventListener("pointermove", move);
        rail.removeEventListener("pointerup", up);
        rail.removeEventListener("pointercancel", up);
      };
    });
    return () => mm.revert();
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-theme="orange"
      // Va en el borde derecho, dentro del margen de la página: no tapa contenido.
      className="group/bar fixed inset-y-0 right-0 z-[45] hidden w-5 cursor-pointer touch-none text-ink transition-colors duration-500 select-none scrollbar-custom:block"
    >
      <div className="js-track absolute inset-y-3 right-2 w-px bg-current/20">
        <div className="js-marks absolute inset-0" />
        <div className="js-thumb absolute top-0 right-0 w-0.5 bg-current transition-[width] duration-400 ease-out-expo group-hover/bar:w-1">
          <span className="js-label absolute top-0 right-3 font-mono text-label tabular-nums opacity-0 transition-opacity duration-400 group-hover/bar:opacity-100 group-data-active/bar:opacity-100">
            01
          </span>
        </div>
      </div>
    </div>
  );
}
