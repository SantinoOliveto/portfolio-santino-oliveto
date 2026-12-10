import { CARDS } from "@/content/projects";
import { asset, cn } from "@/lib/utils";
import { STEP, TILT, brightness, facing } from "./ring";

// Anillo 3D con cards DOM (perspective + rotateY). Mobile, desktop sin WebGL y placeholder mientras carga el WebGL.
// Works lo gira escribiendo el transform de .js-ring y la opacidad de cada .js-card-dim.
// Decorativo para lectores de pantalla: la navegación accesible son los botones y el aria-live de Works.
export function RingCSS({
  onPick,
  className,
}: {
  onPick: (i: number) => void;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 grid place-items-center transition-[opacity,visibility] duration-700 [perspective:1000px] md:[perspective:1500px]",
        className,
      )}
    >
      <div
        className="transform-3d"
        style={{
          // Sube el anillo la mitad de lo que la inclinación baja el frente: queda centrado en el escenario.
          transform: `translateY(calc(var(--ring-r) * sin(var(--tilt, ${TILT}deg)) * -0.5)) translateZ(calc(var(--ring-r) * -1)) rotateX(calc(var(--tilt, ${TILT}deg) * -1))`,
        }}
      >
        <div className="js-ring relative h-(--card-h) w-(--card-w) transform-3d">
          {CARDS.map((card, i) => (
            <div
              key={i}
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
                <picture>
                  <source
                    type="image/avif"
                    srcSet={`${asset(card.src(800, "avif"))} 800w, ${asset(card.src(1280, "avif"))} 1280w`}
                    sizes="(min-width: 768px) 42vw, 72vw"
                  />
                  <img
                    src={asset(card.src(800, "webp"))}
                    srcSet={`${asset(card.src(800, "webp"))} 800w, ${asset(card.src(1280, "webp"))} 1280w`}
                    sizes="(min-width: 768px) 42vw, 72vw"
                    alt=""
                    width={800}
                    height={500}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="size-full object-cover transition-transform duration-700 ease-out-expo group-hover/card:group-data-[front=true]/card:scale-105"
                  />
                </picture>
                <div
                  className="js-card-dim pointer-events-none absolute inset-0 bg-tato-black"
                  style={{ opacity: 1 - brightness(facing(i, 0)) }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
