# Tato — Spec visual del portfolio

Spec de diseño y comportamiento del portfolio "Tato, by Santino Oliveto". Fuente de verdad para implementar el sitio. Versión: 9 de diciembre de 2026.

## Decisiones tomadas

El sitio es un one-page brutalista controlado, naranja y negro, con la mascota como logo vivo y un solo momento WebGL. Stack: Next.js (App Router, export estático) + Tailwind + GSAP + Lenis. Three.js solo en el carrusel de trabajos.

| Tema | Decisión |
| --- | --- |
| Estilo | Brutalista controlado: grilla visible, condensada gigante, labels mono, pero ordenado y legible |
| Mascota | Logo vivo (pupilas siguen el cursor, parpadea, guiña en el CTA) y protagonista del loader |
| Tono | Argento con humor medido. Todo texto final pasa por la skill Humanizer antes de publicarse |
| Proyectos | Todo en una página: carrusel con link a cada landing en vivo, sin páginas de caso |
| Precios | No se muestran. Todo se consulta por WhatsApp |
| WebGL | Un solo momento (carrusel 3D de trabajos), con fallback DOM en mobile |
| Loader | Corto: contador 0 a 100 con la mascota, menos de 1,5 s, solo en la primera visita |
| Hosting | GitHub Pages (export estático + `basePath`). Sin dominio propio por ahora |
| Otros | Fuentes gratuitas, prioridad mobile, botón flotante de WhatsApp en mobile, respeto total de `prefers-reduced-motion` |

### Datos del proyecto

- Slogan provisorio: "Tu emprendimiento, tu página. Llamativa y accesible."
- Proyectos para el carrusel (sujetos a cambios):
  - Lucido Detailing: https://lucido-detailing-demo.santinooliveto1.workers.dev/
  - Bar de bandas: https://demo-bar-bandas.santinooliveto1.workers.dev/
- Sobre mí: solo la mascota, sin foto.
- Pendientes: número de WhatsApp (y mensaje precargado), Instagram y mail para el footer, copy final.

### Assets

| Archivo | Uso |
| --- | --- |
| `public/mascota/tato-color.svg` | Mascota color, animable. Sobre fondos naranja |
| `public/mascota/tato-mono.svg` | Mascota monocromática con borde blanco, animable. Loader, favicon, footer y fondos negros |
| `public/mascota/tato-color.png`, `tato-mono.png` | Originales 1254 × 1254 (referencia, no se sirven) |

IDs dentro de cada SVG (viewBox 0 0 1254 1254):

- `#base`: todo el dibujo sin pupilas.
- `#eye-left`, `#eye-right`: grupo de cada ojo, recortado por `#eye-left-clip` / `#eye-right-clip` (forma real del interior del ojo).
- `#pupil-left`, `#pupil-right`: pupila con brillo. Mover con `x`/`y`, rango cómodo ±14 unidades del viewBox.
- `#lid-left`, `#lid-right`: párpado, arranca con `height="0"`. Para parpadear, animar el atributo `height` hasta `data-full-height` y volver.
- `#lid-left-line`, `#lid-right-line`: línea negra del borde del párpado, `opacity="0"`. Animar su `y` junto con el alto del párpado y `opacity` a 1 mientras dura el parpadeo.
- Guiño = bajar solo `#lid-right`.
- Los SVG se usan inline (componente React) para poder animar los IDs. Ojo: la versión color pierde el contorno sobre negro, por eso sobre negro va la mono.

## Estándar de calidad

El sitio tiene que verse y sentirse como el trabajo de un estudio caro. El spec se sigue al pie de la letra; si algo no se puede cumplir, se avisa antes de cambiarlo, nunca se simplifica en silencio.

- **Pixel perfect:** todo se alinea a la grilla y a los tokens de espaciado. Nada de valores sueltos.
- **Movimiento sin cortes:** 60 fps en desktop y en un celu medio. Ningún salto de layout ni parpadeo de fuentes.
- **Detalle en todos los estados:** hover, focus, presionado, cargando y vacío están diseñados y animados, no solo el reposo.
- **Tipografía cuidada:** sin viudas en titulares (`text-wrap: balance`), sin cortes feos de palabra, kerning de Anton revisado en cada titular.
- **Assets nítidos:** SVG para mascota e íconos; capturas de proyectos en 2x y optimizadas.
- **Probado de verdad:** Safari iOS, Chrome Android, Chrome y Firefox desktop, con y sin `prefers-reduced-motion`, y navegando solo con teclado.
- **Código prolijo:** componentes chicos, tokens centralizados en Tailwind, animaciones encapsuladas en hooks y limpiadas al desmontar. Sin warnings en consola.

