# AGENTS.md — Regla de trabajo del repo

## Regla de continuidad (obligatoria)

Cada sesión/fase de trabajo en este repo debe dejar dos cosas para poder
retomar sin contexto previo:

1. **Un reporte** en `experiments/lumen/REPORT.md` con: qué se hizo, en qué
   archivos, cómo comprobarlo, decisiones tomadas y el siguiente paso concreto.
2. **Un prompt de retomada** (bloque copy-paste abajo) que se pasa a la
   siguiente sesión cuando se borra la anterior. El prompt debe ser autosuficiente:
   quien lo reciba debe poder continuar solo leyéndolo (más `PLAN.md` y `REPORT.md`).

Flujo: `PLAN.md` → implementar → verificar → `REPORT.md` → prompt de retomada.

---

## Prompt de retomada — Cursor de luz / microinteracciones (copiar y pegar en la siguiente sesión)

```text
Retoma el proyecto Lumen en experiments/lumen/. Lee primero PLAN.md
(raíz y .v-loop/PLAN.md), REPORT.md, .v-loop/ESTADO.md y AGENTS.md para
recuperar el contexto. No pidas confirmación.

ESTADO ACTUAL (bucle de 5 fases terminado y verificado; 22/22 checks en
Chrome headless, 0 fallos):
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
  Verificado con node --check y Chrome headless (CDP): reveal 12/12,
  parallax activo/pausado correcto, reduced-motion estático, skip-link y
  foco por teclado, 0 errores de consola, 0 scroll horizontal en 360/1440.
- README.md añadido en el cierre (Fase 5). No hay fases pendientes del bucle.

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

## Estado del proyecto (resumen rápido)

- Bucle de fases (`.v-loop/`): ✅ 5/5 completado y verificado
  (Fase 5: verificación integral 22/22 checks, cierre; resumen en
  `.v-loop/fases/05.hecha.md`).
- Fases futuras del proyecto (pendientes, alcance nuevo): cursor de luz,
  microinteracciones, pulido responsive y accesibilidad.
