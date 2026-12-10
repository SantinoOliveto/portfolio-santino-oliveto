import { ButtonWhatsApp } from "@/components/ui/button-whatsapp";
import { GridLines } from "@/components/ui/grid-lines";
import { ArrowIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { SectionLabel } from "@/components/ui/section-label";
import { INCLUDES } from "@/content/sections";
import { cn } from "@/lib/utils";

type Row = (typeof INCLUDES.rows)[number];

export function Includes() {
  return (
    <section
      id="que-incluye"
      data-theme="orange"
      aria-labelledby="que-incluye-title"
      className="relative bg-surface py-24 text-ink md:py-32 lg:py-40"
    >
      <GridLines />
      <Reveal className="relative">
        <div className="shell">
          <SectionLabel>Qué incluye</SectionLabel>
          <h2
            id="que-incluye-title"
            className="js-title mt-6 font-display text-display-xl leading-[0.95] text-balance uppercase"
          >
            {INCLUDES.title}
          </h2>
        </div>

        {/* Filas a todo el ancho; el contenido sigue alineado a la grilla. */}
        <ul className="mt-12 border-t border-rule md:mt-20">
          {INCLUDES.rows.map((row, i) => (
            <li
              key={row.name}
              className="js-fade group/row relative overflow-hidden border-b border-rule"
            >
              <ServiceRow row={row} i={i} />
              {/* Hover: el grafito entra desde la izquierda con la flecha (spec §7 ServiceRow). */}
              <ServiceRow
                row={row}
                i={i}
                hover
                className="absolute inset-0 bg-tato-graphite text-tato-cream transition-[clip-path] duration-500 ease-out-expo [clip-path:inset(0_100%_0_0)] group-hover/row:[clip-path:inset(0)]"
              />
            </li>
          ))}
        </ul>

        <div className="js-fade shell mt-12 flex flex-col gap-6 md:mt-16 md:flex-row md:items-center md:justify-between">
          <p className="text-heading">{INCLUDES.closing}</p>
          <ButtonWhatsApp label="Escribime" className="self-start" />
        </div>
      </Reveal>
    </section>
  );
}

function ServiceRow({
  row,
  i,
  hover,
  className,
}: {
  row: Row;
  i: number;
  hover?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden={hover}
      className={cn("shell grid-page items-baseline py-5 md:py-7", className)}
    >
      <span className="col-span-4 font-mono text-label md:col-span-1">
        {String(i + 1).padStart(2, "0")}
      </span>
      {/* La fila base lleva el h3; la de hover es decorado. */}
      {hover ? (
        <span className={NAME}>{row.name}</span>
      ) : (
        <h3 className={NAME}>{row.name}</h3>
      )}
      <p className="col-span-4 mt-2 max-w-[40ch] text-body md:col-span-3 md:mt-0 lg:col-span-4">
        {row.text}
      </p>
      <ArrowIcon
        className={cn(
          "hidden size-8 self-center justify-self-end lg:block",
          !hover && "invisible",
        )}
      />
    </div>
  );
}

const NAME =
  "col-span-4 mt-2 font-display text-display-l uppercase md:col-span-4 md:mt-0 lg:col-span-6";
