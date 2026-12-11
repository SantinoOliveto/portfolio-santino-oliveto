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

## 2026-12-10 · Interlineado del titular del hero: 0.95

- **Antes:** 0.85 (token `display-xxl`).
- **Ahora:** 0.95 solo en `text-hero` (era 0.9; la auditoría, punto 18, mostró que con 0.9 la tilde todavía tocaba la M a 1440).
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
- **Capturas:** las saqué con Playwright de las demos en vivo, con reduced motion para tomar el estado final de las animaciones. Rubros con TODO en `src/content/projects.ts`. El bar se muestra como "Whiskey Bar": es cliente real y dio el OK (auditoría, pregunta 5).

## 2026-12-10 · Anillo de trabajos (fase 5)

- **Recorrido del pin:** la sección ocupa 300vh en total (100vh de pantalla + 200vh de pin). El anillo gira 324°, no 360°, así termina en la última captura y no vuelve a la primera. El scroll frena en cada card (snap).
- **Chunk de WebGL:** Three.js + R3F pesan 241 KB gzip en un chunk aparte. Solo lo bajan los desktop capaces, a una pantalla de distancia y después del loader. No entra en el JS inicial (209,9 KB).
- **Warning `THREE.Clock` en consola:** sale de R3F 9.8.2 (la última) con three 0.187. Es solo un aviso de deprecación, sin efecto.
- **Secciones activas con pin:** el header y el flotante toman una sección desde que su borde superior cruza la línea hasta que la cruza la siguiente. Con pin, ScrollTrigger corre bien los inicios pero no el final de una sección pineada. El pin tiene `refreshPriority: 1` y fuerza `sort()` + `refresh()` para que los triggers anteriores cuenten su recorrido.
- **Resuelto en la fase 7:** el degradé va entre el hero y Propuesta (ver fase 7).

## 2026-12-10 · Sobre mí (fase 6)

- **Nombre del bar:** "Whiskey Bar". Whiskey Resto Bar es cliente real y dio el OK para mostrar su página (auditoría, pregunta 5; antes figuraba como demo "Bar de bandas").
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

## 2026-12-10 · Ronda de correcciones 1

Capturas en `docs/feedback/ronda1/`.

- **Loader:** fondo negro, mascota mono (blanca) y contador en crema, en mobile y desktop. Se aparta del spec §5.1, que lo pedía naranja.
- **Header mobile:** mascota, WhatsApp y menú en una línea, en una barra flotante separada 8 px de los bordes (8 + 56 px = `--header-h`). Pasado el hero, la barra lleva fondo y borde completo. En mobile el WhatsApp va solo con el ícono, así los tres entran desde 320 px. Al esconderse sube su alto más el margen. Arregla además un bug: al sacar tailwind-merge, el `hidden` del botón de escritorio quedaba pisado por su propio `inline-flex` y el botón aparecía en mobile.
- **Hero:** sin el label "[ Landings deluxe para negocios de acá ]".
- **Degradé hero → Propuesta:** pasa a ser el fondo de la sección (`hero-fade` en `globals.css`), más corto (20svh en mobile y 26svh en desktop) y con una curva suave en oklab para evitar la franja marrón. En desktop arranca transparente sobre el hero pineado, así el titular se apaga en vez de quedar cortado. Sin pin (mobile o reduced motion) arranca del naranja. Límite conocido: en desktop sin JS el hero no se pinea y el degradé arranca negro.
- **Pilares:** los tres títulos en una línea y a la misma altura, con tamaño propio (`clamp(2.5rem, 3.6vw, 4.5rem)`, manda PRECIO ACCESIBLE). Arriba de cada uno, un ícono naranja de trazo 1.5 con puntas rectas, como las flechas: gema, etiqueta y moneda con un 1. Al entrar se dibujan con `stroke-dashoffset` (`.js-draw` en Reveal). Se aparta de la regla de animar solo transform, opacity y clip-path, pero son tres SVG de 56 px y una sola vez.
- **Trabajos:**
  - Una card por proyecto. Cada card es un mini video: las capturas se funden cada 1.6 s con un zoom lento y una barra de progreso por tramos, tipo historias. Con mouse corre mientras el cursor está encima; en touch corre solo la card del frente con la sección en pantalla, y las demás vuelven a la portada. Con reduced motion queda la portada fija.
  - Un punto de progreso por proyecto. El aria-live anuncia "Proyecto N de M: nombre".
  - **Sin WebGL (decisión del usuario):** el anillo es CSS 3D en todos los tamaños. Se fueron three, @react-three/fiber, @react-three/drei, @types/three y el parche del aviso THREE.Clock. Se aparta del spec §9, que pedía WebGL en desktop.
  - **Arco tipo coverflow (decisión del usuario):** las cards se ubican en un anillo de `max(proyectos, 8)` lugares (`ring.ts`). Con menos de 8 proyectos ocupan un arco y el giro tiene tope. La card del frente va grande y centrada, y la vecina asoma de costado. Desde 8 proyectos el anillo se cierra y gira sin fin. Sumar un proyecto en `src/content/projects.ts`, con sus capturas en `public/trabajos/<slug>/`, alcanza para que el anillo se arme solo.
  - Card de `min(56vw, 74svh)` en desktop, `min(80vw, 48svh)` en tablet vertical y `min(76vw, 30rem)` en mobile. El pin dura una pantalla por proyecto.
  - Riesgo a11y: en touch el video de la card del frente se repite sin fin mientras está en pantalla. WCAG 2.2.2 pide poder pausarlo; hoy se frena al salir de pantalla o al girar, y no corre con reduced motion.
