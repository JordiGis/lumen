# Lumen — Informe Fase 3

## Qué está hecho y en qué archivos

- **`js/main.js`** — Implementada la **tipografía cinética** del titular
  (`[data-kinetic]`) mediante `initKineticTitle()`:
  - Divide el texto del `<h1>` en un `<span class="kinetic-letter">` por
    carácter al cargar (script `defer`, antes del primer pintado útil).
  - **Accesibilidad**: el texto completo queda como `aria-label` del `<h1>`
    y cada letra lleva `aria-hidden="true"` (lectores de pantalla leen
    "LUMEN" una sola vez, no letra a letra).
  - Cada letra recibe el índice `--i` vía `style.setProperty("--i", n)`,
    que styles.css usa para el escalonamiento del delay (`calc`).
  - Los espacios (si los hubiera) se mantienen como texto plano, sin animar.
  - `prefers-reduced-motion`: el titular **no se divide**; se muestra el
    texto completo directamente, sin animación.
  - La aurora (Fase 2) no se toca: sigue con su bucle rAF, IntersectionObserver
    y fotograma estático intactos.
- **`css/styles.css`** — Nuevo bloque "Tipografía cinética (Fase 3)":
  - `.kinetic-letter`: `inline-block`, estado inicial `opacity:0` +
    `translateY(0.45em)`, y `animation: kinetic-in 0.75s forwards` con
    `animation-delay: calc(0.12s + var(--i) * 0.07s)` → entrada escalonada.
  - `@keyframes kinetic-in`: solo `opacity` y `transform` (compositor,
    60fps, sin layout/reflow).
  - `@media (prefers-reduced-motion: reduce)`: neutraliza la animación
    (doble seguro; el JS ya no divide el texto en ese caso).
  - Sin clases de animación añadidas a otras secciones (preparado para
    la Fase 4 de scroll reveal/parallax).
- **`index.html`** — Sin cambios. El `<h1>LUMEN</h1>` conserva `data-kinetic`
  y sirve de fallback si JavaScript está desactivado.

## Cómo comprobarlo

```bash
open experiments/lumen/index.html
# o
cd experiments/lumen && python3 -m http.server 8000
```

Verificación hecha:
- `node --check js/main.js` → OK, sin errores de sintaxis.
- Cero recursos externos (sin CDN, fuentes, imágenes remotas).
- **Chrome headless** (`--dump-dom`) → el DOM final contiene los 5 spans
  `L U M E N` con `aria-hidden="true"` e índices `--i: 0..4`, y el `<h1>`
  con `aria-label="LUMEN"`.
- **Chrome headless con `--force-prefers-reduced-motion`** → 0 spans; el
  `<h1>` conserva el texto completo "LUMEN".
- Consola: `[Lumen] Fase 3 cargada: aurora + tipografía cinética.` sin
  errores de página (la aurora sigue arrancando con su DPR y tamaño).

## Decisiones tomadas

- **División en JS, no en HTML**: el HTML fuente queda limpio (`<h1>LUMEN</h1>`)
  y funciona como fallback sin JavaScript.
- **`aria-label` + `aria-hidden` por letra**: patrón estándar para texto
  fragmentado; mantiene la semántica del `<h1>` intacta.
- **Delay vía custom property `--i` + `calc`**: el JS solo asigna un índice;
  toda la coreografía vive en CSS (fácil de ajustar: 0.12s base + 0.07s/letra).
- **`inline-block` en las letras**: permite `transform` (que no aplica a
  inline puros) sin alterar el flujo del texto ni el `letter-spacing` heredado.
- **Animación CSS con `forwards`**, sin clase activadora ni truco de reflow:
  el script `defer` corre antes del primer paint, así que las letras empiezan
  ocultas y escalonan su entrada de forma natural.
- **Fallback de movimiento reducido en dos capas**: JS (no divide) + CSS
  (`animation: none`), por si el estado de motion cambia en runtime.

## Siguiente paso concreto (Fase 4)

Implementar **scroll reveal + parallax suave**:
- `IntersectionObserver` que añade `.is-visible` a elementos `[data-reveal]`
  (manifiesto, tarjetas, pasos, contacto) con transiciones transform/opacity
  y delays escalonados.
- Parallax suave de capas según el scroll (solo `transform`, rAF + lerp,
  pausado fuera de pantalla y desactivado con `prefers-reduced-motion`).
- Añadir `data-reveal` al HTML de las secciones (no al hero ni al header).
- No tocar la aurora ni la tipografía cinética; ambas siguen funcionando.
---

## Actualización bucle de fases — Fase 1 (scroll reveal: atributos HTML)

- **`index.html`**: añadidos 12 atributos `data-reveal` (manifiesto ×3,
  tarjetas ×3, pasos ×3, contacto ×3). Hero y header sin marcar.
- Sin cambios visuales todavía: el CSS que consume `data-reveal` llega en la
  siguiente fase del bucle.
- Comprobado: Chrome headless `--dump-dom` muestra los 12 atributos; consola
  sin errores; `node --check` OK; sin recursos externos.
- Estado detallado en `.v-loop/ESTADO.md`; resumen en `.v-loop/fases/01.hecha.md`.

---

