import { ScrollTrigger } from "@/lib/gsap";

// Avisa qué sección ([data-theme]) cruza una línea horizontal del viewport (px desde arriba).
// Cada sección manda desde que su borde superior cruza la línea hasta que la cruza la siguiente: se usan
// solo los inicios porque ScrollTrigger los corre bien con el recorrido de un pin, y los finales no.
// Llamar dentro de useGSAP para que los triggers se limpien al desmontar.
export function watchSections(
  line: () => number,
  onChange: (section: HTMLElement) => void,
) {
  const sections = [
    ...document.querySelectorAll<HTMLElement>(
      // Sin ">": las secciones pueden estar dentro de un .pin-spacer o de un envoltorio [data-wipe].
      "main section[data-theme], body > footer[data-theme]",
    ),
  ];
  // onToggle puede dispararse al crear el trigger: el array tiene que existir antes.
  const triggers: ScrollTrigger[] = [];
  const update = () => {
    const i = triggers.findLastIndex((t) => t.isActive);
    if (i >= 0) onChange(sections[i]);
  };
  sections.forEach((section) =>
    triggers.push(
      // El footer es sticky (cortina) y su caja no dice dónde aparece: empieza cuando el main termina.
      // Elemento y no selector: dentro de useGSAP con scope, "main" se buscaría en el scope.
      ScrollTrigger.create({
        ...(section.tagName === "FOOTER"
          ? {
              trigger: document.querySelector("main"),
              start: () => `bottom ${line()}px`,
            }
          : { trigger: section, start: () => `top ${line()}px` }),
        end: "max",
        onToggle: update,
      }),
    ),
  );
}

// Secciones del main en orden, para el snap y las marcas de la scrollbar.
export const mainSections = () => [
  ...document.querySelectorAll<HTMLElement>("main section[data-theme]"),
];

// Scroll en el que arranca una sección. Si está pineada, manda su .pin-spacer: está en el flujo,
// mientras que la sección pineada está fija y su caja no dice dónde empieza.
export function sectionTop(section: HTMLElement) {
  const parent = section.parentElement;
  const box = parent?.classList.contains("pin-spacer") ? parent : section;
  return box.getBoundingClientRect().top + window.scrollY;
}