- **Scroll en mobile:**
  - Los barridos con clip-path quedan solo para desktop: repintar el clip de una sección entera en cada frame trababa el scroll. En mobile ya no había pines.
  - La respiración de la mascota pasa del `<g>` interno al `<svg>` con `will-change: transform`. Antes repintaba todo el dibujo en cada frame, en cada mascota visible.
  - Las pupilas no se escriben si no se movieron.
  - Las pistas del marquee van en capa propia.
  - `ScrollTrigger.config({ ignoreMobileResize: true })`: la barra de direcciones del celu ya no recalcula los triggers a mitad del scroll.
- **Qué incluye:** las filas se alinean por la última línea base (`items-baseline-last`). Si la bajada ocupa 2 líneas crece hacia arriba y todas las filas miden lo mismo.
- **Sobre mí:** mascota más grande; en desktop llena su columna (hasta 40rem) y queda centrada.
- **Sin guiño** en todo el sitio (mascota, loader, CTA). Queda el parpadeo. Se aparta del spec §5.1, §5.9 y §6.
- **CTA final:** sin mascota, todo centrado. El titular pasa a `clamp(4.5rem, 22vw, 26rem)`, casi todo el ancho porque HABLEMOS mide ~3.8em. El botón usa la talla `lg`, ahora 64/80 px de alto, texto de 16/20 px e íconos más grandes.

## 2026-12-10 · Contacto

- **Sin Instagram:** el usuario solo tiene uno personal y no lo quiere mezclar con el laburo. Se fue del footer y del menú mobile. Se aparta del spec §5.10.
- **Mail:** santinooliveto1@gmail.com, en el footer y en el menú mobile.

## 2026-12-10 · Descripción y estado de los proyectos

- **Campos nuevos en `projects.ts`:** `description` (texto cuerpo, máx. 2 líneas) y `status` (texto libre). Los dos son placeholders con TODO hasta que el usuario escriba los textos.
- **Dónde se ven:** el estado va al lado del rubro ("DETAILING AUTOMOTOR · DEMO") y la descripción debajo. Los dos van en el mismo bloque que el nombre, así rotan con el mismo roll al cambiar de proyecto. Si una descripción pasa las 2 líneas, se corta con "…" (`line-clamp-2`).
- **Escenario:** la descripción le saca alto al escenario. En pantallas de hasta 800 px de alto la card baja a `min(56vw, 62svh)`, para que no toque el label de arriba (probado en 1280×720).