## Actualización bucle de fases — Fase 2 (scroll reveal: estilos CSS)

- **`index.html`**: script inline en `<head>` que añade la clase `js` a
  `<html>` (gate para el fallback sin JavaScript).
- **`css/styles.css`**: bloque "Scroll reveal (Fase 2)": estado inicial
  `html.js [data-reveal]` (`opacity: 0` + `translateY(1.75rem)`),
  `.is-visible` con transición solo de `opacity`/`transform`, delays
  escalonados por grupo vía `nth-child`, y bloque
  `prefers-reduced-motion` que neutraliza todo.
- Comprobado: Chrome headless con estilos computados (oculto → visible con
  transición; delays correctos; reduced motion estático); `node --check` OK;
  sin recursos externos; aurora y cinética intactas.
- Estado detallado en `.v-loop/ESTADO.md`; resumen en `.v-loop/fases/02.hecha.md`.
- Siguiente: Fase 3 — `initReveal()` con IntersectionObserver en `js/main.js`.

---

## Actualización bucle de fases — Fase 3 (scroll reveal: IntersectionObserver)

- **`js/main.js`**: nueva función `initReveal()` integrada en el arranque
  (antes del guard del canvas, sin tocar aurora ni `initKineticTitle`):
  - `IntersectionObserver` con `rootMargin: '0px 0px -10% 0px'`, `threshold: 0`:
    añade `.is-visible` a cada `[data-reveal]` al entrar en viewport y hace
    `unobserve` (revelado una sola vez; estable al subir/bajar).
  - `prefers-reduced-motion: reduce` → marca los 12 bloques visibles sin
    observar (contenido estático y completo).
  - Sin soporte de IntersectionObserver → fallback: todo visible (nunca
    contenido oculto).
  - Mensaje de consola actualizado: `[Lumen] Fase 4 cargada: aurora +
    tipografía cinética + scroll reveal.`
- Comprobado (Chrome headless vía CDP, scroll real por pasos):
  - Scroll completo: **12/12** `[data-reveal]` con `.is-visible`; al volver
    arriba siguen revelados (12/12).
  - `--force-prefers-reduced-motion`: **12/12** visibles sin scroll.
  - 0 errores/exceptions de consola en ambos modos.
  - Aurora y cinética intactas: 5 `kinetic-letter`, `aria-label="LUMEN"`,
    canvas 500×713 (DPR 2 en 360px).
  - Sin scroll horizontal en 360px ni 1440px; `node --check` OK; cero
    recursos externos.
- Estado detallado en `.v-loop/ESTADO.md`; resumen en `.v-loop/fases/03.hecha.md`.
- Siguiente: Fase 4 — parallax suave de capas (`data-parallax`, bucle rAF +
  lerp compartido, pausa por IntersectionObserver, desactivar con reduced-motion).

### Prompt de retomada (Fase 4 — parallax)

```text
Retoma el proyecto Lumen en experiments/lumen/. Lee .v-loop/PLAN.md,
.v-loop/ESTADO.md y experiments/lumen/REPORT.md. No pidas confirmación.

ESTADO: Fases 1–3 del bucle hechas (data-reveal en HTML ×12; estilos de
reveal en CSS con gate js y delays por nth-child; initReveal() con
IntersectionObserver en js/main.js — 12/12 revelados con scroll real,
reduced-motion estático, sin errores de consola). Pendiente: parallax y
verificación integral.

TAREA (Fase 4 del bucle): parallax suave de capas decorativas:
- Marcar 2–3 capas con data-parallax (factor, p. ej. data-parallax="0.15")
  en index.html (detalle del manifiesto o de las tarjetas; nada del hero).
- js/main.js: único bucle rAF compartido con lerp que aplica
  transform: translate3d según scroll; pausa con IntersectionObserver cuando
  no hay capas en pantalla; desactivar por completo con prefers-reduced-motion.
- CSS: evitar desbordes horizontales (overflow ya gestionado).
- No tocar aurora, initKineticTitle ni initReveal.
Verificar: node --check, Chrome headless (scroll → transform aplicado; bucle
pausado fuera de pantalla; reduced-motion sin desplazamiento; 360/1440px sin
scroll horizontal). Al terminar: actualizar REPORT.md, .v-loop/ESTADO.md y
crear .v-loop/fases/04.hecha.md.

RESTRICCIONES: vanilla, cero recursos externos, responsive 360–1440px sin
scroll horizontal, animaciones solo transform/opacity, reduced-motion,
accesible, comentarios en español.
```

---

## Actualización bucle de fases — Fase 4 (parallax suave de capas)

- **`index.html`**: los 3 SVG de las tarjetas (`.card__visual`, decorativos,
  dentro de contenedores `aria-hidden`) llevan `data-parallax` con factor
  (0.04 anillos, 0.05 barras, 0.06 resplandor). Nada del hero ni del header;
  los `data-reveal` existentes no se tocan (el parallax y el reveal no se
  solapan en el mismo elemento).
