# Lumen — Estudio de iluminación arquitectónica (demo)

Página de una sola página: HTML + CSS + JS vanilla, sin build, sin
dependencias y cero recursos externos. Todo offline (Canvas, SVG, CSS y
fuentes del sistema).

## Cómo abrirla

```bash
open experiments/lumen/index.html
# o
cd experiments/lumen && python3 -m http.server 8000
```

## Qué incluye

- **Hero** con aurora de luz generativa en Canvas (blobs aditivos, reacción
  al puntero, pausa fuera de pantalla, DPR ≤ 2).
- **Tipografía cinética**: el titular LUMEN se divide en letras y entra con
  transform/opacity escalonado (`aria-label` + `aria-hidden` por letra).
- **Scroll reveal**: `IntersectionObserver` añade `.is-visible` a los bloques
  `[data-reveal]` una sola vez, con delays escalonados en CSS.
- **Parallax suave**: los SVG decorativos de las tarjetas (`[data-parallax]`)
  se desplazan solo con `transform` (bucle rAF único + lerp, pausa por
  IntersectionObserver).
- Responsive real 360–1440px sin scroll horizontal; `prefers-reduced-motion`
  desactiva/atenua todo; foco visible y skip-link.

## Archivos

```
experiments/lumen/
├── index.html
├── css/styles.css
├── js/main.js
├── PLAN.md
└── REPORT.md
```

Estado y fases del bucle de trabajo en `.v-loop/` (raíz del repo).
