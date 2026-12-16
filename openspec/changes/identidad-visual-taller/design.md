# Design

## Context
Sitio estático (`index.html` + `styles.css` + `dist/main.js` del widget
tambor). Referencias: `akielbowicz.github.io` (papel milimetrado, mono,
`border-bottom: 3px double`) y `charly/michael` (`ramp.json`: ink/strong/fg/
muted/faint; el significado va por luminosidad, peso y estilo).

## Decisions
- **Fuente única de color:** `ramp.json` de michael. Variables CSS `--ink
  --strong --fg --muted --faint --bg --bg-alt --sel`; rampa clara por defecto,
  oscura en `@media (prefers-color-scheme: dark)`. El papel milimetrado se
  dibuja con `--sel` a baja opacidad; NO se copia `#f9f8f5` (cálido).
  Alternativa descartada: un acento cálido.
- **Fuentes:** IBM Plex Mono 400/600 normal + 400 italic, subset latino, en
  `fonts/`; texto largo en serif del sistema. Descartado: fontsource en build.
- **Ilustraciones:** SVG en `img/` inline o por archivo, `aria-hidden`,
  `currentColor`/variables. Veta = líneas onduladas; melamina = plano liso con
  canto. Texturas con gradientes CSS.
- **Énfasis sin color:** inversión (fondo ink / texto bg), negrita, cursiva,
  subrayado.
- **Cita:** `<blockquote>` antes de `#contacto`, con `max-width`,
  `overflow-wrap: anywhere` y serif del sistema para legibilidad en móvil.
- **Estructura:** hero → `#metodo` → `#encuentro` (con `#dialogo`) →
  `#sobre-mi` → `#grupos` (`#precio` como subsección) → `#preguntas` → cita →
  `#contacto`. Los ids son un contrato (specs y nav). Sellos numerados 01–06
  decorativos (`aria-hidden`).
- **Mecánica:** `mailto:` por grupo con `encodeURIComponent`; correo visible
  como texto (`taller@saxa.xyz`); un solo `.cta` primario en el hero; salto
  suave solo bajo `prefers-reduced-motion: no-preference`.
- **Widget:** sin hex en `src/dialogo/*.ts`; se re-tematiza por `styles.css`;
  `data.ts` pasa a regla/escuadra/lápiz; teclado en `view.ts`.
- **Verificación:** `scripts/check-visual.mjs` lee `ramp.json` y comprueba los
  escenarios estáticos (colores, `@font-face`, raster, textos, workflow,
  estructura); el escenario del widget es manual.

## Risks
- Contraste: compuertas de michael en ambos modos (escenario propio).
- FOUT: `swap` + pila de respaldo.
- Cita de Oyola: permiso/fuente sin confirmar; fallback = versión recortada con
  enlace al video (tarea 4.4).
