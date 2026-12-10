import { CARDS } from "@/content/projects";

// Geometría y brillo compartidos por el anillo CSS (mobile y fallback) y el WebGL (desktop),
// para que el cambio de uno a otro no se note. Ángulos en grados; card i está en i * STEP.
export const COUNT = CARDS.length;
export const STEP = 360 / COUNT;
export const PERSPECTIVE = 1500; // px, igual que `md:[perspective:1500px]` del anillo CSS
export const TILT = 7; // grados: se ve el anillo apenas desde arriba
const DIM = 0.22; // brillo de las cards más apagadas

// Card que queda al frente con el anillo girado `angle`.
export const frontOf = (angle: number) =>
  ((Math.round(-angle / STEP) % COUNT) + COUNT) % COUNT;

// 1 = mira a cámara, 0 = de perfil, -1 = de espaldas.
export const facing = (i: number, angle: number) =>
  Math.cos(((i * STEP + angle) * Math.PI) / 180);

// Spec §6: la card al frente se ilumina; las vecinas quedan a media luz y las de atrás casi apagadas.
export const brightness = (f: number) =>
  f > 0 ? DIM + (1 - DIM) * f ** 6 : DIM * 0.75;
