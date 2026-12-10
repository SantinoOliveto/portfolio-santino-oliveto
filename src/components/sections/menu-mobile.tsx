"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { ButtonWhatsApp } from "@/components/ui/button-whatsapp";
import { Square } from "@/components/ui/nav-link";
import { EMAIL, INSTAGRAM_URL, NAV, NEW_TAB } from "@/content/site";
import { DUR, EASE, SplitText, gsap, useGSAP } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const CLOSED = "inset(0% 0% 100% 0%)";
const OPEN = "inset(0% 0% 0% 0%)";
const CURTAIN = 0.6; // spec §7 MenuMobile

type Props = { open: boolean; onClose: () => void; active: string | null };

export function MenuMobile({ open, onClose, active }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const splits = useRef<SplitText[]>([]);
  const wasOpen = useRef(false);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      splits.current = gsap.utils
        .toArray<HTMLElement>(".js-menu-word")
        .map((el) =>
          SplitText.create(el, { type: "chars", mask: "chars", aria: "none" }),
        );
    },
    { scope: ref },
  );

  useGSAP(
    () => {
      if (open === wasOpen.current) return;
      wasOpen.current = open;
      const panel = ref.current!;
      const chars = splits.current.flatMap((s) => s.chars);
      const fades = gsap.utils.toArray<HTMLElement>(".js-menu-fade", panel);
      gsap.killTweensOf([panel, ...chars, ...fades]);

      if (reduced) {
        gsap.set(chars, { yPercent: 0 });
        gsap.set(fades, { autoAlpha: 1, y: 0 });
        gsap.set(panel, { clipPath: OPEN });
        gsap.to(panel, { autoAlpha: open ? 1 : 0, duration: DUR.fast });
        return;
      }

      const tl = gsap.timeline();
      if (open) {
        // Cortina que cae y links que suben letra por letra, escalonados de a 0.05.
        tl.set(panel, { autoAlpha: 1 }).to(panel, {
          clipPath: OPEN,
          duration: CURTAIN,
          ease: EASE.inOut,
        });
        splits.current.forEach((s, i) =>
          tl.fromTo(
            s.chars,
            { yPercent: 110 },
            { yPercent: 0, duration: DUR.slow, ease: EASE.text, stagger: 0.02 },
            0.3 + i * 0.05,
          ),
        );
        tl.fromTo(
          fades,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.6, ease: EASE.out, stagger: 0.05 },
          0.45,
        );
      } else {
        tl.to(chars, {
          yPercent: -110,
          duration: DUR.base,
          ease: EASE.inOut,
          stagger: 0.01,
        })
          .to(fades, { autoAlpha: 0, duration: DUR.fast }, 0)
          .to(
            panel,
            { clipPath: CLOSED, duration: CURTAIN, ease: EASE.inOut },
            0.15,
          )
          .set(panel, { autoAlpha: 0 });
      }
    },
    { dependencies: [open, reduced], scope: ref },
  );

  // Abierto: scroll bloqueado, foco atrapado en el header (resto inert), Esc cierra.
  useEffect(() => {
    if (!open) return;
    const header = ref.current?.closest("header");
    const outside = [...document.body.children].filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el !== header && el.tagName !== "SCRIPT",
    );
    const root = document.documentElement;
    const desktop = window.matchMedia("(min-width: 768px)");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const onDesktop = () => desktop.matches && onClose();

    outside.forEach((el) => (el.inert = true));
    root.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      outside.forEach((el) => (el.inert = false));
      root.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open, onClose]);

  // Se cierra primero y se scrollea después: con el overflow bloqueado el scroll suave se corta.
  const go = (e: MouseEvent, id: string) => {
    e.preventDefault();
    onClose();
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  };

  return (
    <div
      ref={ref}
      id="menu-mobile"
      data-theme="orange"
      className="invisible fixed inset-0 z-0 overflow-y-auto overscroll-contain bg-surface pt-(--header-h) text-ink md:hidden"
      style={{ clipPath: CLOSED }}
    >
      <div className="shell flex min-h-full flex-col justify-between gap-12 pb-[calc(var(--margin)+env(safe-area-inset-bottom))]">
        <nav aria-label="Menú" className="mt-8">
          <ul className="border-t border-rule">
            {NAV.map((item, i) => (
              <li key={item.id} className="border-b border-rule">
                <a
                  href={`#${item.id}`}
                  onClick={(e) => go(e, item.id)}
                  aria-current={active === item.id ? "true" : undefined}
                  className="flex items-end justify-between gap-4 py-4"
                >
                  <span
                    aria-hidden="true"
                    className="js-menu-word font-display text-display-l leading-[1.1] uppercase"
                  >
                    {item.label}
                  </span>
                  <span className="sr-only">{item.label}</span>
                  <span
                    aria-hidden="true"
                    className="js-menu-fade flex items-center gap-2 pb-2 font-mono text-label tabular-nums"
                  >
                    <Square active={active === item.id} />
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-6">
          <p className="js-menu-fade font-mono text-label text-balance uppercase">
            ¿Tu negocio todavía no tiene página? Arreglemos eso.
          </p>
          <div className="js-menu-fade">
            <ButtonWhatsApp
              label="Escribime por WhatsApp"
              className="h-14 w-full md:h-14"
            />
          </div>
          <ul className="js-menu-fade flex justify-between gap-4 font-mono text-label uppercase">
            <li>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center"
              >
                <span className="link-underline">Instagram</span>
                <span className="sr-only"> {NEW_TAB}</span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${EMAIL}`}
                className="inline-flex min-h-11 items-center"
              >
                <span className="link-underline">{EMAIL}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
