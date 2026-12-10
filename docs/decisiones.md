# Decisiones

Cambios al spec (`docs/spec.md`) acordados durante la implementación, con fecha y motivo.

## 2026-12-10 · Presupuesto de JS inicial: ~210 KB gzip

- **Antes:** JS inicial < 150 KB gzip (sin Three.js).
- **Ahora:** ~210 KB gzip (sin Three.js).
- **Motivo:** React 19 + el runtime de Next 16 pesan ~153 KB gzip solos, sin código del sitio. GSAP (core + ScrollTrigger + SplitText) suma ~48 KB. Medido en el build de la fase 1: 205 KB (el chunk de polyfills es `noModule` y no cuenta).
- **Prioridad:** Lighthouse 90+ mobile y LCP < 2.5 s. El titular del hero va como HTML estático.
- **Pendiente para la fase 8:** diferir todo lo que no haga falta para el primer render (Lenis ya se importa dinámicamente y solo en desktop).

## 2026-12-10 · Titular del hero borde a borde

- **Antes:** `display-xxl` = clamp(4.5rem, 15vw, 18rem) también para el titular del hero.
- **Ahora:** el titular del hero usa `text-hero`: el tamaño se calcula para que la línea más larga llene exacto el ancho de la grilla (`100cqw / ancho en em`). "TU EMPRENDIMIENTO," mide 7,48 em y "EMPRENDIMIENTO," 6,44 em en Anton con tracking -0.02em. Queda ~12,5vw en desktop (2 líneas) y ~53 px en un celu de 375 (3 líneas).
- **Motivo:** a 15vw "TU EMPRENDIMIENTO," mide 112vw y desborda; en mobile el mínimo de 4.5rem no entra en 343 px. Sigue arriba del piso de Anton (2.5rem).
- `display-xxl` queda igual para "HABLEMOS".

## 2026-12-10 · Flecha del hero en diagonal ↘

- El spec dice "flecha gigante a la derecha" sin dirección. Va en diagonal ↘, como link a la sección siguiente.

## 2026-12-10 · Interlineado del titular del hero: 0.9

- **Antes:** 0.85 (token `display-xxl`).
- **Ahora:** 0.9 solo en `text-hero`.
- **Motivo:** con 0.85 la tilde de "PÁGINA" toca la línea de arriba (revisado a 1440 px). El spec pide revisar el kerning de Anton en cada titular y que nada choque.

## 2026-12-10 · Mascota grande en el hero mobile

- **Antes:** el hero mobile solo tenía label, titular, bajada, `[ SCROLL ]` y flecha. En mobile la mascota no seguía nada (spec §8).
- **Ahora:** en mobile (< 768 px) la mascota color va grande (máx. 320 px) en el hueco entre el label y el titular, entra con rebote y sigue el dedo. En Android también sigue la inclinación del celu (`deviceorientation`). Desktop sin cambios.
- **iOS:** la orientación pide permiso (`DeviceOrientationEvent.requestPermission`). Para no mostrar un prompt en una landing, ahí solo sigue el dedo.
- La mascota del header sigue el spec: en touch solo respira, parpadea y guiña.

## 2026-12-10 · Mascota: sprite + viewBox recortado

- El dibujo `#base` de cada variante va una sola vez en el HTML (`MascotSprite`) y cada instancia lo reusa con `<use>`. Solo los ojos se dibujan por instancia. Regenerar con `npm run mascot` si cambian los SVG.
- viewBox de las instancias: `121 107 1000 1000` (encierra las dos variantes). Las coordenadas de pupilas y párpados no cambian.
- Las coordenadas del base se redondean a 1 decimal al extraer (comparado a 480 px contra el original: sin diferencia visible).
- **Pendiente fase 8:** Next repite el sprite en el payload RSC del HTML. Hoy el HTML pesa ~56 KB gzip, de los cuales ~40 KB son la mascota (dentro de los 2 × 20 KB del spec §9). Si hace falta bajar, ver alternativas (sprite externo con `<use href="archivo.svg#id">`).

## 2026-12-10 · Tiempos del loader

