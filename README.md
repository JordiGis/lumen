# pruebas-v

Repositorio de experimentos y prototipos web.

## Lumen

**Lumen** es un sitio estático de estudio ficticio de iluminación
arquitectónica (HTML + CSS + JS vanilla, sin build ni dependencias).
Vive en [`experiments/lumen/`](experiments/lumen/) y se despliega
automáticamente en GitHub Pages con cada push a `main`:

🔗 **Sitio en vivo:** <https://jordigis.github.io/lumen/>

El despliegue lo gestiona [`.github/workflows/pages.yml`](.github/workflows/pages.yml),
que publica los assets del sitio (`index.html`, `css/`, `js/`).

Para desarrollo local:

```bash
open experiments/lumen/index.html
# o bien
python3 -m http.server -d experiments/lumen
```

Más detalle en [`experiments/lumen/README.md`](experiments/lumen/README.md),
[`PLAN.md`](experiments/lumen/PLAN.md) y [`REPORT.md`](experiments/lumen/REPORT.md).
