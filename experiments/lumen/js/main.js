/* ============================================================
   LUMEN — main.js (Fases 2–4)
   Fase 2 — Aurora generativa en el Canvas del hero (#aurora):
   - Blobs radiales aditivos (globalCompositeOperation:'lighter')
     que derivan con senos/cosenos.
   - Reacción suave al puntero: atracción + halo.
   - Pausa del rAF cuando el hero no es visible (IntersectionObserver).
   - prefers-reduced-motion: fotograma estático.
   - DPR limitado a 2; redimensionado al cambiar el tamaño.
   Fase 3 — Tipografía cinética del titular ([data-kinetic]):
   - Divide el texto en letras (<span>) al cargar y las hace entrar
     con transform/opacity escalonado (delay vía --i en styles.css).
   - Accesibilidad: aria-label con el texto completo y aria-hidden
     en cada letra.
   - prefers-reduced-motion: el texto se muestra completo, sin animar.
   Fase 4 — Movimiento contextual:
   - Scroll reveal ([data-reveal]): IntersectionObserver añade .is-visible
     una sola vez al entrar en viewport; con reduced-motion (o sin soporte)
     todo se muestra ya.
   - Parallax suave ([data-parallax]): un único bucle rAF compartido con
     lerp aplica transform: translate3d según el scroll a las capas
     decorativas; se pausa con IntersectionObserver cuando ninguna capa
     está en pantalla y no se activa con prefers-reduced-motion.
   ============================================================ */

