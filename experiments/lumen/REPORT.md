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
