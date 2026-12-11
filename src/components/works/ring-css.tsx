import { PROJECTS, mobileShotSrc, shotSrc } from "@/content/projects";
import { asset, cn } from "@/lib/utils";
import { LOOP, STEP, TILT, brightness, facing } from "./ring";

const SIZES = "56vw";
// Mobile: card vertical con las capturas de la versión celu de cada demo (ronda 2).
const MOBILE = "(max-width: 767px)";
const mobileSet = (slug: string, n: number, ext: "avif" | "webp") =>
  `${asset(mobileShotSrc(slug, n, 480, ext))} 480w, ${asset(mobileShotSrc(slug, n, 720, ext))} 720w`;

// Anillo 3D con cards DOM (perspective + rotateY), una por proyecto. Works lo gira escribiendo el
// transform de .js-ring y la opacidad de cada .js-card-dim, y pasa las capturas de cada card (.js-shot)
// como un mini video con su barra de progreso (.js-fill).
// Decorativo para lectores de pantalla: la navegación accesible son los botones y el aria-live de Works.
export function RingCSS({ onPick }: { onPick: (i: number) => void }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 grid place-items-center [perspective:1000px] md:[perspective:1500px]"
    >
      <div
        className="transform-3d"
        style={{
          // Compensa lo que la inclinación baja el frente: el anillo cerrado sube la mitad (queda centrado
          // entero); el arco sube todo, así la card del frente queda en el medio del escenario.
          transform: `translateY(calc(var(--ring-r) * sin(var(--tilt, ${TILT}deg)) * ${LOOP ? -0.5 : -1})) translateZ(calc(var(--ring-r) * -1)) rotateX(calc(var(--tilt, ${TILT}deg) * -1))`,
        }}
      >
        <div className="js-ring relative h-(--card-h) w-(--card-w) transform-3d">
          {PROJECTS.map((project, i) => (
            <div
              key={project.slug}
              data-front={i === 0}
              data-cursor="ver"
              onClick={() => onPick(i)}
              className="js-card group/card absolute inset-0 cursor-pointer transform-3d"
              style={{
                transform: `rotateY(${i * STEP}deg) translateZ(var(--ring-r))`,
              }}
            >
              {/* Capa aparte para el tilt con mouse: el transform de la card es el del anillo. */}
              <div className="js-tilt absolute inset-0 overflow-hidden bg-tato-graphite">
                {project.shots.map((_, s) => (
                  <picture key={s}>
                    <source
                      media={MOBILE}
                      type="image/avif"
                      srcSet={mobileSet(project.slug, s + 1, "avif")}
                      sizes="80vw"
                    />
                    <source
                      media={MOBILE}
                      type="image/webp"
                      srcSet={mobileSet(project.slug, s + 1, "webp")}
                      sizes="80vw"
                    />
                    <source
                      type="image/avif"
                      srcSet={`${asset(shotSrc(project.slug, s + 1, 800, "avif"))} 800w, ${asset(shotSrc(project.slug, s + 1, 1280, "avif"))} 1280w`}
                      sizes={SIZES}
                    />
                    <img
                      src={asset(shotSrc(project.slug, s + 1, 800, "webp"))}
                      srcSet={`${asset(shotSrc(project.slug, s + 1, 800, "webp"))} 800w, ${asset(shotSrc(project.slug, s + 1, 1280, "webp"))} 1280w`}
                      sizes={SIZES}
                      alt=""
                      width={800}
                      height={500}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      // Antes de hidratar solo se ve la portada; después las pasa Works.
                      className={cn(
                        "js-shot absolute inset-0 size-full object-cover",
                        s && "opacity-0",
                      )}
                    />
                  </picture>
                ))}
                {/* Mobile: el nombre va superpuesto abajo de la card; el degradé lo hace legible. */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-tato-black/95 from-15% via-tato-black/80 via-60% to-transparent md:hidden" />
                <div
                  className="js-card-dim pointer-events-none absolute inset-0 bg-tato-black"
                  style={{ opacity: 1 - brightness(facing(i, 0)) }}
                />
                {/* Progreso del video: un tramo por captura, como en las historias. */}
                <div className="pointer-events-none absolute inset-x-3 bottom-3 flex gap-1 md:inset-x-4 md:bottom-4">
                  {project.shots.map((_, s) => (
                    <span
                      key={s}
                      className="h-0.5 flex-1 overflow-hidden bg-tato-cream/30"
                    >
                      <span className="js-fill block size-full origin-left scale-x-0 bg-tato-cream" />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
