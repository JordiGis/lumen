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