- **`css/styles.css`**:
  - `.card__visual { overflow: hidden; }` → la deriva del SVG queda recortada
    dentro del marco de la tarjeta (no invade el cuerpo de la tarjeta).
  - Bloque "Parallax de capas (Fase 4)": `html.js [data-parallax]` con
    `will-change: transform` (capa de compositor solo con JS, mismo patrón
    que el gate del reveal).
  - **Fix preexistente detectado en esta verificación**: a 360px la nav de la
    cabecera llegaba a ~446px (desborde de 86px, defecto de la Fase 1, ajeno
    al parallax). Media query `max-width: 479px` → `.site-header` pasa a dos
    filas (`flex-wrap: wrap`). Se corrige ahora porque el criterio de
    aceptación de esta fase exige 0 scroll horizontal en 360–1440px.
- **`js/main.js`**: nueva `initParallax()` integrada tras `initReveal()`
  (aurora y cinética intactas):
  - Único bucle rAF compartido + lerp (0.1); solo `transform: translate3d`
    (vertical). Objetivo = (centro de layout de la capa − centro del viewport)
    × factor; los rects se leen restando el transform propio (el cálculo no
    se acopla al parallax ni al reveal del padre).
  - Pausa con IntersectionObserver (`rootMargin: 150px`) cuando ninguna capa
    está en pantalla; al entrar, la capa salta a su desplazamiento correcto
    (sin deslizamiento raro). El bucle solo para si NINGUNA capa queda
    visible (se comprueban todas las capas, no solo las entries del callback).
  - `prefers-reduced-motion` o sin soporte de IntersectionObserver →
    parallax desactivado por completo (sin transform, sin observer).
  - Mensaje de consola: `[Lumen] Fase 4 cargada: aurora + tipografía cinética
    + scroll reveal + parallax.`
- Comprobado (Chrome headless vía CDP, scroll real):
  - En el hero: transform vacío (capas fuera) y bucle rAF activo por la
    aurora (60fps). En proyectos: `translate3d(0px, ~10px, 0px)` (solo
    vertical), rAF activo (21 frames/350ms, la aurora ya está parada), y el
    valor cambia al seguir scrolleando (lerp). En el footer: rAF pausado
    (0 frames/400ms) y transform congelado.
  - Reduced motion (1440px): los 3 SVG sin transform tras recorrer la página;
    12/12 `[data-reveal]` visibles; 0 errores de consola.
  - Regresiones: 12/12 reveal (scroll en pasos), 5 `kinetic-letter`, canvas
    de aurora dimensionado y animando.
  - Sin scroll horizontal: `scrollWidth − innerWidth = 0` en 360px y 1440px;
    `window.scrollX` no se mueve al intentar desplazarse horizontalmente.
  - `node --check js/main.js` OK; cero recursos externos.
- Estado detallado en `.v-loop/ESTADO.md`; resumen en `.v-loop/fases/04.hecha.md`.
- Siguiente: Fase 5 — verificación integral y cierre.

### Prompt de retomada (Fase 5 — verificación integral y cierre)

```text
Retoma el proyecto Lumen en experiments/lumen/. Lee .v-loop/PLAN.md,
.v-loop/ESTADO.md y experiments/lumen/REPORT.md. No pidas confirmación.

ESTADO: Fases 1–4 del bucle hechas y comprobadas (data-reveal ×12 con
IntersectionObserver; parallax de los 3 SVG de tarjetas con bucle rAF + lerp
compartido, pausa por IntersectionObserver y desactivación con
reduced-motion; fix del desborde de la cabecera a 360px con flex-wrap;
12/12 reveal, 0 scroll horizontal en 360/1440, 0 errores de consola,
aurora y cinética intactas). Pendiente: solo la verificación integral y cierre.

TAREA (Fase 5 del bucle): verificación integral y cierre:
- Revisión final de la página completa (aurora + cinética + reveal + parallax
  conviviendo); node --check; grep de recursos externos (http/CDN).
- Responsive real 360–1440px sin scroll horizontal (scrollWidth y scrollX);
  teclado/foco visibles (skip-link, nav, botones, mailto); contraste.
- Chrome headless: reveal 12/12 con scroll en pasos; reduced-motion estático;
  parallax activo en proyectos y pausado fuera de pantalla; 0 errores/exceptions.
- Correcciones menores solo si la verificación detecta algo (no ampliar
  alcance: nada de fases nuevas del proyecto).
- Actualizar experiments/lumen/REPORT.md (hecho, cómo comprobarlo, decisiones)
  y preparar el prompt de retomada de la siguiente fase del proyecto
  (cursor de luz / microinteracciones según AGENTS.md).
- Actualizar .v-loop/ESTADO.md y crear .v-loop/fases/05.hecha.md si se termina.

RESTRICCIONES: vanilla, cero recursos externos, responsive 360–1440px sin
scroll horizontal, animaciones solo transform/opacity, reduced-motion,
accesible, comentarios en español, sin código muerto ni errores de consola.
```

---

## Actualización bucle de fases — Fase 5 (verificación integral y cierre)

- **Sin cambios de código en `index.html`, `css/styles.css` ni `js/main.js`**:
  la verificación integral no detectó ningún defecto que corregir. Las Fases
  1–4 conviven sin regresiones (aurora, cinética, reveal y parallax).
- **`README.md` (nuevo)**: añadido el archivo que figura en el árbol del plan
  pero no existía (cómo abrir la página, qué incluye, estructura de archivos).
