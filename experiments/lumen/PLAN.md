# Lumen — Plan del proyecto

## Concepto visual

Lumen es un estudio ficticio de diseño de iluminación arquitectónica. La idea
central es que **la luz es el material**: la página no "muestra" luz, la
*produce*. Todo gira alrededor de una paleta casi negra con acentos cálidos
(ámbar, ámbar claro, brasa) y una sensación de aire, silencio y jerarquía
tipográfica grande.

- **Fondo**: `#0a0a0c` (casi negro) con paneles ligeramente más claros.
- **Tinta**: `#f5f2ec` (blanco cálido) para texto; gris cálido para secundario.
- **Acentos**: ámbar `#f0a94a`, brasa `#e0663a`, crema `#ffd9a0`.
- **Tipografía**: stack del sistema (sans para cuerpo/UI, serif editorial para
  acentos). Jerarquía muy marcada: titulares enormes, cuerpo pequeño y aireado.
- **Composición**: mucho aire, líneas asimétricas, nada de rejillas genéricas.

## Estructura (una sola página)

1. **Hero** a pantalla completa: tipografía cinética ("LUMEN" + lema) sobre un
   lienzo Canvas con una aurora de luz generativa que reacciona al puntero.
2. **Manifiesto**: declaración grande con revelado por scroll y parallax suave.
3. **Proyectos**: 3 tarjetas con datos inventados coherentes y un detalle visual
   distinto en cada una (SVG/CSS generativo propio).
4. **Enfoque**: proceso numerado con revelado escalonado.
5. **Contacto**: CTA grande.
6. **Footer**: contacto ficticio, navegación, nota de autoría.

## Animaciones

Todas con `transform` y `opacity` (nada que provoque layout/reflow).

- **Aurora Canvas**: blobs radiales aditivos (`globalCompositeOperation:'lighter'`)
  que derivan con senos/cosenos; el puntero atrae suavemente la luz y añade un
  halo. Se pausa cuando el hero no es visible (IntersectionObserver) y respeta
  `prefers-reduced-motion` (dibuja un fotograma estático).
- **Tipografía cinética**: el titular se divide en letras y entra con
  transform/opacity escalonado.
- **Scroll reveal**: IntersectionObserver añade `.is-visible`; transiciones de
  transform/opacity con delays escalonados.
- **Parallax**: traslación de capas según el scroll (solo `transform`).
- **Cursor de luz**: orbe con halo que sigue al ratón con lerp; solo en
  dispositivos con puntero fino (`pointer: fine`).
- **Microinteracciones**: hover/focus/active en botones, enlaces y tarjetas
  (elevación, brillo, foco visible).

## Accesibilidad y rendimiento

- HTML semántico (`header/main/section/footer/nav`), `aria-label` donde aplica.
- Foco de teclado visible y navegable.
- `prefers-reduced-motion`: desactiva/atenúa animaciones y scroll suave.
- DPR limitado a 2; animaciones pausadas fuera de pantalla; sin scroll
  horizontal; responsive real de 360px a 1440px.

## Archivos

```
experiments/lumen/
├── PLAN.md
├── README.md
├── index.html
├── css/
│   └── styles.css
└── js/
    └── main.js
```

Sin dependencias, sin build, sin recursos externos. Se abre con
`open experiments/lumen/index.html` o `python3 -m http.server`.