- **Spec:** contador máx. 1.2 s, salida 0.8 s, total < 1.5 s (desktop) y < 1 s (mobile). Sumados no cierran (1.2 + 0.8 = 2 s), y en mobile con 0.8 s de salida quedarían 0.2 s de contador.
- **Ahora:** el contador sube hasta 90 en un mínimo (0.5 s desktop / 0.25 s mobile), espera a que carguen las fuentes sin pasar el tope (1.2 s / 0.4 s) y cierra a 100 en 0.12 s. Salida: 0.8 s en desktop, **0.6 s en mobile**.
- **Medido en el build de producción:** 1.42 s desktop y 0.97 s mobile, desde que arranca hasta que se libera la pantalla. Si las fuentes tardan, desktop puede llegar a ~2 s (el tope de 1.2 s del contador manda).
- El titular arranca al 40% de la salida, mientras la cortina sube.
- Scroll bloqueado con `overflow: hidden` + `data-lenis-prevent` en el panel. No hace falta exponer la instancia de Lenis.

## 2026-12-10 · Trabajos en mobile: anillo 3D en CSS

- **Antes (spec §8):** carrusel DOM con `scroll-snap`, card al 85% y puntos de progreso.
- **Ahora:** el mismo anillo, pero armado con cards DOM y transforms 3D (`perspective` + `rotateY`), sin Three.js. Swipe con inercia, snap a la card del frente, card del frente iluminada, roll de nombre y puntos de progreso. Mantiene los botones anterior/siguiente y el teclado.
- **Motivo:** el usuario pidió que mobile impacte igual que desktop. Así no se bajan ~150 KB de Three.js y 10 texturas por datos móviles.
- En desktop sigue el anillo WebGL. El anillo CSS también es el fallback de desktop sin WebGL o con reduced motion.
- **Capturas:** las saqué con Playwright de las demos en vivo, con reduced motion para tomar el estado final de las animaciones. Rubros con TODO en `src/content/projects.ts`. El bar va como "Bar de bandas" (nombre del spec): es una demo y no consta que la marca de la captura sea un cliente real.

## 2026-12-10 · Anillo de trabajos (fase 5)

- **Recorrido del pin:** la sección ocupa 300vh en total (100vh de pantalla + 200vh de pin). El anillo gira 324°, no 360°, así termina en la última captura y no vuelve a la primera. El scroll frena en cada card (snap).
- **Chunk de WebGL:** Three.js + R3F pesan 241 KB gzip en un chunk aparte. Solo lo bajan los desktop capaces, a una pantalla de distancia y después del loader. No entra en el JS inicial (209,9 KB).
- **Warning `THREE.Clock` en consola:** sale de R3F 9.8.2 (la última) con three 0.187. Es solo un aviso de deprecación, sin efecto.
- **Secciones activas con pin:** el header y el flotante toman una sección desde que su borde superior cruza la línea hasta que la cruza la siguiente. Con pin, ScrollTrigger corre bien los inicios pero no el final de una sección pineada. El pin tiene `refreshPriority: 1` y fuerza `sort()` + `refresh()` para que los triggers anteriores cuenten su recorrido.
- **Resuelto en la fase 7:** el degradé va entre el hero y Propuesta (ver fase 7).

## 2026-12-10 · Sobre mí (fase 6)

- **Nombre del bar:** "Bar de bandas", el del spec. Es una demo y no consta que la marca de la captura (Whiskey Resto Bar) sea un cliente real.
- **Título con interlineado 0.95** (spec: 0.88 para `display-xl`). La virgulilla de MUÑECO tocaba la T de ATRÁS. Es el mismo criterio que con el hero.
- **Velocidad del marquee:** sale de `ScrollTrigger.getVelocity()`, no de `lenis.velocity`. Mide lo mismo (Lenis mueve el scroll nativo) y además anda en mobile, donde no hay Lenis.
- **Nombres del stack en mobile:** 11 px y tracking 0.02em (spec: `label` 12 px / 0.08em). Si no, TYPESCRIPT no entra en la última celda (~80 px). Desde md vuelve al `label`.
- **Celdas del stack sobre la grilla visible:** la utilidad `grid-cells` hace cada celda de columna + gutter y la última solo de columna, que es como están dibujadas las líneas.
- **Logos como máscara:** `public/stack/<slug>.svg` (simple-icons, CC0), pintados con `mask-image` sobre `currentColor`. Con SVG inline, los paths entraban en el JS (220 KB, fuera de presupuesto) o duplicados en HTML + RSC (HTML de 79 KB gzip). Así: JS 210,6 KB y HTML 63,7 KB.
- **Sin estado de foco en las celdas:** el spec pide Hover/Focus, pero las celdas no son interactivas. Hacerlas enfocables con Tab sería ruido para el teclado. El nombre es el texto accesible y los logos son `aria-hidden`.
- **Marquee:** rubros y palabras confirmados por el usuario (fase 8).

## 2026-12-10 · Resto de secciones y footer (fase 7)

