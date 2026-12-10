// Proyectos del anillo de trabajos. Las capturas salen de scripts/capture-projects.js + npm run shots
// y viven en public/trabajos/<slug>/<n>-<ancho>.{avif,webp} (n = 1..5, la 5 es la versión mobile).

export type Project = {
  slug: string;
  name: string;
  sector: string;
  url: string;
  shots: string[]; // alt de cada captura, en orden
};

export const PROJECTS: Project[] = [
  {
    slug: "lucido",
    name: "Lúcido Detailing",
    // TODO: confirmar rubro.
    sector: "Detailing automotor",
    url: "https://lucido-detailing-demo.santinooliveto1.workers.dev/",
    shots: [
      "Portada",
      "Servicios",
      "Antes y después de la corrección",
      "Configurador de color",
      "Versión mobile",
    ],
  },
  {
    slug: "bar-bandas",
    // Demo genérica: nombre del spec, no el de la marca ficticia de la captura.
    name: "Bar de bandas",
    // TODO: confirmar rubro.
    sector: "Bar con música en vivo",
    url: "https://demo-bar-bandas.santinooliveto1.workers.dev/",
    shots: [
      "Portada",
      "Agenda de bandas",
      "Carta",
      "Galería",
      "Versión mobile",
    ],
  },
];

export const SHOTS_PER_PROJECT = 5;

// Una entrada por card del anillo, aplanada en orden.
export const CARDS = PROJECTS.flatMap((p, project) =>
  p.shots.map((alt, i) => ({
    project,
    alt,
    n: i + 1,
    src: (width: 800 | 1280, ext: "avif" | "webp") =>
      `/trabajos/${p.slug}/${i + 1}-${width}.${ext}`,
  })),
);