## 1. Concepto y dirección de arte

**Concepto: "Taller de lujo de barrio".** Una landing que se siente de estudio internacional, pero habla como alguien de acá. Estética de afiche tipográfico: letras gigantes, grilla a la vista y bloques de color plano. La mascota rubber hose rompe la seriedad y firma todo.

- **Estructura:** grilla de líneas finas visible en el fondo, como plano de imprenta. Todo se alinea a ella.
- **Tipografía como imagen:** el titular es el héroe. Casi no hay fotos decorativas; las imágenes son los propios trabajos.
- **Color en bloques:** las secciones alternan naranja y negro completos. El cambio de color es la transición.
- **Sistema de labels:** textos chicos en mono con ■ y corchetes (`[ SCROLL ]`, `■ TRABAJOS`) que le dan tono de interfaz.
- **Movimiento:** pesado y preciso. Entradas con easing exponencial, scroll suave, nada rebota salvo la mascota.
- **Mascota:** único elemento orgánico y blando. Vive en el header y en el loader, y aparece en el CTA final.

## 2. Paleta

| Token | HEX | Uso |
| --- | --- | --- |
| `tato-orange` | #FF5A1F | Fondo de secciones "naranja" (hero, CTA final, menú mobile), botones primarios, titulares sobre negro, selección de texto |
| `tato-black` | #0A0A0A | Fondo de secciones "negro", todo el texto sobre naranja, estado hover de botones |
| `tato-cream` | #F2EDE4 | Texto de lectura sobre negro, cursor sobre negro |
| `tato-graphite` | #1A1816 | Superficies sobre negro: cards de proyectos, filas de servicios en hover |
| `tato-ash` | #8C857C | Labels mono y metadata secundaria, solo sobre negro o grafito |
| `grid-line` | #0A0A0A al 12% / #F2EDE4 al 8% | Líneas de la grilla visible sobre naranja / sobre negro |

Contrastes medidos (WCAG 2.1):

| Combinación | Ratio | Apto para |
| --- | --- | --- |
| Negro sobre naranja | 6,35:1 | Todo tamaño (AA) |
| Naranja sobre negro | 6,35:1 | Todo tamaño (AA) |
| Crema sobre negro | 16,98:1 | Todo (AAA) |
| Naranja sobre grafito | 5,68:1 | Todo tamaño (AA) |
| Gris ash sobre negro | 5,43:1 | Todo tamaño (AA) |
| Crema sobre naranja | 2,67:1 | **Prohibido** para texto. Solo decorativo |

Reglas:

- Sobre naranja, el texto va siempre en negro. Nunca blanco ni crema.
- Sin verde WhatsApp: el botón usa naranja/negro y el ícono.
- Sin degradés salvo uno: la transición naranja a negro al entrar a Trabajos.

## 3. Sistema tipográfico

| Rol | Fuente | Origen | Pesos |
| --- | --- | --- | --- |
| Display | Anton | Google Fonts (`next/font/google`) | 400 |
| Texto y UI | Switzer | Fontshare, self-host con `next/font/local` | 400, 500, 600 (variable) |
| Labels y números | Roboto Mono | Google Fonts | 400, 500 |

Escala (fluida con `clamp`):

| Token | Fuente | Tamaño | Line-height | Tracking | Uso |
| --- | --- | --- | --- | --- | --- |
| `display-xxl` | Anton, MAYÚS | clamp(4.5rem, 15vw, 18rem) | 0.85 | -0.02em | Titular del hero y "HABLEMOS" |
| `display-xl` | Anton, MAYÚS | clamp(3.5rem, 10vw, 11rem) | 0.88 | -0.015em | Títulos de sección |
| `display-l` | Anton, MAYÚS | clamp(2.5rem, 6vw, 6rem) | 0.9 | -0.01em | Nombres de proyecto, pasos, menú mobile |
| `heading` | Switzer 600 | clamp(1.5rem, 2.4vw, 2.25rem) | 1.1 | -0.01em | Subtítulos, filas de servicios |
| `body-l` | Switzer 400 | clamp(1.125rem, 1.4vw, 1.375rem) | 1.45 | 0 | Manifiesto y bajadas |
| `body` | Switzer 400 | 1rem | 1.6 | 0 | Texto corriente |
| `label` | Roboto Mono 500, MAYÚS | 0.75rem | 1.3 | 0.08em | Nav, metadata, `[ SCROLL ]`, contadores |
| `button` | Switzer 600, MAYÚS | 0.875rem | 1 | 0.04em | Botones |