- Verificación integral (Chrome headless vía CDP, 22/22 checks, 0 fallos):
  - **Modo normal 1440px**: 12 `data-reveal` + 3 `data-parallax`; 5 letras
    cinéticas con `aria-label="LUMEN"`; canvas 1440×900; rAF activo en el hero
    (aurora, 24 frames/400ms) y sin transform de parallax; en proyectos el
    transform es `translate3d` vertical que cambia al scrollear (lerp) con
    rAF activo; en el footer ambos bucles pausados (0 frames/400ms) y
    transform congelado; reveal 12/12 con scroll en pasos de 400px;
    `scrollWidth − innerWidth = 0` y `scrollX = 0`.
  - **Teclado/accesibilidad**: el primer Tab enfoca el skip-link visible
    (`left: 16px`) con outline `2px solid`; sin anchors rotos; mailto y tel
    presentes; contraste de la paleta (tinta ~17:1, muted ~6.5:1 sobre fondo).
  - **Reduced-motion (1440px)**: 12/12 visibles sin scroll; titular sin
    dividir; parallax desactivado (sin transform); 0 errores/exceptions.
  - **360px**: sin scroll horizontal; reveal 12/12 con scroll en pasos.
  - `node --check js/main.js` OK; grep de `http://`/CDN en html/css/js: cero
    recursos externos; consola con 0 errores en los tres modos.
- Nota: un salto directo al final de la página deja los bloques intermedios
  sin revelar hasta que se vuelve a subir (comportamiento esperado del
  reveal-on-scroll; al subir se revelan y permanecen visibles).

### Prompt de retomada — Fase siguiente del proyecto (cursor de luz / microinteracciones)

```text
Retoma el proyecto Lumen en experiments/lumen/. Lee PLAN.md (raíz y
.v-loop/PLAN.md), REPORT.md, .v-loop/ESTADO.md y AGENTS.md para recuperar
el contexto. No pidas confirmación.

ESTADO ACTUAL (bucle de 5 fases terminado y verificado; el proyecto sigue
con fases futuras pendientes):
- index.html: estructura semántica completa; titular cinético (letras con
  aria-label="LUMEN" y aria-hidden por letra); 12 bloques [data-reveal];
  3 SVG de tarjetas con data-parallax (factores 0.04/0.05/0.06).
- css/styles.css: paleta oscura con acentos cálidos (:root), tipografía del
  sistema, responsive 360–1440px, foco visible, overflow-x hidden; entrada
  cinética escalonada; reveal con gate js y delays por nth-child; parallax
  con will-change bajo html.js; .card__visual con overflow hidden; cabecera
  con flex-wrap bajo 480px.
- js/main.js: aurora generativa (blobs aditivos, puntero, pausa por IO,
  fotograma estático, DPR ≤ 2, resize con debounce) + initKineticTitle +
  initReveal (IO añade .is-visible una sola vez) + initParallax (bucle rAF
  único compartido con lerp, solo translate3d vertical, pausa por IO con
  rootMargin 150px, desactivado con reduced-motion o sin soporte de IO).
  Verificado con node --check y Chrome headless (CDP): 22/22 checks —
  reveal 12/12, parallax activo/pausado correcto, reduced-motion estático,
  skip-link y foco por teclado, 0 errores de consola, 0 scroll horizontal
  en 360/1440px. README.md añadido (cierre de fase 5).

RESTRICCIONES (no negociables):
- HTML + CSS + JS vanilla. Sin frameworks, sin build, sin dependencias.
- Cero recursos externos: nada de CDN, fuentes remotas, imágenes/vídeos
  remotos. Todo offline (SVG, Canvas, CSS, gradientes, fuentes del sistema).
- Debe abrir con `open experiments/lumen/index.html` o `python3 -m http.server`.
- Responsive real 360–1440px, sin scroll horizontal.
- Animaciones solo con transform/opacity (60fps, sin provocar layout).
- Respetar prefers-reduced-motion (desactivar/atenuar).
- Accesible: HTML semántico, contraste, foco visible, aria-label, teclado.
- Código limpio y comentado en español, sin código muerto ni errores de consola.

TAREA DE ESTA FASE (cursor de luz / microinteracciones):
- Cursor de luz: orbe con halo que sigue al ratón con lerp; solo en
  dispositivos con puntero fino (media query pointer: fine); transform
  únicamente; desactivar con prefers-reduced-motion; sin interferir con la
  aurora del hero ni con el teclado.
- Microinteracciones: hover/focus/active en botones, enlaces y tarjetas
  (elevación, brillo, foco visible) solo con transform/opacity/box-shadow.
- No tocar la aurora, la tipografía cinética, el reveal ni el parallax;
  todo sigue funcionando (verificación de regresiones incluida).

AL TERMINAR:
- Verifica (node --check, sin recursos externos, Chrome headless con
  regresiones: reveal 12/12, parallax, reduced-motion, 0 errores).
- Actualiza REPORT.md con lo hecho y el siguiente paso.
- Déjame un nuevo prompt de retomada para la fase siguiente del proyecto
  (pulido responsive/accesibilidad o la que acuerdes) en este mismo formato.
```

---

# Lumen — Informe: cursor de luz global + scroll suave

