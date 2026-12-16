# Taller de Sasha

Página de presentación del **Taller de artesanía de software**: quién lo
coordina, qué es, cómo funciona, grupos/horarios y precio.

**Sitio en vivo:** <https://taller.saxa.xyz/> (dominio propio en Cloudflare, apuntando a
GitHub Pages — ver `CNAME`; el alias `taller-de-sasha.github.io` sigue funcionando).

## Qué es esto, técnicamente

Un sitio estático en JS vanilla:

- `index.html` + `styles.css` — todo el contenido (bio, FAQ, método,
  grupos, precio). Texto corrido, sin dependencias.
- `src/dialogo/` — el único widget interactivo de la página: un
  recorrido paso a paso por la conversación socrática que dio forma al
  taller, construido con [`@charly-vibes/tambor`](https://github.com/charly-vibes/tambor)
  (una librería de UI "vista pura de estado") y renderizado al DOM real.
- `scripts/build.mjs` — bundlea `src/main.ts` con esbuild a
  `dist/main.js`, el único script que carga `index.html`.

### Por qué tambor solo en un widget, no en toda la página

tambor modela cada elemento (texto, rectángulo, botón) como un nodo
puro que se mide y posiciona en código — no reemplaza HTML/CSS para
párrafos largos, y la librería publicada (`@charly-vibes/tambor@0.2.0`)
no expone `configureLabelMeasure` fuera del paquete, así que el
widget pasa su propia función de medida real (canvas `measureText`,
ver `src/dialogo/measure.ts`) a cada `label()`, y arma sus propios
botones con `rectangle` + `label` + `on("mouse-down", ...)` en vez de
`button()` (cuyo cálculo de tamaño siempre usa la medida ambiental
interna del paquete, inalcanzable desde afuera). El resto del
contenido —prosa, FAQ, horarios, precio— es HTML semántico normal.

## Desarrollo local

```sh
npm install
npm run build      # esbuild → dist/main.js
npx serve .         # o cualquier server estático; abrí http://localhost:3000
```

## Despliegue

`.github/workflows/deploy-pages.yml` construye el sitio y lo publica a
GitHub Pages en cada push a `main` (build type: GitHub Actions). No
hay rama `gh-pages`.
