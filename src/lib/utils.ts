import { clsx, type ClassValue } from "clsx";

// GitHub Pages sirve en /<repo>: los assets de public/ necesitan el basePath a mano.
export const asset = (path: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;

// Solo clsx, sin tailwind-merge (~7 KB gzip en el JS inicial): las clases no se pisan entre sí.
// Si un componente necesita otra variante, va como prop (ver GridLines tall, ButtonLink size).
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