(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============================================================
     Fase 3 — Tipografía cinética del titular ([data-kinetic])
     Divide el texto en un <span> por carácter. Cada letra lleva
     el índice --i (usado por styles.css para el escalonamiento del
     delay) y aria-hidden="true"; el texto completo queda como
     aria-label del contenedor para lectores de pantalla.
     La entrada se anima solo con transform/opacity (compositor):
     no provoca layout ni reflow.
     ============================================================ */
  function initKineticTitle() {
    var titles = document.querySelectorAll("[data-kinetic]");
    if (!titles.length) return;

    for (var t = 0; t < titles.length; t++) {
      var el = titles[t];
      var text = (el.textContent || "").trim();
      if (!text) continue;

      // El texto completo queda disponible para lectores de pantalla.
      el.setAttribute("aria-label", text);
      el.textContent = "";

      var frag = document.createDocumentFragment();
      for (var i = 0; i < text.length; i++) {
        var ch = text.charAt(i);
        if (ch === " ") {
          // Los espacios no se animan: se mantienen como texto plano.
          frag.appendChild(document.createTextNode(" "));
          continue;
        }
        var span = document.createElement("span");
        span.className = "kinetic-letter";
        span.setAttribute("aria-hidden", "true");
        // Índice para el escalonamiento del delay en CSS (calc con --i).
        span.style.setProperty("--i", String(i));
        span.textContent = ch;
        frag.appendChild(span);
      }
      el.appendChild(frag);
    }
  }

  // Con movimiento reducido el titular no se divide: se muestra
  // el texto completo directamente, sin animación.
  if (!reducedMotion) initKineticTitle();

  /* ============================================================
     Fase 4 — Scroll reveal ([data-reveal])
     Un IntersectionObserver añade .is-visible a cada bloque cuando
     entra en viewport (una sola vez). El estado inicial oculto y los
     delays escalonados viven en styles.css (gate de clase js en
     <html>); el JS solo activa la clase.
     Con prefers-reduced-motion se marca todo visible sin observar:
     el contenido queda estático y completo (CSS ya lo neutraliza).
     ============================================================ */
  function initReveal() {
    var blocks = document.querySelectorAll("[data-reveal]");
    if (!blocks.length) return;

    if (reducedMotion) {
      // Sin animación: todo visible de inmediato.
      for (var i = 0; i < blocks.length; i++) {
        blocks[i].classList.add("is-visible");
      }
      return;
    }

    if (!("IntersectionObserver" in window)) {
      // Fallback sin soporte: mostrar todo (nunca dejar contenido oculto).
      for (var j = 0; j < blocks.length; j++) {
        blocks[j].classList.add("is-visible");
      }
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target); // una sola vez
        }
      });
    }, {
      // Margen inferior: el bloque se revela un poco antes de entrar
      // del todo, para que la entrada se perciba al hacer scroll.
      rootMargin: "0px 0px -10% 0px",
      threshold: 0,
    });

    for (var k = 0; k < blocks.length; k++) {
      observer.observe(blocks[k]);
    }
  }

  initReveal();

  /* ============================================================
     Fase 4 — Parallax suave de capas ([data-parallax])
     Desplaza capas decorativas (los SVG de las tarjetas) según el
     scroll usando SOLO transform (translate3d), con un único bucle
     rAF compartido y lerp para suavizar. El objetivo de cada capa es
     la distancia entre su centro de layout y el centro del viewport,
     multiplicada por el factor: la capa va "más lenta" que el scroll
     (parallax clásico). El bucle se pausa cuando ninguna capa está en
     pantalla (IntersectionObserver, mismo patrón que la aurora) y no
     se activa en absoluto con prefers-reduced-motion o sin soporte de
     IntersectionObserver. Al entrar en pantalla la capa salta a su
     desplazamiento correcto (sin deslizamiento raro); durante el scroll
     el lerp suaviza el movimiento.
     ============================================================ */
  function initParallax() {
    var layers = document.querySelectorAll("[data-parallax]");
    if (!layers.length) return;

    // Con movimiento reducido o sin soporte de IO: parallax desactivado.
    if (reducedMotion || !("IntersectionObserver" in window)) return;

    var LERP = 0.1; // suavizado por fotograma (inercia del desplazamiento)

    // Cada capa: elemento, factor del atributo data-parallax, estado del
    // desplazamiento (current: aplicado; target: objetivo) y visibilidad.
    var items = [];
    for (var i = 0; i < layers.length; i++) {
      var factor = parseFloat(layers[i].getAttribute("data-parallax"));
      if (!isFinite(factor) || factor === 0) continue;
      items.push({
        el: layers[i],
        factor: factor,
        current: 0,
        target: 0,
        visible: false,
      });
    }
    if (!items.length) return;

    var rafId = 0;
    var running = false;

    function viewportCenter() {
      return (window.scrollY || window.pageYOffset || 0) + window.innerHeight / 2;
    }

    // Calcula el objetivo de cada capa visible. getBoundingClientRect()
    // incluye el transform propio de la capa: se resta para obtener el
    // centro de layout (estable, sin acoplarse al propio parallax) y así
    // el cálculo no se acumula ni depende de transforms previos.
    function computeTargets(center) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it.visible) continue;
        var rect = it.el.getBoundingClientRect();
        var layoutCenter = rect.top + (window.scrollY || 0) + rect.height / 2 - it.current;
        it.target = (layoutCenter - center) * it.factor;
      }
    }

    function applyTransform(it) {
      it.el.style.transform = "translate3d(0," + it.current.toFixed(2) + "px,0)";
    }

    // Fotograma del bucle compartido: una pasada de lecturas (rects) y una
    // de escrituras (transforms) — sin thrash de layout; solo compositor.
    function loop() {
      if (!running) return;
      var center = viewportCenter();
      computeTargets(center);
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it.visible) continue;
        it.current += (it.target - it.current) * LERP;
        applyTransform(it);
      }
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    // Pausa por visibilidad: el bucle solo corre si hay alguna capa en
    // pantalla (margen previo de 150px para que el desplazamiento ya sea
    // correcto cuando la capa entra en el viewport).
    var io = new IntersectionObserver(function (entries) {
      var anyVisible = false;
      for (var e = 0; e < entries.length; e++) {
        var it = null;
        for (var i = 0; i < items.length; i++) {
          if (items[i].el === entries[e].target) { it = items[i]; break; }
        }
        if (!it) continue;

        if (entries[e].isIntersecting) {
          if (!it.visible) {
            // Al entrar: salta al desplazamiento correcto para el scroll
            // actual (sin deslizamiento desde un valor obsoleto).
            it.visible = true;
            computeTargets(viewportCenter());
            it.current = it.target;
            applyTransform(it);
          }
        } else {
          it.visible = false;
        }
      }
      // ¿Queda alguna capa visible? (puede haber capas fuera de estas
      // entries que siguen en pantalla; el bucle solo para si ninguna lo).
      for (var k = 0; k < items.length; k++) {
        if (items[k].visible) { anyVisible = true; break; }
      }
      if (anyVisible) start();
      else stop();
    }, { rootMargin: "150px", threshold: 0 });

    for (var j = 0; j < items.length; j++) io.observe(items[j].el);
  }

  initParallax();

  var canvas = document.getElementById("aurora");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var hero = document.getElementById("hero");

  /* ---------- Estado ---------- */
  var width = 0;
  var height = 0;
  var dpr = 1;
  var rafId = 0;
  var running = false;
  var time = 0; // tiempo animado en segundos

  // Puntero suavizado (lerp) para que la luz reacciona con inercia.
  var pointer = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, active: false };

  /* ---------- Paleta y blobs ---------- */
  // Colores cálidos coherentes con la paleta de styles.css.
  var PALETTE = [
    { r: 240, g: 169, b: 74 },   // ámbar
    { r: 224, g: 102, b: 58 },   // brasa
    { r: 255, g: 217, b: 160 },  // crema
    { r: 240, g: 169, b: 74 },
    { r: 224, g: 102, b: 58 },
  ];

  // Cada blob deriva con senos/cosenos en fases distintas (movimiento orgánico).
  var blobs = PALETTE.map(function (color, i) {
    return {
      color: color,
      // Frecuencias distintas por blob → trayectorias no repetitivas.
      fx: 0.11 + i * 0.037,
      fy: 0.13 + i * 0.043,
      px: 0.25 + i * 0.55, // posición base en X (fracción del ancho)
      py: 0.35 + ((i * 0.37) % 0.6),
      ax: 0.16 + i * 0.02, // amplitud de deriva en X
      ay: 0.12 + i * 0.025,
      baseR: 0.30 + i * 0.03, // radio base (fracción del lado menor)
      phase: i * 1.7,
    };
  });

  /* ---------- Dimensionado (DPR limitado a 2) ---------- */
  function resize() {
    var rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // dibujamos en coordenadas CSS
    if (reducedMotion) drawFrame(time); // re-render del frame estático
  }

  /* ---------- Dibujo de un fotograma ---------- */
  function drawFrame(t) {
    ctx.clearRect(0, 0, width, height);

    // Fondo: leve degradado radial para dar profundidad.
    var bg = ctx.createRadialGradient(
      width * 0.5, height * 0.35, 0,
      width * 0.5, height * 0.35, Math.max(width, height) * 0.9
    );
    bg.addColorStop(0, "rgba(20, 16, 12, 0.55)");
    bg.addColorStop(1, "rgba(10, 10, 12, 0)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Composición aditiva: los blobs suman luz (efecto aurora).
    ctx.globalCompositeOperation = "lighter";

    var side = Math.min(width, height);

    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i];
      // Deriva con senos/cosenos en frecuencias distintas.
      var x = width * (b.px + b.ax * Math.sin(t * b.fx + b.phase));
      var y = height * (b.py + b.ay * Math.cos(t * b.fy + b.phase * 1.3));

      // Atracción suave al puntero: el blob se acerca con un factor
      // proporcional a su cercanía; se desvanece si el puntero está lejos.
      var dx = pointer.x - x;
      var dy = pointer.y - y;
      var dist = Math.hypot(dx, dy);
      var pull = 0.22 * Math.max(0, 1 - dist / (side * 0.9));
      x += dx * pull;
      y += dy * pull;

      // Pulso lento del radio (la luz "respira").
      var r = side * b.baseR * (1 + 0.12 * Math.sin(t * 0.4 + b.phase));

      var c = b.color;
      var grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, "rgba(" + c.r + "," + c.g + "," + c.b + ",0.42)");
      grad.addColorStop(0.55, "rgba(" + c.r + "," + c.g + "," + c.b + ",0.16)");
      grad.addColorStop(1, "rgba(" + c.r + "," + c.g + "," + c.b + ",0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Halo del puntero: orbe cálido que sigue al ratón con lerp.
    if (pointer.active) {
      var haloR = side * 0.22;
      var hg = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, haloR);
      hg.addColorStop(0, "rgba(255, 217, 160, 0.30)");
      hg.addColorStop(0.6, "rgba(240, 169, 74, 0.12)");
      hg.addColorStop(1, "rgba(240, 169, 74, 0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, haloR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------- Bucle rAF con pausa por visibilidad ---------- */
  var last = 0;
  function loop(now) {
    if (!running) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; // clamp anti-salto
    last = now;
    time += dt;

    // Suavizado del puntero (lerp) para reacción con inercia.
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;

    drawFrame(time);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (running) return;
    running = true;
    last = 0;
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  /* ---------- Puntero (solo en el hero; no afecta a teclado/lectura) ---------- */
  if (hero) {
    hero.addEventListener("pointermove", function (e) {
      var rect = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      if (!pointer.active) {
        pointer.x = pointer.tx; // evita un salto al entrar
        pointer.y = pointer.ty;
        pointer.active = true;
      }
    });
    hero.addEventListener("pointerleave", function () {
      pointer.active = false;
      pointer.tx = -1e4;
      pointer.ty = -1e4;
    });
  }

  /* ---------- Redimensionado ---------- */
  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 100);
  });

  /* ---------- Pausa por visibilidad (IntersectionObserver) ---------- */
  if ("IntersectionObserver" in window && hero) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          if (!reducedMotion) start();
        } else {
          stop();
        }
      });
    }, { threshold: 0 });
    io.observe(hero);
  } else if (!reducedMotion) {
    start(); // fallback sin IntersectionObserver
  }

  /* ---------- Arranque ---------- */
  resize();
  if (reducedMotion) {
    drawFrame(1.35); // fotograma estático (tiempo fijo, composición bonita)
  } else {
    // El IO arrancará el bucle; si no hay soporte, el fallback ya lo hizo.
  }

  console.log("[Lumen] Fase 4 cargada: aurora + tipografía cinética + scroll reveal + parallax.", {
    reducedMotion: reducedMotion,
    dpr: dpr,
    size: width + "x" + height,
  });
})();