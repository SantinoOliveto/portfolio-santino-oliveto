import { GridLines } from "@/components/ui/grid-lines";
import { Reveal } from "@/components/ui/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import { PROPOSAL } from "@/content/sections";

const pad = (i: number) => String(i + 1).padStart(2, "0");

export function Proposal() {
  return (
    <section
      id="propuesta"
      data-theme="black"
      aria-labelledby="propuesta-title"
      // relative z-10: tapa al hero pineado en desktop.
      className="relative z-10 bg-surface text-ink"
    >
      {/* El único degradé del spec: el naranja del hero se funde en el negro (docs/decisiones.md). */}
      <div
        aria-hidden="true"
        className="h-[30svh] bg-linear-to-b from-tato-orange to-tato-black md:h-[40svh]"
      />
      <GridLines />

      <Reveal className="relative shell grid-page gap-y-10 pb-24 md:pb-32 lg:pb-40">
        <div className="col-span-full lg:col-span-6">
          <SectionLabel>Propuesta</SectionLabel>
          <h2
            id="propuesta-title"
            className="js-title mt-6 font-display text-display-xl leading-[0.95] text-balance uppercase"
          >
            {PROPOSAL.title}
          </h2>
        </div>
        {/* La copia animada va aria-hidden: un aria-label no vale en un <p> (GSAP recomienda esta copia sr-only). */}
        <p className="sr-only">{PROPOSAL.manifesto}</p>
        <p
          aria-hidden="true"
          className="js-words col-span-full max-w-[46ch] text-body-l lg:col-span-5 lg:col-start-8 lg:self-end"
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
              <h3 className="mt-8 font-display text-display-l uppercase md:mt-12">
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
