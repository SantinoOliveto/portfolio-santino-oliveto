import { MASCOT_BASE } from "@/components/mascot/mascot-base";

// El dibujo base de cada variante va una sola vez en el HTML; cada <Mascot> lo reusa con <use>
// y solo dibuja sus ojos animables. Server component: los ~38 KB del base no entran al JS.
export function MascotSprite() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      className="pointer-events-none absolute overflow-hidden"
    >
      <defs>
        <g
          id="tato-base-color"
          dangerouslySetInnerHTML={{ __html: MASCOT_BASE.color }}
        />
        <g
          id="tato-base-mono"
          dangerouslySetInnerHTML={{ __html: MASCOT_BASE.mono }}
        />
      </defs>
    </svg>
  );
}
