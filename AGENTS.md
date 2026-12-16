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

## Prompt de retomada — Fase 4 (copiar y pegar en la siguiente sesión)

```text
Retoma el proyecto Lumen en experiments/lumen/. Lee primero PLAN.md,
REPORT.md y AGENTS.md para recuperar el contexto. No pidas confirmación.

ESTADO ACTUAL (Fases 1–3 terminadas; Fase 4 PENDIENTE — no empezada):
- index.html: estructura semántica completa. El titular del hero ya se divide
  en letras (<span class="kinetic-letter">) al cargar, con aria-label="LUMEN"
  en el <h1> y aria-hidden="true" en cada letra.
- css/styles.css: paleta oscura con acentos cálidos (variables en :root),
  tipografía del sistema, layout responsive 360–1440px, foco visible,
  overflow-x hidden. Entrada cinética del titular con transform/opacity
  escalonado (delay calc(0.12s + var(--i) * 0.07s)) y fallback para
  prefers-reduced-motion. Sin clases de animación en otras secciones.
- js/main.js: aurora generativa completa (blobs aditivos, puntero, pausa por
  IntersectionObserver, fotograma estático, DPR ≤ 2, resize con debounce) +
  tipografía cinética (initKineticTitle). Verificado con node --check y
  Chrome headless, sin errores de consola.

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

TAREA DE ESTA FASE (Fase 4):
Implementar scroll reveal + parallax suave:
- IntersectionObserver que añade .is-visible a elementos [data-reveal]
  (manifiesto, tarjetas, pasos, contacto) con transiciones transform/opacity
  y delays escalonados.
- Parallax suave de capas según el scroll (solo transform; rAF + lerp; pausar
  fuera de pantalla; desactivar con prefers-reduced-motion).
- Añadir data-reveal al HTML de las secciones (no al hero ni al header).
- No tocar la aurora ni la tipografía cinética; ambas siguen funcionando.

AL TERMINAR:
- Verifica (node --check, sin recursos externos, abre y revisa).
- Actualiza REPORT.md con lo hecho y el siguiente paso.
- Déjame un nuevo prompt de retomada para la Fase 5 en este mismo formato.
```

---

## Estado del proyecto (resumen rápido)

- Fase 1: ✅ estructura + estilos base + JS mínimo.
- Fase 2: ✅ aurora generativa en Canvas del hero.
- Fase 3: ✅ tipografía cinética del titular LUMEN.
- Fase 4: ⏳ scroll reveal + parallax suave.
- Fases futuras: cursor de luz, microinteracciones, pulido responsive y
  accesibilidad.