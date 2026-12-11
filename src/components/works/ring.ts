import { PROJECTS } from "@/content/projects";

// Geometría y brillo del anillo de Trabajos. Ángulos en grados; la card i está en i * STEP.
// Con menos de SLOTS proyectos las cards ocupan un arco (la del frente y las vecinas asomando de
// costado, tipo coverflow) y el giro tiene tope; desde SLOTS cierran el anillo y gira sin fin.
export const COUNT = PROJECTS.length;
export const SLOTS = Math.max(COUNT, 8);
export const STEP = 360 / SLOTS;
export const LOOP = COUNT === SLOTS;
export const TILT = 7; // grados: se ve el anillo apenas desde arriba
const DIM = 0.22; // brillo de las cards más apagadas

// Topes del giro en el arco: de la primera (0) a la última.
export const clampAngle = (a: number) =>
  LOOP ? a : Math.min(0, Math.max(-(COUNT - 1) * STEP, a));

// Card que queda al frente con el anillo girado `angle`.
export const frontOf = (angle: number) => {
  const i = Math.round(-angle / STEP);
  return LOOP
    ? ((i % COUNT) + COUNT) % COUNT
    : Math.min(COUNT - 1, Math.max(0, i));
};

// 1 = mira a cámara, 0 = de perfil, -1 = de espaldas.
export const facing = (i: number, angle: number) =>
  Math.cos(((i * STEP + angle) * Math.PI) / 180);

// Spec §6: la card al frente se ilumina; las vecinas quedan a media luz y las de atrás casi apagadas.
export const brightness = (f: number) =>
  f > 0 ? DIM + (1 - DIM) * f ** 6 : DIM * 0.75;

// Autochequeo de los topes (corre una vez al importar, sin costo en producción salvo dos comparaciones).
if (process.env.NODE_ENV !== "production") {
  console.assert(
    frontOf(0) === 0 && frontOf(-(COUNT - 1) * STEP) === COUNT - 1,
  );
  console.assert(LOOP || clampAngle(STEP) === 0);
}