Reglas: Anton nunca baja de 2.5rem ni va en párrafos. Texto máx. 60ch. Contadores con `tabular-nums`. Titular del hero máx. 3 líneas en mobile y 2 en desktop.

## 4. Grilla, espaciado y breakpoints

| Breakpoint | Ancho | Columnas | Margen lateral | Gutter |
| --- | --- | --- | --- | --- |
| base | 0–767 px | 4 | 16 px | 12 px |
| `md` | 768–1023 px | 8 | 32 px | 16 px |
| `lg` | 1024–1279 px | 12 | 40 px | 20 px |
| `xl` | 1280–1535 px | 12 | 48 px | 24 px |
| `2xl` | 1536 px+ | 12 | 48 px, contenido máx. 1680 px | 24 px |

- Grilla visible: `div` fijo detrás del contenido con las mismas columnas, `border-left` 1 px en `grid-line`. Parallax leve (y −5%) en el hero, quieta en el resto.
- Espaciado base 4 px: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 192.
- Padding vertical de sección: `clamp(96px, 14vw, 192px)`. Título a contenido: 48 px mobile, 96 px desktop. Label a título: 16 px.
- Header: 64 px mobile, 80 px desktop.
- Pantalla completa con `100svh`, nunca `100vh`.

## 5. Mapa del sitio

Una sola página, 10 bloques, alternando naranja y negro. Copy entre comillas es provisorio.

1. **Loader** (solo primera visita). Fondo naranja, mascota mono centrada parpadeando, contador mono 000 a 100 abajo a la derecha.
2. **Header fijo.** Izquierda: mascota chica + wordmark "TATO" en Anton. Centro (desktop): nav mono `■ TRABAJOS ■ PROCESO ■ SOBRE MÍ`. Derecha: botón "ESCRIBIME" a WhatsApp. Mobile: mascota + botón de menú.
3. **Hero** (naranja, `100svh`). Label `[ LANDINGS DELUXE PARA NEGOCIOS DE ACÁ ]`. Titular `display-xxl` en 2 líneas: "TU EMPRENDIMIENTO, TU PÁGINA." Bajada "Llamativa y accesible." en `body-l`. `[ SCROLL ]` a la izquierda y flecha gigante a la derecha. Grilla visible.
4. **Propuesta** (negro). Título `display-xl` + manifiesto que se "enciende" palabra por palabra al scrollear. 3 pilares con número mono: 01 Deluxe, 02 Precio accesible, 03 Pago único.
5. **Trabajos** (negro, momento WebGL). Label `■ TRABAJOS` + contador `01/02`. Anillo 3D que gira con el scroll (sección pineada). Cada proyecto aporta 5 capturas (hero, 3 secciones, versión mobile); las cards se agrupan por proyecto y el nombre cambia al pasar de grupo. Abajo: nombre en `display-l` + rubro en mono + botón "VER EN VIVO ↗" (nueva pestaña).
6. **Qué incluye** (naranja). Filas a todo el ancho con línea divisoria: diseño a medida, animaciones, mobile first, SEO básico, dominio y hosting, entrega en X días. Cierra con "El precio lo charlamos por WhatsApp" + botón.
7. **Proceso** (negro). 4 pasos en scroll horizontal pineado: 01 Charlamos, 02 Diseño, 03 Desarrollo, 04 Online. Número gigante naranja, título, 2 líneas.
8. **Sobre mí + marquee** (naranja). Marquee con rubros y palabras clave separadas por ■. Debajo, dos columnas en desktop (apiladas en mobile):
    - Izquierda: mascota grande en color, `position: sticky` mientras scrollea la derecha.
    - Derecha: label `■ SOBRE MÍ`, título `display-xl`, bio de 3 a 4 líneas en `body-l` (incluye una línea sobre estudios), grilla de stack y firma "Tato, by Santino Oliveto".
    - **Grilla de stack (`StackGrid`, `ul`/`li`):** celdas cuadradas alineadas a la grilla visible, 6 columnas desktop / 4 mobile, borde 1 px en `grid-line`. Cada celda: logo SVG monocromo de 40 px (Simple Icons, CC0, color por `currentColor`, negro) + nombre en `label` mono debajo. 12 logos.
    - Hover: la celda se llena de negro y el logo pasa a naranja, 0.3 s `expo.out`. Focus visible igual que el resto.
    - Entrada: fade + escala 0.9 → 1, stagger 0.03 en diagonal desde arriba a la izquierda, una vez (ScrollTrigger, top 80%). Reduced motion: sin stagger ni escala.
    - Logos `aria-hidden`; el nombre es el texto accesible.
    - Contenido de la bio (copy final pasa por Humanizer): Santino es Técnico en Programación de Computadoras (UNLZ, una línea); hace páginas web profesionales apoyado en IA (Claude), con una línea del estilo "uso IA para entregar más rápido, sin resignar calidad"; foco en frontend.
    - Grilla, 12 celdas en este orden (2 filas exactas de 6 en desktop, 3 de 4 en mobile): HTML, CSS, JavaScript, TypeScript, React, Astro, Next.js, Tailwind CSS, GSAP, GitHub, Cloudflare, Claude. Slugs de Simple Icons: `html5`, `css`, `javascript`, `typescript`, `react`, `astro`, `nextdotjs`, `tailwindcss`, `gsap`, `github`, `cloudflare`, `claude` (verificar que existan en la versión instalada; si falta alguno, usar el SVG oficial de la marca en monocromo).
