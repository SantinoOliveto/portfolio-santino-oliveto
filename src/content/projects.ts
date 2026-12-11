// Proyectos del anillo de trabajos. Las capturas salen de scripts/capture-projects.js + npm run shots
// y viven en public/trabajos/<slug>/<n>-<ancho>.{avif,webp}, una por cada alt de `shots` y en ese orden.
// En mobile la card es vertical y usa m<n>-<ancho>: misma cantidad que `shots` (mobileSections del script).
// Cada proyecto es una card del anillo de Trabajos: sumar uno acá alcanza, el anillo se arma solo.

export type Project = {
  slug: string;
  name: string;
  sector: string;
  description: string; // desktop: máx. 2 líneas (se corta con "…"); mobile se lee entera
  status: string; // texto libre, va al lado del rubro: "Detailing automotor · Demo"
  url: string;
  shots: string[]; // alt de cada captura, en orden
};

export const PROJECTS: Project[] = [
  {
    slug: "lucido",
    name: "Lúcido Detailing",
    // TODO: confirmar rubro.
    sector: "Detailing automotor",
    // TODO: descripción final (texto cuerpo, máx. 2 líneas).
    description:
      "Landing page para una marca ficticia de detailing automotor. Incluye modelo y animaciones 3D.",
    // TODO: estado final (texto libre, se ve al lado del rubro).
    status: "Demo",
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
    name: "Whiskey Bar",
    // TODO: confirmar rubro.
    sector: "Bar con música en vivo",
    // TODO: descripción final (texto cuerpo, máx. 2 líneas).
    description:
      "Landing page para Whiskey Bar. Incluye agenda de bandas, carta y galería. Además de un modelo 3D interactivo del lugar.",
    // TODO: estado final (texto libre, se ve al lado del rubro).
    status: "Demo",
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

// Ruta de la captura n (desde 1) de un proyecto.
// Captura vertical de la card en celu (390:844).
export const mobileShotSrc = (
  slug: string,
  n: number,
  width: 480 | 720,
  ext: "avif" | "webp",
) => `/trabajos/${slug}/m${n}-${width}.${ext}`;

export const shotSrc = (
  slug: string,
  n: number,
  width: 800 | 1280,
  ext: "avif" | "webp",
) => `/trabajos/${slug}/${n}-${width}.${ext}`;
