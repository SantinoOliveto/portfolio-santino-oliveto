import { GridLines } from "@/components/ui/grid-lines";
import { Reveal } from "@/components/ui/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import { PROPOSAL } from "@/content/sections";

const pad = (i: number) => String(i + 1).padStart(2, "0");

// Íconos de los pilares, en el orden de PROPOSAL.pillars: gema (deluxe), etiqueta (precio), moneda (pago único).
// Mismo trazo que las flechas (1.5, puntas rectas). pathLength=1 deja dibujarlos con .js-draw (Reveal).
const ICONS = [
  <>
    <path pathLength="1" d="M9 5h14l6 7-13 15L3 12Z" />
    <path pathLength="1" d="M3 12h26M12 5l-3 7 7 15 7-15-3-7" />
  </>,
  <>
    <path pathLength="1" d="M4 4h11l13 13-11 11L4 15Z" />
    <circle pathLength="1" cx="10" cy="10" r="2" />
  </>,
  <>
    <circle pathLength="1" cx="16" cy="16" r="12" />
    <path pathLength="1" d="m13 11.5 3-2.5v14M13 23h6" />
  </>,
];

export function Proposal() {
  return (
    <section
      id="propuesta"
      data-theme="black"
      aria-labelledby="propuesta-title"
      // relative z-10: tapa al hero pineado en desktop. El único degradé del spec va en el fondo de la
      // sección (docs/decisiones.md): en desktop arranca transparente sobre el hero pineado, así el titular
      // se apaga en vez de quedar cortado. Sin pin (mobile, reduced motion) arranca del naranja del hero.
      className="relative z-10 hero-fade text-ink"
    >
      <GridLines />

      <Reveal className="relative shell grid-page gap-y-10 pb-24 md:pb-32">
        {/* data-snap-at: el nav llega acá, debajo del degradé (sectionStart en sections.ts). */}
        <div data-snap-at className="col-span-full">
          <SectionLabel>Propuesta</SectionLabel>
        </div>
        {/* Título y párrafo comparten fila: el párrafo arranca a la altura de la primera línea (ronda 2). */}
        <h2
          id="propuesta-title"
          className="js-title col-span-full -mt-4 font-display text-display-xl leading-[0.95] text-balance uppercase lg:col-span-6"
        >
          {PROPOSAL.title}
        </h2>
        {/* La copia animada va aria-hidden: un aria-label no vale en un <p> (GSAP recomienda esta copia sr-only). */}
        <p className="sr-only">{PROPOSAL.manifesto}</p>
        <p
          aria-hidden="true"
          className="js-words col-span-full max-w-[46ch] text-body-l lg:col-span-5 lg:col-start-8 lg:-mt-4 lg:self-start lg:pt-[0.35em]"
        >
          {PROPOSAL.manifesto}
        </p>

        <ul className="col-span-full mt-6 grid-page gap-y-10 md:mt-16">
          {PROPOSAL.pillars.map((p, i) => (
            <li
              key={p.name}
              className="js-fade col-span-4 border-t border-rule pt-4"
            >
              <span className="font-mono text-label text-accent">{pad(i)}</span>
              <svg
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="square"
                aria-hidden="true"
                focusable="false"
                className="js-draw mt-8 size-12 text-accent md:mt-12 md:size-14 [&>*]:[stroke-dasharray:1]"
              >
                {ICONS[i]}
              </svg>
              {/* Los tres en una línea y del mismo tamaño: PRECIO ACCESIBLE manda (~7.2em de ancho). */}
              <h3 className="mt-6 font-display text-[clamp(2.5rem,3.6vw,4.5rem)] leading-[0.9] tracking-[-0.01em] whitespace-nowrap uppercase">
                {p.name}
              </h3>
              <p className="mt-4 max-w-[32ch] text-body">{p.text}</p>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
