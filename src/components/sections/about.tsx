import { Mascot } from "@/components/mascot/mascot";

import { GridLines } from "@/components/ui/grid-lines";
import { Marquee } from "@/components/ui/marquee";
import { Reveal } from "@/components/ui/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import {
  ABOUT_BIO,
  ABOUT_TITLE,
  MARQUEE,
  SIGNATURE,
  STACK,
} from "@/content/about";
import { asset, cn } from "@/lib/utils";

// Server component: las entradas las hace Reveal.
export function About() {
  return (
    <section
      id="sobre-mi"
      data-theme="orange"
      aria-labelledby="sobre-mi-title"
      // overflow-x-clip y no hidden: hidden rompe el sticky de la mascota.
      className="relative z-10 overflow-x-clip bg-surface pt-[calc(var(--header-h)+2rem)] text-ink"
    >
      <GridLines />
      <Marquee rows={MARQUEE} />

      <Reveal className="relative shell grid-page gap-y-12 py-16 md:py-24 lg:py-32">
        <div className="col-span-full lg:col-span-5">
          <div className="mx-auto w-[min(70vw,22rem)] md:w-[min(50vw,24rem)] lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:mx-0 lg:w-full lg:max-w-[30rem]">
            <Mascot variant="color" className="aspect-square w-full" />
          </div>
        </div>

        <div className="col-span-full lg:col-span-6 lg:col-start-7">
          <SectionLabel>Sobre mí</SectionLabel>
          <h2
            id="sobre-mi-title"
            className="js-title mt-6 font-display text-display-xl leading-[0.95] text-balance uppercase"
          >
            {ABOUT_TITLE}
          </h2>
          <p className="js-fade mt-8 max-w-[60ch] text-body-l">{ABOUT_BIO}</p>

          <StackGrid />

          <p className="js-fade mt-8 font-mono text-label uppercase">
            {SIGNATURE}
          </p>
        </div>
      </Reveal>
    </section>
  );
}

const FACE = "flex size-full flex-col items-center justify-center gap-2 p-1";
// Mobile: 11 px y menos tracking para que TYPESCRIPT entre en la última celda (~80 px).
const NAME =
  "text-center font-mono text-label text-[0.6875rem] tracking-[0.02em] uppercase md:text-label md:tracking-[0.08em]";

// Spec §5.8: 12 celdas sobre la grilla visible (6 columnas desde md, 4 en mobile). Hover: celda negra y logo naranja.
function StackGrid() {
  return (
    <ul
      className={cn(
        "js-cells mt-12 grid-cells border-r border-b border-rule",
        // En md la columna de texto ocupa 8 columnas de página; la grilla, 6.
        "md:w-[calc((100%_-_7*var(--gutter))/8*6_+_5*var(--gutter))] lg:w-full",
      )}
    >
      {STACK.map(({ name, slug }) => (
        <li
          key={name}
          className="js-cell group/cell relative aspect-square self-stretch justify-self-stretch overflow-hidden border-t border-l border-rule"
        >
          <span className={FACE}>
            <Logo slug={slug} />
            <span className={NAME}>{name}</span>
          </span>
          {/* Hover: la cara invertida entra con clip-path desde abajo, sin animar colores (igual que los botones). */}
          <span
            aria-hidden="true"
            className={cn(
              FACE,
              "absolute inset-0 bg-ink text-surface transition-[clip-path] duration-300 ease-out-expo [clip-path:inset(100%_0_0_0)] group-hover/cell:[clip-path:inset(0)]",
            )}
          >
            <Logo slug={slug} />
            <span className={NAME}>{name}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

// Logo como máscara sobre currentColor: el SVG es un archivo cacheable, fuera del HTML y del JS.
function Logo({ slug }: { slug: string }) {
  const url = `url(${asset(`/stack/${slug}.svg`)})`;
  return (
    <span
      aria-hidden="true"
      className="size-10 shrink-0 bg-current mask-contain mask-center mask-no-repeat"
      style={{ maskImage: url, WebkitMaskImage: url }}
    />
  );
}