## Ronda de correcciones 2

1. **Nav desktop con íconos.** Cada link lleva un ícono de trazo 1.25 (dos cards apiladas, escalones, persona) que reemplaza al □/■. La sección activa se marca con una línea bajo el texto (`aria-current`). El □/■ sigue en el menú mobile, los puntos de Trabajos y los labels de sección.
2. **Hero.** "Llamativa y accesible." pasa a subtítulo pegado al titular, alineado a la izquierda. Abajo quedan "[ Scroll ]" y la flecha.
3. **Propuesta.** Label arriba, título y párrafo en la misma fila; el párrafo arranca a la altura de "BUENO,".
4. **Qué incluye.** Sin flecha en el hover (las filas no son links); el barrido grafito queda.
5. **Footer.** "Volver arriba" con `self-start`: estirado por la grilla, el subrayado caía al fondo de la fila. "© 2026" y la firma ganan aire respecto del TATO gigante (`mt-20 md:mt-28`).
6. **Trabajos en mobile.** Card vertical 390:844 de ~80% del alto (`min(80vw, 80svh·390/844)`) con capturas de la versión celu de cada demo (`m1..m5`, sacadas con `scripts/capture-projects.js` en 390×844; `<picture media>` elige vertical u horizontal). Nombre, rubro y descripción superpuestos abajo de la card sobre un degradé, en la misma celda de grilla que el escenario; los toques pasan al anillo. Inclinación 6° en mobile (con 12° la card alta se deformaba). Desktop igual que antes.
7. **Snap híbrido** (reemplazado en la auditoría, bloque P0). Solo donde hay Lenis (desktop sin reduced motion): mobile sigue con scroll nativo como pide el spec, y con reduced motion no hay snap. A los 150 ms de soltar, si el scroll quedó a menos de 25% de pantalla de un inicio de sección (o del final de la página), encaja con `lenis.scrollTo` 0.9 s expo.out. Más lejos el scroll es libre. No actúa dentro de los pines con recorrido (Trabajos tiene su propio snap, Proceso scrubbea). Propuesta encaja en su contenido, debajo del degradé (`data-snap-at`). Para que no quede aire al encajar, todas las secciones arrancan con `header + 2rem` arriba y `pb-24 md:pb-32` abajo (antes había hasta 160 px por lado).
8. **Scrollbar propia.** Línea de 1 px con una marca por sección (la activa más larga), thumb de 2 px y el número de sección al lado mientras scrolleás o con hover. El color es el `--ink` del tema que tiene debajo el thumb (crema sobre negro, negro sobre naranja). Arrastrable; un click en la línea lleva hasta ahí. La nativa se esconde solo con `@media (scripting: enabled) and (min-width: 768px) and (hover: hover) and (pointer: fine)`: sin JS, en mobile o con pantalla táctil queda la nativa, y como se decide en CSS no hay salto de layout al hidratar. Va en el margen derecho, sin tapar contenido. `aria-hidden`: rueda y teclado scrollean igual.
9. **Tildes.** "ajustándome", "donde más", "recién", "página" (Proceso y CTA), "¿Necesitás" y "Gráfico".

## 2026-12-11 · Auditoría, bloque P0

Referencias por número a los hallazgos de `docs/auditoria.md`.