- **Degradé hero → Propuesta** (el spec lo pone al entrar a Trabajos, pero antes de Trabajos ya hay negro). Es la primera vez que la página pasa de naranja a negro; decidido con el usuario. Es una franja de 30–40svh arriba de Propuesta que tapa al hero pineado sin corte.
- **Sin "entrega en X días"** en Qué incluye, a pedido del usuario. La fila es "Entrega rápida: los plazos los arreglamos según lo que necesite tu negocio".
- **Barrido entre secciones (clip-path):** solo donde cambia el color (Trabajos → Qué incluye → Proceso → Sobre mí). Debajo se ve un envoltorio `[data-wipe]` con el color y la grilla de la sección anterior. El borde se calcula en px desde la pantalla, no en % de la sección: con % las secciones altas (Sobre mí) se revelaban de golpe.
- **Manifiesto:** el recorrido va de que entra a la pantalla a que su final llega al 40%. Con el 150% del spec y sin pin (Propuesta no se pinea), las últimas palabras se encendían fuera de la vista. Tamaño `body-l`, como dice el spec.
- **Proceso:** el layout horizontal existe solo mientras el pin está activo (`data-pinned`). Sin JS, en mobile o con reduced motion, los paneles quedan apilados y se pueden leer todos.
- **Filas de Qué incluye sin foco:** igual que las celdas del stack, no son interactivas; el hover es decorado.
- **Logo del header y "Volver arriba" van a `#main`:** con el hero pineado, Lenis calculaba `#inicio` en 100vh y no en 0.
- **Footer:** el alto del wordmark está topado a `100svh - 24rem` para que la cortina nunca supere la pantalla (si no, en notebooks de 700 px se cortaba la parte de arriba). El año sale del build.
- **Cursor custom ("VER", "DALE"):** pasa a la fase 8, decidido con el usuario.

## 2026-12-10 · Pulido y performance (fase 8)

- **Sin tailwind-merge:** pesaba ~7 KB gzip en el JS inicial. `cn()` ahora es solo `clsx`. Los dos casos donde una clase pisaba a otra van como prop: `GridLines tall` y `ButtonLink size="lg"`.
- **Cursor custom en un chunk aparte:** se pide solo con mouse y sin reduced motion. El punto y el estado de link van en `difference`, como dice el spec. Los estados con texto ("VER", "DALE") van sólidos con los colores de la sección: en `difference` sobre naranja el círculo sale celeste y el texto no se lee.
- **Tilt de las cards (anillo CSS):** capa interna `.js-tilt` para no pisar el transform del anillo. Solo en la card del frente, solo con mouse y sin arrastrar.
- **Setup diferido (`afterPaint`):** Reveal, marquee, Proceso, barridos, anillo y mascotas arman sus animaciones después del primer pintado, cuando el hilo está libre (máx. 600 ms). La tarea de hidratación bajó de 567 a ~180 ms con CPU de celular.
- **LCP:** cuando hay loader, el titular se pinta desde el primer frame tapado por el loader (spec §9: "el loader lo tapa, no lo reemplaza"). Sin loader sigue oculto hasta su entrada, para que no parpadee.
- **Footer y LCP:** el footer sticky estaba "en pantalla" detrás del main y su wordmark era el LCP (7,7 s). Arranca en opacidad 0 y aparece cuando el main lo empieza a destapar (`CurtainGate`). Con Tab a un link del footer, la página baja hasta el final.
- **Manifiesto:** la copia animada va `aria-hidden` con una copia `sr-only` al lado: un `aria-label` en un `<p>` no es válido. El contraste de las palabras al 0,15 queda marcado por Lighthouse. Es el efecto del spec y el texto accesible es la copia.
- **CSS en línea (`inlineCss`): probado y descartado.** En la simulación no movió el FCP y sumaba 28 KB gzip al HTML.
- **Sprite de la mascota:** sigue inline (spec §9). Redondear las coordenadas ahorraría ~7 KB gzip, pero los paths usan comandos relativos y el error se acumula.
- **Resultados (build estático con gzip, Lighthouse 12):**
  - Mobile simulado: Performance 89–90, Accesibilidad 96, Best Practices 100, SEO 100.
  - Mobile con throttling real de DevTools: 96, LCP 1,7 s.
  - Desktop: 99.
  - JS inicial: 204 KB gzip. HTML: 70 KB gzip. Fuentes descargadas: ~88 KB.
  - El LCP simulado (3,5 s) viene de cómo Lighthouse estima el JS que corre antes del primer pintado. El observado es igual al FCP.
- **Sin verificar:** tilt de la mascota en un Android real y fps del WebGL en una GPU integrada (no hay dispositivo).