9. **CTA final** (naranja, pantalla completa). "HABLEMOS" en `display-xxl`, mascota grande que guiña al hover, botón magnético "ESCRIBIME POR WHATSAPP".
10. **Footer** (negro, efecto cortina). Wordmark gigante "TATO" cortado por el borde, Instagram, mail, año, firma. Mascota mono.

## 6. Animaciones e interacciones

GSAP (ScrollTrigger y SplitText, gratis desde 3.13) + Lenis. Three.js con carga diferida. No usar Framer Motion.

Tokens:

| Token | Valor |
| --- | --- |
| `dur-fast` | 0.2 s (hover, focus) |
| `dur-base` | 0.4 s (UI, menús) |
| `dur-slow` | 0.8 s (entradas de texto) |
| `dur-xslow` | 1.2 s (loader, hero) |
| `ease-out` | `expo.out` = cubic-bezier(0.16, 1, 0.3, 1) |
| `ease-in-out` | `expo.inOut` = cubic-bezier(0.87, 0, 0.13, 1) |
| `ease-text` | `power4.out` |
| `ease-mascot` | `elastic.out(1, 0.5)` (solo mascota y botones magnéticos) |

| Elemento | Trigger | Animación | Duración / easing | Librería |
| --- | --- | --- | --- | --- |
| Scroll global | Siempre (desktop) | Scroll suave sincronizado con ScrollTrigger vía `gsap.ticker` | `lerp: 0.1` | Lenis |
| Loader | Primera carga (flag en `sessionStorage`) | Contador 000→100 atado a la carga real de fuentes e imágenes del hero; mascota parpadea y guiña; al terminar, el panel sube con `clip-path` | Contador máx. 1.2 s; salida 0.8 s `expo.inOut`; total < 1.5 s | GSAP timeline (Lenis detenido) |
| Titular hero | Fin del loader | Líneas con SplitText, `yPercent: 110` → 0 dentro de máscara | 1.0 s `power4.out`, stagger 0.08 | SplitText |
| Labels y flecha del hero | Después del titular | Fade + y 12 px | 0.6 s `expo.out`, delay 0.3 | GSAP |
| Hero al scrollear | Scrub | Titular sube 20% y escala a 0.92; grilla en parallax | `scrub: 0.6` | ScrollTrigger |
| Cambio de sección | Entrada de sección | `clip-path: inset(100% 0 0 0)` → `inset(0)`; header cambia de color según `data-theme` | `scrub: true`, primer 40% de la sección | ScrollTrigger |
| Títulos de sección | top 80% | Líneas desde abajo con máscara | 0.8 s `power4.out`, stagger 0.06, una vez | SplitText + ScrollTrigger |
| Manifiesto | Scrub | Cada palabra de opacidad 0.15 a 1 | `scrub: 0.5`, recorrido 150% | SplitText + ScrollTrigger |
| Anillo de trabajos | Sección pineada 300vh + drag | Anillo rota 360° en Y; card al frente se ilumina; nombre cambia con roll vertical | Inercia `lerp 0.08`; nombre 0.5 s `expo.out` | Three.js + ScrollTrigger |
| Proceso | Sección pineada | Paneles se desplazan en X; números cuentan desde 00 | `scrub: 1`; contador 0.6 s | ScrollTrigger |
| Marquee | Siempre | Loop; velocidad y sentido según scroll | Base 40 s por vuelta | GSAP + `lenis.velocity` |
| Footer | Final | Efecto cortina | `position: sticky` | CSS |

