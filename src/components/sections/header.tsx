"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Mascot } from "@/components/mascot/mascot";
import { MenuMobile } from "@/components/sections/menu-mobile";
import { ButtonWhatsApp } from "@/components/ui/button-whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";
import { NavLink } from "@/components/ui/nav-link";
import { NAV, NEW_TAB, WHATSAPP_URL } from "@/content/site";
import { DUR, EASE, MOTION_OK, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { watchSections } from "@/lib/sections";
import { cn } from "@/lib/utils";

const LINE =
  "absolute left-0 h-0.5 w-full bg-current transition-transform duration-400 ease-out-expo";

export function Header() {
  const ref = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const view = useRef({ theme: "orange", solid: false, menu: false });
  const [active, setActive] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Tema y fondo se escriben directo en el DOM: cambian en cada sección y no valen un re-render.
  const paint = useCallback(() => {
    const header = ref.current;
    if (!header) return;
    const { theme, solid, menu } = view.current;
    header.dataset.theme = menu ? "orange" : theme;
    header.dataset.solid = String(solid && !menu);
  }, []);

  useGSAP(
    () => {
      const header = ref.current!;
      const bar = barRef.current!;

      watchSections(
        () => bar.offsetHeight / 2,
        (section) => {
          view.current.theme = section.dataset.theme ?? "black";
          view.current.solid = section.id !== "inicio"; // transparente sobre el hero
          paint();
        },
      );

      // Link activo: la sección que cruza el centro de la pantalla, si está en el nav.
      watchSections(
        () => innerHeight / 2,
        (section) =>
          setActive(NAV.some((n) => n.id === section.id) ? section.id : null),
      );

      // Se esconde bajando y vuelve subiendo, solo pasado el hero. Con reduced motion queda fijo.
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const hero = document.getElementById("inicio");
        let hidden = false;
        const hide = (value: boolean) => {
          if (value === hidden) return;
          hidden = value;
          gsap.to(bar, {
            // En mobile la barra flota separada del borde: sube su alto más ese margen.
            y: value ? -(bar.offsetTop + bar.offsetHeight) : 0,
            duration: DUR.base,
            ease: EASE.out,
            overwrite: true,
          });
        };
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) =>
            hide(
              self.direction === 1 &&
                self.scroll() > (hero?.offsetHeight ?? 0) &&
                !view.current.menu,
            ),
        });
        // Si el foco de teclado entra al header escondido, vuelve a aparecer.
        const show = () => hide(false);
        header.addEventListener("focusin", show);
        return () => header.removeEventListener("focusin", show);
      });
    },
    { scope: ref },
  );

  useEffect(() => {
    view.current.menu = menuOpen;
    paint();
  }, [menuOpen, paint]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    toggleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <header
      ref={ref}
      data-theme="orange"
      data-solid="false"
      className="group/header fixed inset-x-0 top-0 z-50 text-ink"
    >
      <a
        href="#main"
        onClick={() =>
          document.getElementById("main")?.focus({ preventScroll: true })
        }
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-(--margin) focus:z-20 focus:bg-accent focus:px-4 focus:py-3 focus:text-button focus:text-surface focus:uppercase"
      >
        Saltar al contenido
      </a>

      {/* Mobile: barra flotante, separada 8 px de los bordes (8 + 56 = --header-h). Con fondo, lleva borde completo. */}
      <div
        ref={barRef}
        className="relative z-10 h-(--header-h) border-b border-transparent group-data-[solid=true]/header:border-rule group-data-[solid=true]/header:bg-surface max-md:mx-2 max-md:mt-2 max-md:h-14 max-md:border"
      >
        <div className="shell flex h-full items-center gap-2 max-md:px-2 md:grid-page">
          {/* #main y no #inicio: el hero pineado engaña a Lenis y deja el scroll en 100vh. */}
          <a
            href="#main"
            aria-label="Tato, inicio"
            // min-h/min-w: 44 px de área táctil con la mascota de 40 (auditoría #27).
            className="mr-auto flex min-h-11 min-w-11 items-center justify-center gap-3 justify-self-start md:col-span-2 lg:col-span-3"
          >
            <Mascot variant="auto" className="size-10" />
            <span
              aria-hidden="true"
              className="hidden pt-1 font-display text-[2.5rem] leading-[0.9] tracking-[-0.01em] uppercase md:block"
            >
              Tato
            </span>
          </a>

          <nav
            aria-label="Principal"
            className="hidden md:col-span-4 md:flex md:justify-center md:gap-8 lg:col-span-6"
          >
            {NAV.map((item) => (
              <NavLink
                key={item.id}
                href={`#${item.id}`}
                label={item.label}
                active={active === item.id}
              />
            ))}
          </nav>

          {/* El botón trae su inline-flex: el hidden va en un envoltorio (sin tailwind-merge). */}
          <div className="hidden justify-self-end md:col-span-2 md:block lg:col-span-3">
            <ButtonWhatsApp label="Escribime" />
          </div>
          {/* Mobile: solo el ícono, para que mascota, WhatsApp y menú entren en una línea desde 320 px. */}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="grid size-11 shrink-0 place-items-center bg-accent text-surface transition-[scale] duration-200 ease-out-expo active:scale-97 md:hidden"
          >
            <WhatsAppIcon className="size-5" />
            <span className="sr-only">Escribime por WhatsApp {NEW_TAB}</span>
          </a>

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
            className="flex h-11 items-center gap-3 pl-2 font-mono text-label uppercase md:hidden"
          >
            {menuOpen ? "Cerrar" : "Menú"}
            <span aria-hidden="true" className="relative block h-3 w-6">
              <span
                className={cn(
                  LINE,
                  "top-0",
                  menuOpen && "translate-y-[5px] rotate-45",
                )}
              />
              <span
                className={cn(
                  LINE,
                  "bottom-0",
                  menuOpen && "-translate-y-[5px] -rotate-45",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      <MenuMobile open={menuOpen} onClose={closeMenu} active={active} />
    </header>
  );
}
