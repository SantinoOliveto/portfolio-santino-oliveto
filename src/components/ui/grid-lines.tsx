import { cn } from "@/lib/utils";

// Spec §4: grilla visible, misma grilla que el contenido (4/8/12 columnas), línea 1 px en el color del tema.
// Va dentro de cada sección: las líneas son verticales, así que se ve igual que una capa fija y toma el color de la sección.
export function GridLines({
  className,
  tall,
}: {
  className?: string;
  tall?: boolean; // 110% de alto, para el parallax del hero
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0",
        tall ? "h-[110%]" : "h-full",
        className,
      )}
    >
      <div className="shell h-full">
        <div className="grid-page h-full border-r border-rule">
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className={cn(
                "border-l border-rule",
                i >= 4 && "hidden md:block",
                i >= 8 && "md:hidden lg:block",
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
