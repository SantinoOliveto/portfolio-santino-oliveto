import { Mascot } from "@/components/mascot/mascot";
import { CurtainGate } from "@/components/ui/curtain-gate";
import { GridLines } from "@/components/ui/grid-lines";
import { ArrowIcon, MailIcon } from "@/components/ui/icons";
import { SIGNATURE } from "@/content/about";
import { EMAIL } from "@/content/site";
import { MailLink } from "@/components/ui/mail-link";

// before: área táctil de 44 px de alto sin mover el texto ni el subrayado (spec, auditoría #27).
const LINK =
  "link-underline font-mono text-label uppercase before:absolute before:-inset-x-1 before:-inset-y-3.5";

// Spec §5.10: cortina con position sticky. Queda abajo de todo, detrás del <main> (z-10),
// y aparece cuando el CTA termina de subir. Ocupa la pantalla entera (auditoría, pregunta 9): si no,
// al final quedaba una franja del CTA arriba. En mobile el bloque baja hasta el wordmark y el aire
// queda arriba, en negro (retoques finales).
export function Footer() {
  return (
    <footer
      data-theme="black"
      // js-curtain: opacidad 0 hasta que el main lo destapa (ver CurtainGate).
      className="js-curtain sticky bottom-0 flex min-h-svh flex-col overflow-hidden bg-surface text-ink opacity-0"
    >
      <CurtainGate />
      <GridLines />
      <div className="relative shell grid-page gap-y-10 pt-20 max-md:mt-auto md:pt-28">
        <Mascot
          variant="mono"
          className="col-span-2 aspect-square w-20 md:col-span-2 md:w-28"
        />
        <ul className="col-span-full flex flex-col items-start gap-3 md:col-span-3 lg:col-span-4 lg:col-start-7">
          <li>
            <MailLink className={LINK}>
              <MailIcon className="mr-2 inline size-3.5 -translate-y-px" />
              {EMAIL}
            </MailLink>
          </li>
        </ul>
        <a
          href="#main" // ver el logo del header
          // self-start: estirado por la grilla, el subrayado quedaba al fondo de la fila.
          className={`${LINK} col-span-full self-start justify-self-start md:col-span-3 md:justify-self-end lg:col-span-2`}
        >
          <ArrowIcon className="mr-2 inline size-3 -translate-y-px -rotate-90" />
          Volver arriba
        </a>
        <div className="col-span-full flex flex-col gap-2 font-mono text-label uppercase md:flex-row md:justify-between">
          {/* shortcut: el año queda fijo en el build; se actualiza con el próximo deploy. */}
          <span>© {new Date().getFullYear()}</span>
          <span>{SIGNATURE}</span>
        </div>
      </div>
      {/* Wordmark gigante cortado por el borde de abajo. */}
      <div
        aria-hidden="true"
        className="@container pointer-events-none relative pt-10 md:mt-auto md:pt-28"
      >
        <p className="shell h-[min(0.62em,calc(100svh-28rem))] font-display text-[calc((100cqi-2*var(--margin))/1.71)] leading-[0.8] uppercase">
          Tato
        </p>
      </div>
    </footer>
  );
}