1. **Snap direccional (pregunta 1, opción C).** *Reemplazado: volvimos a scroll libre (ver "Scroll libre" más abajo).*
   - **Desktop:** reemplaza al de la ronda 2 un solo ScrollTrigger global (`lenis.tsx`) con `snap` `directional` + `inertia`. Cada sección es un tramo `[inicio, final]`. Adentro de una sección más alta que la pantalla, o de un pin con recorrido, el scroll es libre. En el hueco entre el final de una y el inicio de la siguiente encaja hacia donde se iba, así que nunca deshace un movimiento.
   - **Pin de Trabajos:** frena en cada proyecto con el mismo snap global (`data-snap-steps`). El snap propio del pin peleaba con la inercia de Lenis.
   - **Inercia de Lenis:** al arrancar el snap se corta en el lugar (`onStart`). Si no, Lenis pisaba la animación, el sentido se leía al revés y volvía para atrás: era la causa de fondo de los rebotes.
   - **Mobile:** `scroll-snap-type: y proximity` nativo, con `scroll-snap-align: start` en cada sección. Propuesta encaja en su contenido (`[data-snap-at]` + `scroll-margin-top`). Con reduced motion no hay snap.
   - **Medido a 1440×900 en dev, sin rebotes:** una rueda desde el hero encaja en Propuesta; flechas, PgDn y flicks de trackpad encajan hacia adelante; adentro de Propuesta, Qué incluye y Sobre mí el scroll queda libre.