## Qué se hizo y en qué archivos

### 1. Cursor de luz en toda la página (`js/main.js` + `css/styles.css`)

- **`js/main.js`** — Nueva función `initLightCursor()`:
  - Crea dinámicamente `<div class="light-cursor" aria-hidden="true">` con
    dos hijos: `.light-cursor__halo` (luz amplia radial) y
    `.light-cursor__dot` (núcleo cálido). Sin JS no existe el elemento.
  - **Solo puntero fino**: se crea únicamente si
    `matchMedia("(pointer: fine)")` coincide; los `pointermove` de tipo
    `touch`/pen se ignoran.
  - **Seguimiento con lerp** (`LERP = 0.14`) aplicado como único
    `transform: translate3d(x, y, 0)` sobre el contenedor (solo
    compositor; halo y núcleo son hijos estáticos centrados con márgenes
    negativos, así basta un transform por fotograma).
  - **Bucle rAF con parada automática**: al converger a <0.1px del
    puntero el bucle se detiene (0% CPU en reposo) y se reanuda en el
    siguiente `pointermove`. Primer movimiento: el orbe aparece
    directamente bajo el puntero (sin vuelo desde una esquina) y se funde
    con la clase `.is-active` (transición de `opacity`).
  - Se oculta (`mouseleave` del documento) y reaparece (`mouseenter`) para
    no dejar luz "huérfana".
  - `pointer-events: none` (CSS): nunca intercepta clics ni interfiere
    con la aurora del hero (que conserva su propio puntero y bucle) ni
    con el teclado (ninguna ruta de foco alterada).
  - `prefers-reduced-motion`: la función retorna sin crear nada (doble
    seguro: CSS también oculta `.light-cursor`).
- **`css/styles.css`** — Nuevo bloque "Cursor de luz (toda la página)":
  - `.light-cursor` (fixed, 0×0, `will-change: transform`,
    `transition: opacity .35s`), `__halo` (320px, gradiente radial ámbar/
    crema coherente con la paleta) y `__dot` (8px, `box-shadow` cálido).
  - `@media (prefers-reduced-motion: reduce) { .light-cursor { display: none; } }`.

### 2. Scroll suave hacia anclas (`css/styles.css`)