Microinteracciones:

| Elemento | Trigger | Comportamiento | Duración / easing |
| --- | --- | --- | --- |
| Cursor custom (solo mouse) | Movimiento | Punto 12 px, `mix-blend-mode: difference`, `lerp 0.15`. Sobre cards 88 px con "VER"; sobre CTA, "DALE" | 0.4 s `expo.out` |
| Botones primarios | Hover | Magnético hasta 12 px; flecha sale por la derecha y entra por la izquierda | 0.4 s `expo.out`; salida `elastic.out` |
| Links de nav | Hover | Text roll | 0.4 s `expo.out` |
| Links de texto | Hover | Subrayado `scaleX` 0→1 desde la izquierda | 0.3 s `expo.out` |
| Mascota en header | Mouse | Pupilas siguen al cursor (máx. ±14 unidades) y la cabeza se inclina ±4°; parpadeo cada 3 a 6 s; guiño ocasional (solo `#lid-right`) | Pupilas `lerp 0.2`; parpadeo 0.12 s; guiño 0.35 s |
| Mascota en CTA | Hover del botón | Guiño + rebote leve (escala 1.06) | 0.5 s `elastic.out` |
| Header | Dirección del scroll | Se esconde bajando, vuelve subiendo (pasado el hero) | 0.4 s `expo.out` |
| Cards (fallback DOM) | Hover | Tilt máx. 6° + imagen 1.05 | 0.6 s `expo.out` |

## 7. Componentes clave y estados

Foco visible global: contorno 2 px, offset 4 px, negro sobre naranja y naranja sobre negro, solo `:focus-visible`.

| Componente | Variantes | Estados |
| --- | --- | --- |
| `ButtonWhatsApp` | Primario (naranja/negro) sobre negro; Invertido (negro/naranja) sobre naranja; Flotante mobile (círculo 56 px) | Reposo · Hover (invierte + magnético + flecha) · Focus · Presionado (0.97) · Flotante oculto en hero y CTA final |
| `Header` | Desktop, Mobile | Transparente sobre hero · Sólido según `data-theme` · Oculto al bajar · Menú abierto |
| `NavLink` | Header, menú mobile (`display-l`) | Reposo (□) · Hover (text roll) · Sección activa (■) · Focus |
| `MenuMobile` | Pantalla completa naranja | Cerrado · Abriendo (`clip-path` 0.6 s + stagger 0.05) · Abierto (scroll bloqueado, foco atrapado, Esc cierra) · Cerrando |
| `Mascot` | Header 40 px, Loader 160 px, CTA 40vw máx. 480 px; color sobre naranja, mono sobre negro y en loader/favicon/footer | Idle (respira 1→1.02, 3 s) · Siguiendo cursor · Parpadeo · Guiño · Estática (reduced motion) |
| `Loader` | Única | Contando · Saliendo · Salteado (visita repetida o reduced motion) |
| `ProjectRing` (WebGL) | Desktop/tablet capaces | Cargando (placeholder estático) · Activo · Card al frente · Arrastrando · Pausado fuera de pantalla |
| `ProjectCarousel` (DOM) | Mobile, sin WebGL o reduced motion | Reposo · Swipe con scroll-snap · Card activa · Tilt (solo mouse) · Botones anterior/siguiente |
| `ProjectCard` | Anillo y carrusel | Reposo · Hover ("VER", imagen 1.05) · Focus · Link externo (↗ + texto oculto "se abre en otra pestaña") |
| `ServiceRow` | Única | Reposo · Hover (grafito entra desde la izquierda + flecha) · Focus |
| `ProcessPanel` | Horizontal (desktop), apilado (mobile) | Fuera · Activo · Pasado |
| `Marquee` | Una o dos filas | Corriendo · Acelerado · Pausado en hover · Estático |
| `Cursor` | Punto, Label | Default · Link (24 px) · Card (88 px, "VER") · CTA ("DALE") · Oculto (touch, teclado, fuera) |
| `StackGrid` | Desktop 6 col, mobile 4 col | Oculto (antes de entrar) · Entrando (stagger) · Reposo · Hover/Focus (celda negra, logo naranja) |
| `SectionLabel` | `■ TEXTO`, `[ TEXTO ]` | Entra con fade |

