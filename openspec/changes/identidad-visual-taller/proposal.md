# Proposal

## Why

La página funciona pero es genérica: fondo crema, acento naranja, tarjetas
blancas, fuentes del sistema. Su única imagen es la cerámica ("una taza"), que
no refleja lo que se enseña. Las charlas de 2026 (PyDay La Plata y Hurlingham)
ya tienen una tesis más fuerte: el sustrato pasó de madera a melamina, pero el
oficio sigue en pie — **"Regla y Escuadra, no Serrucho y Martillo"**. Es decir:
cuando el material es parejo y fácil de trabajar, lo que importa es medir,
escuadrar y verificar, no cortar y clavar. El sitio debería tener esa
personalidad: un taller donde se lee en voz alta.

Éxito = al abrir la página en claro u oscuro se percibe un taller (papel
milimetrado, etiquetas, trazos de lápiz) sin usar color, y la jerarquía
regla > escuadra > lápiz se ve por peso y tamaño.

## What Changes

- Línea central en el hero: "Cambió el material. El oficio sigue." (título
  "Taller de oficio con IA", pregunta con el problema del visitante), con dos
  oraciones que explican madera → melamina.
- Dos imágenes, cada una con su territorio (la cerámica se retiró el
  2026-12-18: una sola metáfora sostiene la página):
  - carpintería/melamina: identidad visual y vocabulario del método (regla,
    escuadra, lápiz);
  - taller literario: dinámica de cada encuentro.
- Nueva estructura, una pregunta del visitante por sección: hero → `#metodo`
  (qué se trabaja: regla, escuadra, lápiz) → `#encuentro` (cómo es una clase)
  → `#sobre-mi` → `#grupos` (tres tarjetas juntas y la descripción de la Clínica de Obra, solo informativas) →
  `#preguntas` (FAQ sin repetir el formato) → `#contacto` ("Precio y anotarme": único lugar donde se actúa) →
  `#empresas`.
- Las tres tarjetas del método pasan a ser herramientas del banco: regla (lo
  que medís: datos y resultados), escuadra (procesos) y lápiz (registro).
- Mecánica sin backend: encabezado fijo con anclas (`scroll-margin-top`), un
  botón primario en el hero, `mailto:` por grupo con asunto prellenado y el
  correo `taller@saxa.xyz` visible como texto (reemplaza
  `hola@tallerdesasha.com`).
- Se elimina el widget del diálogo (y con él el bundle JS, tambor y esbuild):
  el sitio queda en HTML y CSS.
- Estilo en solo grises, tomando `charly/michael/ramp.json` como única fuente
  de valores (claro `#F5F5F5`…, oscuro `#070707`…); modo oscuro por
  `prefers-color-scheme`; se elimina el acento naranja. El papel milimetrado se
  dibuja en gris neutro: NO se copia el `#f9f8f5` (cálido) del sitio personal.
- Tarjetas tipo etiqueta de taller, cotas y trazos de lápiz; todas las
  ilustraciones en SVG o CSS, sin fotos.
- IBM Plex Mono embebida (`fonts/`, OFL) para sellos, medidas y títulos; texto
  largo en serif del sistema.
- Cambio visual global (no hay API que se rompa).

## Capabilities

### New Capabilities
- `identidad-visual`: contrato visual — paleta solo grises con variante
  oscura, contraste, tipografía embebida, ilustraciones SVG/CSS accesibles,
  despliegue de `fonts/`, y preservación de contenido.
- `voz-y-metaforas`: contrato de voz — línea central del hero, reparto de
  metáforas por sección.

### Modified Capabilities
<!-- ninguna: no hay specs previos -->

## Impact

- `index.html` (reordenado: hero, método, encuentro, bio, grupos+precio, preguntas, contacto), `styles.css`
  (reescritura), `img/*.svg` (nuevo), `fonts/` (ya agregado),
  `.github/workflows/deploy-pages.yml` (ya copia `fonts/`).
- `src/`, `scripts/build.mjs`, `scripts/test-widget.mjs`, `package.json`,
  `tsconfig.json`: eliminados junto con el widget.
- Fuera de alcance: fotos, precio y horarios, impresión, nuevas
  dependencias. Rollback: git; el contenido de precio y horarios no cambia.
- La cita de Oyola se descartó (permiso sin confirmar, tarea 4.4).