- `html { scroll-behavior: smooth; }` dentro de
  `@media (prefers-reduced-motion: no-preference)`: todos los anclajes
  internos ("Ver proyectos", nav Manifiesto/Proyectos/Enfoque/Contacto,
  marca → #hero) navegan con movimiento suave y easing del navegador;
  con reduced-motion el salto sigue siendo instantáneo.
- `html { scroll-padding-top: 5rem; }`: al saltar a un ancla la cabecera
  sticky (≈80px) ya no cubre el título de la sección.
- No hace falta JS ni tocar el HTML: los botones ya son `<a href="#...">`,
  por lo que el scroll suave aplica también a teclado (Enter en enlaces).

### 3. Sin cambios en `index.html`

- El orbe lo crea el JS (patrón gate: sin JS no hay elemento que ocultar).

## Cómo comprobarlo

```bash
open experiments/lumen/index.html
# o
cd experiments/lumen && python3 -m http.server 8000
```

- Mueve el ratón por cualquier parte de la página (no solo el hero): un
  orbe con halo cálido lo sigue con inercia; haz clic en "Ver proyectos"
  o en cualquier enlace de la nav: el scroll llega abajo con transición
  suave y el título de la sección queda visible bajo la cabecera.

## Verificación realizada

- `node --check js/main.js` OK; sin recursos externos (grep sin CDN/http).
- Chrome headless vía CDP — **19/19 checks, 0 fallos**:
  - Cursor de luz existe y funciona fuera del hero; activo tras mover el
    ratón; movido solo con `translate3d`; converge junto al puntero
    (lerp); `pointer-events: none`; `aria-hidden="true"`.
  - `scroll-behavior: smooth`; `scroll-padding-top: 80px`; clic en
    "Ver proyectos" navega 0→1452px con movimiento progresivo
    (mid=1182px a los 300ms, no salto instantáneo).
  - Regresiones: reveal 12/12, parallax con 3 transforms activos,
    0 errores de consola, 0 scroll horizontal a 360/1440px.
  - `prefers-reduced-motion`: sin cursor de luz, `scroll-behavior: auto`,
    reveal todo visible, titular sin dividir.

## Decisiones tomadas

- **CSS `scroll-behavior` en vez de scroll animado a mano**: nativo, sin
  JS, no secuestra la navegación (teclado, hash, foco del navegador), y
  se desactiva solo con reduced-motion. Menos riesgo que interceptar
  clics con `preventDefault`.
- **Orbe creado por JS, no en el HTML**: coherente con el patrón gate ya
  usado (sin JS no hay elemento decorativo); `aria-hidden` siempre.
- **Bucle rAF con parada por convergencia** (a diferencia de la aurora,
  que corre solo en el hero): el cursor vive en toda la página, así que
  no debe dejar un rAF permanente consumiendo CPU; se reanuda con cada
  movimiento.
- **Un solo transform** (contenedor) en vez de dos (halo+núcleo): el
  halo y el núcleo se mueven juntos; separar lerp por elemento sería un
  detalle estético menor con coste de fotogramas.

## Siguiente paso concreto

**Microinteracciones**: hover/focus/active en botones, enlaces y tarjetas
(elevación, brillo, foco visible) usando solo `transform/opacity/
box-shadow`, sin tocar aurora, cinética, reveal, parallax ni el cursor de
luz. Verificación de regresiones incluida (mismo procedimiento CDP).

### Prompt de retomada — Microinteracciones (copiar y pegar en la siguiente sesión)

```text
Retoma el proyecto Lumen en experiments/lumen/. Lee PLAN.md, REPORT.md
(y AGENTS.md si existe) para recuperar el contexto. No pidas confirmación.

ESTADO ACTUAL (cursor de luz global + scroll suave terminados y
verificados; 19/19 checks en Chrome headless CDP, 0 fallos):
- index.html: estructura semántica completa; titular cinético (letras con
  aria-label="LUMEN" y aria-hidden por letra); 12 bloques [data-reveal];
  3 SVG de tarjetas con data-parallax (factores 0.04/0.05/0.06). Sin
  cambios en esta fase (el cursor de luz lo crea el JS).
- css/styles.css: paleta oscura con acentos cálidos (:root), tipografía del
  sistema, responsive 360–1440px, foco visible, overflow-x hidden; entrada
  cinética escalonada; reveal con gate js y delays por nth-child; parallax
  con will-change bajo html.js; cabecera sticky con flex-wrap bajo 480px;
  NÚEVOS: bloque "Cursor de luz" (.light-cursor fixed 0x0 con
  will-change/transition opacity; __halo 320px radial; __dot 8px;
  display:none bajo reduced-motion) y html{scroll-behavior:smooth} bajo
  @media (prefers-reduced-motion: no-preference) + scroll-padding-top
  5rem para la cabecera sticky.
- js/main.js: aurora generativa del hero + initKineticTitle + initReveal
  (IO, una sola vez) + initParallax (rAF+lerp compartido, pausa por IO)
  + NUEVO initLightCursor(): orbe creado por JS solo con
  matchMedia("(pointer: fine)"), ignora pointerType != mouse, lerp 0.14,
  único translate3d en el contenedor, rAF que se detiene al converger
  (<0.1px) y se reanuda en pointermove, primer movimiento snap + clase
  .is-active (fade opacity), hide/show con mouseleave/enter del
  documento, pointer-events none, aria-hidden, nada con reduced-motion.
- Verificado: node --check; sin recursos externos; Chrome headless CDP
  19/19 (cursor fuera del hero activo/converge/solo transform;
  scroll-behavior smooth + padding 80px; clic "Ver proyectos" 0→1452 con
  mid progresivo; reveal 12/12; parallax 3 transforms; 0 errores;
  0 scroll horizontal 360/1440; reduced-motion sin cursor, scroll auto,
  reveal visible, titular intacto).

RESTRICCIONES (no negociables):
- HTML + CSS + JS vanilla. Sin frameworks, sin build, sin dependencias.
- Cero recursos externos: nada de CDN, fuentes remotas, imágenes/vídeos
  remotos. Todo offline (SVG, Canvas, CSS, gradientes, fuentes del sistema).
- Debe abrir con `open experiments/lumen/index.html` o `python3 -m http.server`.
- Responsive real 360–1440px, sin scroll horizontal.
- Animaciones solo con transform/opacity/box-shadow (60fps, sin provocar layout).
- Respetar prefers-reduced-motion (desactivar/atenuar).
- Accesible: HTML semántico, contraste, foco visible, aria-label, teclado.
- Código limpio y comentado en español, sin código muerto ni errores de consola.

TAREA DE ESTA FASE (microinteracciones):
- Hover/focus/active en botones (.btn), enlaces de la nav, tarjetas
  (.card) y pasos (.step): elevación sutil (translateY), brillo o
  Intensificación del acento, y foco visible coherente — todo solo con
  transform/opacity/box-shadow/filter.
- Las microinteracciones deben convivir con lo ya hecho: no tocar la
  aurora, la tipografía cinética, el reveal, el parallax, el cursor de
  luz ni el scroll suave; todo sigue funcionando.
- Ten en cuenta que .card__visual ya tiene overflow hidden y los
  [data-parallax] llevan transform propio del parallax: cualquier
  transform de hover en la tarjeta debe ir en el <li> .card (no en el
  SVG) para no pelear con el parallax.
- prefers-reduced-motion: desactivar/atenuar las microinteracciones.

AL TERMINAR:
- Verifica (node --check, sin recursos externos, Chrome headless CDP con
  regresiones: reveal 12/12, parallax, cursor de luz, scroll suave,
  reduced-motion, 0 errores, 0 scroll horizontal 360/1440).
- Actualiza REPORT.md con lo hecho y el siguiente paso.
- Déjame un nuevo prompt de retomada para la fase siguiente del proyecto
  (pulido responsive/accesibilidad o la que acuerdes) en este mismo formato.
```

---

# Lumen — Informe: verificación de usuario (cursor global, scroll suave, cabecera fija)

## Qué se hizo

Sesión de **ejecución y verificación** solicitada por el usuario: ejecutar el
proyecto y comprobar tres puntos concretos, implementando lo que faltara.
**Resultado: las tres funciones ya estaban implementadas y funcionan; no hubo
cambios de código.** Verificación con Chrome headless (CDP): **24/24 checks,
0 fallos** (modos normal 1440×900, reduced-motion y 360×740).

1. **Efecto del ratón en toda la web** — el cursor de luz global
   (`initLightCursor()` en js/main.js + bloque "Cursor de luz" en
   css/styles.css) sigue el puntero con lerp (inercia) en TODA la página, no
   solo en el hero. Comprobado fuera del hero: con el puntero en (380, 320)
   sobre Proyectos el orbe converge a `translate3d(380.2px, 320px, 0px)`.
   Nota: la aurora con blobs (canvas) sí es exclusiva del hero por diseño; el
   orbe global es la versión "que cubre toda la página". Solo se activa con
   puntero fino (ratón); en pantallas táctiles se desactiva a propósito.
2. **Bajar despacio al pulsar los botones** — `html { scroll-behavior: smooth }`
   (bajo `@media (prefers-reduced-motion: no-preference)`) +
   `scroll-padding-top: 5rem` para que la cabecera sticky no tape el título de
   la sección al llegar. Comprobado con clic real en "Ver proyectos":
   muestreo del scroll en 100ms → 0, 86, 776, 1130, 1274, 1340, 1364, 1365px
   (movimiento progresivo con easing del navegador, no salto instantáneo).
3. **Cabecera fija** — `.site-header { position: sticky; top: 0 }` con fondo
   translúcido + `backdrop-filter: blur(10px)`. Comprobado con scrollY=1325:
   `header.top=0` (queda fija arriba durante todo el scroll).

## Cómo comprobarlo

```bash
cd experiments/lumen && python3 -m http.server 8000
open http://localhost:8000
```

- Mueve el ratón por cualquier sección (no solo el hero): el orbe cálido lo
  sigue con inercia; se funde al entrar/salir de la ventana.
- Pulsa "Ver proyectos" o cualquier enlace de la nav: el scroll baja suave y
  el título de la sección queda visible bajo la cabecera.

## Verificación realizada (Chrome headless vía CDP, 24/24)

- **Normal 1440×900**: scroll-behavior smooth; scroll-padding-top 80px;
  cabecera sticky y fija arriba con scroll (scrollY=1325, top=0); orbe creado
  por JS, activo tras pointermove, convergente bajo el puntero,
  pointer-events:none, aria-hidden, y funcionando fuera del hero; parallax con
  3 capas con transform; clic real en "Ver proyectos" progresivo hasta 1365px
  (hash #proyectos); reveal 12/12 recorriendo la página; cinética intacta
  (5 kinetic-letter + aria-label="LUMEN"); 0 scroll horizontal; 0 errores de
  consola y 0 excepciones.
- **Reduced-motion**: sin cursor de luz; scroll-behavior auto (salto
  instantáneo); reveal 12/12 visible sin scroll; titular sin dividir (texto
  plano "LUMEN", 0 kinetic-letter). Nota de accesibilidad: el <h1> sin dividir
  no lleva aria-label (ese atributo solo se crea al fragmentar las letras en
  spans aria-hidden); el texto plano se lee correctamente.
- **360×740**: 0 scroll horizontal; reveal 12/12 con scroll en pasos.

## Decisiones tomadas

- **No se tocó el código**: todo lo pedido ya existía y funcionaba (coherente
  con el informe anterior "cursor de luz global + scroll suave"); la sesión
  fue de verificación independiente con CDP y clic/pointermove reales.
- El orbe global es sutil a propósito (halo de 320px, opacidad central 0.16)
  para no competir con la aurora del hero ni cansar la vista; si se quisiera
  más intensidad, sería un ajuste de CSS (opacidad/tamaño del halo), fase aparte.

## Siguiente paso concreto

**Microinteracciones** (fase pendiente según AGENTS.md): hover/focus/active en
botones, enlaces de la nav y tarjetas con transform/opacity/box-shadow. El
prompt de retomada correspondiente queda más arriba en este archivo (sección
"Prompt de retomada — Microinteracciones").

---

# Lumen — Informe: publicación en GitHub y despliegue con GitHub Pages

## Qué se hizo

Sesión de infraestructura (no de desarrollo del sitio): el repo se publicó
en `https://github.com/JordiGis/lumen` (rama `main`) y se preparó el
despliegue automático del sitio en GitHub Pages.

### Archivos

- **`.github/workflows/pages.yml`** (nuevo): workflow que en cada push a
  `main` (y bajo demanda manual) copia `index.html`, `css/` y `js/` de
  `experiments/lumen/` a `_site/` y lo publica con
  `actions/upload-pages-artifact` + `actions/deploy-pages`. Se eligió
  workflow en lugar de "deploy from branch" porque Pages solo sirve desde
  la raíz o `/docs`, y así no hay que duplicar el sitio.
- **`README.md`** (nuevo, raíz del repo): descripción del repo, enlace al
  sitio en vivo y cómo ejecutarlo en local.
- **`.gitignore`**: se añadió `benchmark-velocidad.txt` (archivo de prueba
  local, no debe publicarse).

### Cómo comprobarlo

- Actions: `gh run list --repo JordiGis/lumen` (workflow "Deploy to GitHub
  Pages" en verde).
- Sitio: <https://jordigis.github.io/lumen/> (index + `css/styles.css` +
  `js/main.js` cargan sin errores; las rutas son relativas, funcionan en
  cualquier subruta).
- Pages API: `gh api repos/JordiGis/lumen/pages --jq .html_url`.

## Decisiones tomadas

- **Estructura intacta**: el sitio sigue en `experiments/lumen/`; el
  workflow publica solo sus assets públicos (PLAN/README/REPORT del sitio
  no se sirven en el dominio público).
- **Rama `main`**: renombrada desde `master` para alinearse con la
  convención de GitHub (el repo remoto estaba vacío).
- Los cambios pendientes de la fase "cursor de luz global + scroll suave"
  se subieron en su propio commit, separado del commit de CI.

## Siguiente paso concreto

Ninguno obligatorio: el despliegue es automático en cada push a `main`.
La siguiente fase de desarrollo sigue siendo **Microinteracciones** (ver
prompt de retomada más arriba).

---

# Lumen — Informe: despliegue en GitHub Pages completado (fix del workflow)

## Qué se hizo

Sesión de infraestructura: el workflow `.github/workflows/pages.yml` ya
existía pero el primer despliegue había fallado. Se diagnosticó, se relanzó
y el sitio quedó **publicado y verificado**. El push a `main` funciona sin
errores (`git push origin main` → `Everything up-to-date`).

### Diagnóstico de los fallos

1. **Primer run (push)**: `actions/configure-pages@v5` falló con
   `Not Found` — Pages aún no estaba activado con "build using GitHub
   Actions" en ese momento. Desde entonces el repo sí tiene Pages habilitado
   (`gh api repos/JordiGis/lumen/pages` → `build_type: "workflow"`).
2. **Rerun del job fallido**: `actions/deploy-pages@v4` falló con
   `No artifacts named "github-pages" were found` — problema transitorio de
   propagación del índice de artefactos al rerunear solo el job fallido
   (el artefacto sí existía en la API).

### Solución aplicada

- Se lanzó una ejecución nueva completa con `gh workflow run pages.yml
  --ref main` (workflow_dispatch): los 5 pasos en verde
  (checkout → preparar sitio → configurar Pages → subir artifact → desplegar).
- Verificación del sitio publicado:
  - `https://jordigis.github.io/lumen/` → 301 → `https://jordigis.dev/lumen/`
    → **200** con `<title>Lumen · Estudio de iluminación arquitectónica</title>`.
  - `css/styles.css` y `js/main.js` → **200** (rutas relativas correctas).

### Archivos tocados

- Ninguno de código: solo `experiments/lumen/REPORT.md` (este informe).
  El workflow y el repo están tal cual; no hizo falta tocar nada.

## Cómo comprobarlo

```bash
gh run list --repo JordiGis/lumen --limit 3   # "Deploy to GitHub Pages" ✓
curl -sIL https://jordigis.github.io/lumen/ | grep -E "^(HTTP|location)"
open https://jordigis.dev/lumen/
```

## Decisiones tomadas

- **Ejecución nueva en vez de más reruns**: el fallo del rerun era
  transitorio (índice de artefactos); un run limpio sube y despliega el
  artifact sin ese problema.
- **No se cambió el workflow**: funciona como está; a partir de ahora cada
  push a `main` desplegará automáticamente en verde.

## Siguiente paso concreto

Ninguno de infraestructura. La siguiente fase de desarrollo sigue siendo
**Microinteracciones** (prompt de retomada en la sección correspondiente de
este archivo).

### Prompt de retomada — post-despliegue (copiar y pegar en la siguiente sesión)

```text
Retoma el proyecto Lumen en experiments/lumen/. Lee PLAN.md, REPORT.md
(raíz y experiments/lumen/), .v-loop/ESTADO.md y AGENTS.md. No pidas
confirmación.

ESTADO ACTUAL (desplegado en GitHub Pages, rama main de
https://github.com/JordiGis/lumen):
- El sitio está en vivo en https://jordigis.dev/lumen/ (redirige desde
  https://jordigis.github.io/lumen/). El workflow
  .github/workflows/pages.yml despliega en cada push a main (copia
  index.html, css/, js/ de experiments/lumen/ a _site/ y publica con
  upload-pages-artifact + deploy-pages). Verificado: run en verde,
  css/js 200, título correcto.
- Fase de desarrollo pendiente: Microinteracciones (hover/focus/active en
  .btn, nav, .card, .step con transform/opacity/box-shadow, respeto de
  reduced-motion, sin tocar aurora/cinética/reveal/parallax/cursor de luz).
  Prompt detallado en REPORT.md (sección "Prompt de retomada —
  Microinteracciones").
- Recordatorio: push a main = despliegue automático; tras cambios,
  comprobar con `gh run list --repo JordiGis/lumen`.

RESTRICCIONES: vanilla, cero recursos externos, responsive 360–1440px sin
scroll horizontal, animaciones solo transform/opacity/box-shadow,
reduced-motion, accesible, comentarios en español, sin errores de consola.
```
