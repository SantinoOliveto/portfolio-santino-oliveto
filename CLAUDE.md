# Tato, by Santino Oliveto

Portfolio one-page. Export estático para GitHub Pages.

@AGENTS.md

## Reglas

- Antes de tocar UI o animaciones, leé `docs/spec.md`: es la fuente de verdad del diseño.
- Animaciones con GSAP, siempre respetando reduced-motion.
- Los textos del sitio se escriben siempre pasándolos por la skill Humanizer.

## Stack

- Next.js 16 (App Router, TypeScript, `src/`, alias `@/*`), `output: "export"`, `images.unoptimized`.
- Tailwind CSS v4: tokens en `@theme` de `src/app/globals.css` (no hay `tailwind.config`).
- GSAP + `@gsap/react` (ScrollTrigger, SplitText) y Lenis. Sin Three.js: el anillo de trabajos es CSS 3D en todos los tamaños (ronda 1, `docs/decisiones.md`).
- `clsx` vía `cn()` en `src/lib/utils.ts`. Sin tailwind-merge (peso): las variantes van como props, no pisando clases.
- ESLint + Prettier (`prettier-plugin-tailwindcss`). npm.

Comandos: `npm run dev`, `npm run build` (genera `out/`), `npm run lint`, `npm run format`.
`basePath`: `NEXT_PUBLIC_BASE_PATH=/<repo> npm run build`. En Git Bash anteponé `MSYS_NO_PATHCONV=1` o te convierte la ruta.

## Dónde está cada cosa

- `src/lib/gsap.ts`: registra plugins y exporta `gsap`, `ScrollTrigger`, `SplitText`, `useGSAP`, los tokens `DUR`/`EASE` y las queries `MOTION_OK`/`REDUCED_MOTION` para `gsap.matchMedia()`. Importá GSAP siempre desde acá.
- `src/lib/use-reduced-motion.ts`: hook global `useReducedMotion()`.
- `src/lib/lenis.tsx`: `<SmoothScroll />` (montado en el layout). Lenis solo en desktop y sin reduced-motion, movido por `gsap.ticker`.
- `src/components/{ui,sections,mascot}`: vacías por ahora.
- `src/app/fonts/`: Switzer variable (self-host, licencia FFL).
- `public/mascota/`: SVG de la mascota con pupilas y párpados separados (IDs en el spec). No pisar.

## Resumen del spec

- Brutalista controlado, naranja (`tato-orange` #FF5A1F) y negro (`tato-black` #0A0A0A) en bloques alternados; crema, grafito y ash como apoyo. Sobre naranja el texto va siempre en negro.
- Tipos: Anton (display, mayúsculas), Switzer (texto y UI), Roboto Mono (labels). Escala en utilidades `text-display-xxl`, `text-display-xl`, `text-display-l`, `text-heading`, `text-body-l`, `text-body`, `text-label`, `text-button`.
- Grilla visible de fondo; 4/8/12 columnas según breakpoint. `100svh`, nunca `100vh`.
- Secciones en orden: Loader, Header, Hero, Propuesta, Trabajos (anillo 3D, una card-video por proyecto), Qué incluye, Proceso, Sobre mí + marquee, CTA final, Footer.
- Mascota como logo vivo (pupilas siguen el cursor, parpadea, guiña).
- Motion pesado y preciso (`expo.out`, `power4.out`); solo rebota la mascota. Animar solo `transform`, `opacity` y `clip-path`, con `gsap.matchMedia()` y limpieza al desmontar.
- Mobile first: scroll nativo, sin pines ni barridos con clip-path.
- Objetivos: Lighthouse 90+ mobile, JS inicial ~210 KB gzip (ver `docs/decisiones.md`). Precios no se muestran: todo va por WhatsApp.