## 8. Mobile

| Tema | Desktop | Mobile (< 768 px) |
| --- | --- | --- |
| Scroll | Lenis | Nativo |
| Loader | Hasta 1.5 s | Hasta 1 s |
| Hero | 2 líneas, parallax | 3 líneas, sin parallax |
| Trabajos | Anillo WebGL pineado | Carrusel DOM con `scroll-snap`, card 85% del ancho, puntos de progreso |
| Proceso | Horizontal pineado | Paneles apilados |
| Pinning | Hero, Trabajos, Proceso | Ninguno |
| Cursor custom | Sí | No |
| Mascota | Pupilas siguen al mouse | Respiración, parpadeo y guiño cada 6 a 10 s; guiño al tocar el CTA |
| Navegación | Nav en fila | Menú pantalla completa |
| WhatsApp | Header y CTA | + botón flotante 56 px con `safe-area-inset-bottom` |

Áreas táctiles mín. 44 × 44 px. Nada depende de hover. Probar en Safari iOS y Chrome Android reales.

## 9. Performance y accesibilidad

Objetivo: Lighthouse 90+ en mobile con animaciones activas.

| Métrica | Objetivo (celu medio, 4G) |
| --- | --- |
| LCP | < 2.5 s (el titular es el LCP) |
| CLS | < 0.05 |
| INP | < 200 ms |
| JS inicial | ~210 KB gzip (sin Three.js). Ver `docs/decisiones.md` |
| Fuentes | < 120 KB, subset latino |
| Mascota | SVG inline, ~40 KB (20 KB gzip) cada uno |

Performance:

- `output: 'export'`, deploy a GitHub Pages con GitHub Actions. Sin dominio, el sitio vive en `/<repo>`: configurar `basePath` y `assetPrefix`.
- Todo el contenido en el HTML; el loader lo tapa, no lo reemplaza.
- Three.js con `next/dynamic` a 1 pantalla de distancia; render loop pausado fuera de pantalla.
- WebGL solo si hay soporte, `hardwareConcurrency` ≥ 4 y sin `saveData`; si no, carrusel DOM.
- Animar solo `transform`, `opacity`, `clip-path`. `will-change` solo durante la animación.
- GitHub Pages no optimiza imágenes: optimizar en build con sharp (AVIF/WebP) y `images.unoptimized: true`. Sin video.
- `next/font` con `display: swap`; precargar solo Anton.
- Animaciones con `gsap.matchMedia()` y limpieza al desmontar.

Accesibilidad:

- Un solo `h1`, `header`/`main`/`section` con `aria-labelledby`/`footer`, `lang="es-AR"`.
- Link "Saltar al contenido".
- SplitText: contenedor con `aria-label` del texto completo, fragmentos `aria-hidden`.
- Mascota `aria-hidden`; link del header `aria-label="Tato, inicio"`.
- Carrusel navegable con teclado y `aria-live="polite"`.
- Botones de WhatsApp con texto claro y aviso de nueva pestaña.

`prefers-reduced-motion: reduce`:

| Elemento | Qué pasa |
| --- | --- |
| Lenis | Apagado |
| Loader | No aparece |
| Entradas de texto | Fade 0.2 s sin desplazamiento |
| Pinning y scrub | Desactivados |
| Manifiesto | Texto completo visible |
| Trabajos | Carrusel DOM con botones |
| Marquee | Estático |
| Mascota | Estática |
| Cursor custom | Desactivado |
| Magnético y tilt | Desactivados |

## 10. Referencias

| Decisión | Referencia |
| --- | --- |
| Fondo naranja con texto negro, grilla visible, labels mono con ■ y corchetes, flecha gigante, Lenis | https://acronym.lol/ |
| Titular condensado gigante, carrusel de proyectos como "portadas" | https://bessinski.com/ |
| Naranja sobre fotos, bloques de color plano, metadata mono | https://www.instituteforpostnaturalstudies.org/ |
| Mascota como logo vivo, crema cálido sobre negro | https://labs.griflan.com/ |
| Loader con contador y scroll bloqueado, anillo 3D por scroll | https://premotio.com/ |
| Titular pineado con capas a distinta profundidad | https://leonardo.ai/ |