2. **Destino único (#5, #6, #8).** `sectionStart()` (`sections.ts`) es el encaje de una sección. El snap, el nav, el logo, la flecha del hero, "Volver arriba", el menú mobile y las marcas de la scrollbar usan esa misma función, a través de `goTo()`. Se sacó `anchors: true` de Lenis: el nav hacia arriba caía al final de los pines. Si se llega bajando y ya se pasó el hero, el header está escondido: se le suma su alto para que no quede aire arriba. Pines y secciones de pantalla completa encajan en su borde.
3. **Hero escondido después de su pin.** Con `pinSpacing: false` el titular quedaba debajo de Propuesta y se transparentaba por el final del degradé. Pasado el pin se esconde (`autoAlpha 0`) y vuelve al subir.
4. **Flotante de WhatsApp (pregunta 2, opción A).** Se esconde mientras cualquier parte de Trabajos está en pantalla: tapaba "Siguiente".
5. **Tildes (#18, #21).** `text-hero` pasa a 0.95. Los títulos con máscara entran desde `yPercent 140` (antes 110): con 110 las tildes asomaban dentro de la máscara antes de la entrada.
6. **WhatsApp (pregunta 7).** El número sigue siendo placeholder con TODO en `site.ts`; lo carga el usuario. *Cargado: ver "Contacto real" más abajo.*

## 2026-12-11 · Auditoría, bloque P1

1. **Sticky en vez de pin (#10).** Trabajos y Proceso ya no usan `pin` de ScrollTrigger: cada sección es `position: sticky` dentro de un envoltorio `[data-pin-track]` que da el recorrido. En Trabajos el alto sale de CSS (`motion-safe:md:h-[calc(var(--count)*100svh)]`); en Proceso lo mide el JS antes de cada refresh. El paso a `position: fixed` del pin sumaba CLS 1 por sección (2.0 en total) y ahora da 0. Además no hace falta reordenar triggers (`refreshPriority`/`sort`). El hero sigue pineado: arranca en 0 y no genera shift.
2. **Anillo sincronizado (#11).** En desktop, botones, drag, teclado y click en una card llevan el scroll al proyecto, y el giro extra se absorbe al llegar. Antes la rueda quedaba en otro proyecto que el que mostraba el anillo.
3. **Overlay de la card mobile (#14).** El degradé pasa a 3/4 de la card, opaco hasta la mitad y al 90% hasta el 70%: el texto de la captura ya no se ve detrás del nombre.
4. **Trabajos entra en una pantalla (#13).** La card mobile baja de 80% a 70% del alto: a 390×844 la sección mide 842 px, con los botones. En 375×667 y 320×568 sigue pasando un poco (los botones quedan debajo del borde).
5. **Proceso (pregunta 4, opción A).** El recorrido termina con el panel 04 contra el margen derecho: el último panel toma el ancho de su contenido y la distancia se calcula hasta su borde. El bloque título + paneles queda centrado en la pantalla, sin el hueco entre los dos (`mt-auto`).
6. **Tablet (pregunta 3, opción A, y #16).** La mascota grande del hero también se ve entre 768 y 1023 (`lg:hidden`, hasta 28rem). En tablet vertical, la card de Trabajos pasa de `min(80vw, 48svh)` a `min(88vw, 66svh)`: de 496 a 684 px de ancho en 768×1024.

## 2026-12-11 · Auditoría, bloque P2

1. **Copy de Proceso.** Paso 03: "Armo la página en el plazo que acordamos." (antes "en el plazo determinado en base a lo acordado"), pasado por Humanizer.
2. **Bio (pregunta 6, opción B).** No se tocó: la escribe el usuario. Queda pendiente en `src/content/about.ts`.
3. **Whiskey Bar (pregunta 5).** Es cliente real y dio el OK: se muestra como "Whiskey Bar" (actualizadas las notas de las fases 5 y 6).
4. **Áreas táctiles de 44 px (#27).** Logo del header con `min-h-11 min-w-11` (la mascota sigue en 40). El mail y "Volver arriba" del footer suman un `::before` invisible de 44 px de alto, así el texto y el subrayado no se mueven.
5. **Foco después del menú mobile (#9).** Al elegir una sección, el foco pasa a esa sección (`tabindex="-1"`, sin anillo) en vez de volver al botón del menú.
6. **Footer de pantalla completa (pregunta 9, opción A).** `min-h-svh` con el wordmark empujado abajo: la cortina tapa todo y ya no queda la franja del CTA (56 px en desktop, 276 en mobile).
7. **HABLEMOS en mobile (pregunta 8, opción A).** El tamaño sale del ancho: `(100vw − 2 márgenes) / 3.85` (la palabra mide 3.81 em en Anton). Llena el ancho de margen a margen. Desde md queda el `clamp` de antes.

## 2026-12-11 · Retoques finales antes de producción

1. **Íconos de los pilares de Propuesta.** Se dibujan de una al entrar en pantalla (`top 90%`), una sola vez: 0,5 s por trazo con 0,1 s de escalonado, ~0,6 s en total. Antes tardaban 1,5 s (1 s por trazo + 0,2 s de demora), y al scrollear parecían atados al progreso.
2. **Card de Trabajos en mobile.**
   - **Descripción entera:** sin `line-clamp` en mobile; el bloque crece hacia arriba sobre la captura. En desktop sigue cortada en 2 líneas. A 320 px la descripción va en 5 líneas y tapa buena parte de la card: se eligió no achicar la captura para no perder más alto.
   - **Degradé:** pasa de 3/4 de la card, negro pleno hasta la mitad, a 3/5 con 95% → 80% → transparente. Reemplaza el punto 3 del bloque P1: la captura se ve y el texto se sigue leyendo.
   - **Franja naranja:** Trabajos medía 842 px en 844 y asomaba 1,6 px de Qué incluye. En mobile la sección tiene `min-h-svh`.
3. **Contadores de Proceso con failsafe.** El HTML ya trae el número final, así que si el trigger no dispara nunca se ve un 00. El 00 aparecía cuando la cuenta arrancaba y no terminaba: el navegador frena `requestAnimationFrame` (pestaña de fondo, ahorro de batería) o el `matchMedia` revierte a mitad de la cuenta. Ahora el número final se repone en `onComplete`/`onInterrupt`, con un `setTimeout` de 1 s que no depende del ticker, y en el `reset` del `matchMedia` (cambio de breakpoint o de reduced motion). Con reduced motion no hay cuenta. Probado congelando el rAF a mitad de cuenta: de `00,01,01,04` pasa a `01,02,03,04` en 1 s. No se agregó un trigger extra "al salir de pantalla": el timeout ya cubre ese caso.
4. **Footer en mobile.**
   - **Posición:** el bloque (mascota, mail, volver arriba, © y firma) baja hasta quedar 40 px arriba del wordmark (`max-md:mt-auto`); el aire queda arriba, en negro. Desde md sigue arriba, como antes.
   - **Íconos:** sobre de mail a la izquierda del mail (`MailIcon`, mismo trazo que `ArrowIcon`), y la flecha de "Volver arriba" pasa a la izquierda del texto. Van en todos los tamaños para no duplicar markup; en desktop es el único cambio visible.

## 2026-12-11 · Scroll libre

Reemplaza el snap direccional del bloque P0 (punto 1).

1. **Sin snap global.** Se sacó el ScrollTrigger con snap de toda la página (`lenis.tsx`) y el `scroll-snap-type: y proximity` de mobile (`globals.css`). En desktop scrollea Lenis y en mobile, el scroll nativo. El scroll queda donde lo dejás: probado con rueda a 1440×900, frena en 200 y en 560 sin saltar a ninguna sección.
2. **Único snap: el anillo de Trabajos (desktop).** Va en el trigger del recorrido sticky (`works.tsx`) y frena en el proyecto más cercano a donde iba a parar la inercia (`directional: false`). Con el snap direccional, entrar o salir unos px hacía saltar un proyecto entero. ScrollTrigger solo encaja con el scroll adentro del recorrido, así que pasado un extremo se sale libre. Mantiene el corte de la inercia de Lenis en `onStart` y no actúa mientras se arrastra la scrollbar (`scroller.hold`). Probado: un gesto chico vuelve al proyecto y uno de más de media pantalla pasa al siguiente, en los dos sentidos. Un gesto normal desde el primer o el último proyecto sale de la sección (1733 y 3433), y un flick largo la cruza entera. En mobile el anillo no tiene pin ni snap de scroll: el swipe vertical sobre la card lo maneja el navegador (`touch-action: pan-y`).
3. **Nav, menú, logo, flecha del hero y scrollbar.** Siguen usando `goTo()` → `sectionStart()`, que parte de `sectionTop()` y suma lo que el snap ya resolvía: pines, header escondido y el `[data-snap-at]` de Propuesta. Sin Lenis (mobile, reduced motion) ahora también usa ese destino, con `window.scrollTo` suave. Antes iba con `scrollIntoView` y el snap CSS lo corregía. El listener de links internos pasa a estar activo en todos los tamaños. Medido: desktop #trabajos 2133 y #proceso 5380 exactos desde arriba y desde abajo; mobile #trabajos y #proceso con el borde en 0, y la flecha del hero deja PROPUESTA a 32 px.
4. **Puntos intermedios de Proceso.** Con scroll libre el recorrido horizontal puede quedar en cualquier punto. El contenido de cada panel (`.js-edge`) baja de opacidad mientras cruza un margen y a mitad de panel ya no se ve. Antes quedaban fragmentos cortados contra el borde de la pantalla. La línea vertical del panel queda, como la grilla. Se calcula en el `onUpdate` del tween, así sigue al scrub. Al principio y al final del recorrido se ve igual que antes. En Trabajos, a mitad de giro las dos cards se ven enteras, sin cortes.
5. **Mobile.** `ScrollTrigger.config({ ignoreMobileResize: true })` ya estaba en `gsap.ts`. Las alturas de pantalla completa van todas en `svh`.

## 2026-12-11 · Favicon y manifest

1. **Fuente:** `public/mascota/tato-color.svg`, recortado a la caja de la cabeza (846×938 sobre 1254) y centrado sobre naranja `#FF5A1F`. Se genera todo con `node scripts/icons.mjs`; a los derivados se les saca la metadata c2pa del original.
2. **Archivos (convenciones de App Router):**
   - **`src/app/icon.svg`:** pestaña, esquina de 18%, cabeza con 4% de aire.
   - **`src/app/apple-icon.png`:** 180, a sangre, porque iOS redondea solo.
   - **`src/app/favicon.ico`:** 16, 32 y 48, con entradas PNG.
   - **`public/icon-192.png` y `icon-512.png`:** para el manifest, con más aire y esquina de 22%.
3. **16 px en pixel art.** A 16 el dibujo entero quedaba en una mancha gris y no se distinguían los ojos. Hay una versión de 16×16 dibujada pixel por pixel: pelo, ojos con brillo, bigote, sonrisa y barba; la grilla está en el script. El `.ico` la usa en su entrada de 16. `icon.svg` trae las dos versiones con una media query interna (`max-width: 24px`), porque Chrome y Firefox usan el SVG para la pestaña. En Chrome: a 16 px dibuja la pixel y a 32, la cabeza completa. En pantallas 2x la pestaña también muestra la pixel (el SVG mide 16 px CSS).
4. **Manifest** (`src/app/manifest.webmanifest`): íconos 192 y 512, `background_color` naranja y `theme_color` `#0A0A0A`. Rutas relativas (`icon-192.png`, `start_url: "./"`): se resuelven contra la URL del manifest, así que andan con cualquier basePath.
5. **`favicon.ico` enlazado a mano** en `layout.tsx` con `asset()`. Next 16 no genera su `<link>` cuando hay `icon.svg`. Sin el link, un navegador viejo lo pide en la raíz del dominio y en GitHub Pages está en `/<repo>/`.
6. **Verificado con `NEXT_PUBLIC_BASE_PATH=/repo-test`:** los cuatro links salen con el prefijo y los seis archivos (ico, svg, apple, manifest, 192, 512) dan 200 bajo `/repo-test/`. `start_url` resuelve a `/repo-test/`.

## 2026-12-11 · Contacto real

1. **WhatsApp:** número real `5491121895575` en `site.ts`, sin el TODO. Los seis links de WhatsApp de la página (header, flotante y botones `ButtonWhatsApp`) salen de `WHATSAPP_URL`. El mensaje precargado sigue con su TODO para confirmarlo.
2. **Mail con asunto y cuerpo precargados** (`MAILTO` en `site.ts`). Asunto: "Consulta por una landing". Cuerpo: "¡Hola, Santino! Tengo un negocio de ___ y me interesa una página. ¿Lo charlamos?", pasado por Humanizer; el cliente completa el rubro en el hueco. Va con `encodeURIComponent`, así los espacios salen como `%20` (con `+` algunos clientes de mail los muestran literales). Lo usan el footer y también el menú mobile, para que el mismo mail no abra de dos maneras distintas. El texto visible sigue siendo la dirección.
3. **Mail en la compu → Gmail.** En Chrome de PC, sin un programa de mail configurado, el `mailto:` no abría nada. `MailLink` (`components/ui/mail-link.tsx`) lo usan el footer y el menú mobile. Con mouse o trackpad (`hover: hover` y `pointer: fine`) abre el redactor de Gmail (`GMAIL_COMPOSE`) en otra pestaña, con el mismo asunto y cuerpo. En el celu sigue el `mailto:`: en Android deja elegir la app (Gmail incluida) y en iPhone abre la app de mail que esté por defecto. El `href` queda en `mailto:`: "copiar dirección" funciona, y sin JS anda como antes. Ctrl/Cmd+clic no se intercepta.

## 2026-12-11 · Deploy a GitHub Pages

1. **Workflow** `.github/workflows/deploy.yml`: en cada push a `main` (o a mano desde Actions) hace `npm ci`, lint y build, y publica `out/` con las actions oficiales de Pages (`configure-pages`, `upload-pages-artifact`, `deploy-pages`).
2. **basePath:** sale de `configure-pages` (`base_path`): `/portfolio-santino-oliveto` en github.io, y vacío si después se usa un dominio propio. Así no queda el nombre del repo escrito a mano. No se usa `static_site_generator: next` de esa action, que reescribe el `next.config`.
3. **Sin `.nojekyll`:** con el deploy por Actions no corre Jekyll, así que `_next/` se publica igual.

## 2026-12-11 · Manifest sin instalación

1. **`display: "browser"`** (antes `standalone`). Con `standalone` y los íconos 192/512, Chrome de Android trataba la página como app instalable y mostraba el cartel "Instalar". Para un portfolio no suma. Con `browser` no lo ofrece; el manifest sigue dando los íconos y el `theme_color`, y "Agregar a pantalla principal" del menú sigue andando como acceso directo.
