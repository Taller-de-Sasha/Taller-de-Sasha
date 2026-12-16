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

- Línea central en el hero: "Regla y Escuadra, no Serrucho y Martillo", con dos
  oraciones que explican madera → melamina.
- Tres imágenes, cada una con su territorio:
  - carpintería/melamina: identidad visual y vocabulario del método (regla,
    escuadra, lápiz);
  - cerámica: ritmo y promesa del formato ("cuatro clases, una taza"). Hoy
    aparece en el hero (`index.html:32`) y en la FAQ (`:63`, `:96`): se
    reescriben; queda solo en `#grupos`;
  - taller literario: dinámica de cada encuentro, y cierre con la cita de Leo
    Oyola, completa, como epígrafe justo antes de `#contacto`.
- Nueva estructura, una pregunta del visitante por sección: hero → `#metodo`
  (qué se trabaja: regla, escuadra, lápiz) → `#encuentro` (cómo es una clase,
  con el widget) → `#sobre-mi` → `#grupos` (con `#precio` adentro) →
  `#preguntas` (FAQ sin repetir el formato) → cita → `#contacto`.
- Las tres tarjetas del método pasan a ser herramientas del banco: regla (lo
  que medís: datos y resultados), escuadra (procesos) y lápiz (registro).
- Mecánica sin backend: encabezado fijo con anclas (`scroll-margin-top`), un
  botón primario en el hero, `mailto:` por grupo con asunto prellenado y el
  correo `taller@saxa.xyz` visible como texto (reemplaza
  `hola@tallerdesasha.com`).
- El widget se mueve a `#encuentro` y sus respuestas usan regla, escuadra y
  lápiz; «Siguiente»/«Anterior» responden al teclado.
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
  despliegue de `fonts/`, y preservación de contenido y widget.
- `voz-y-metaforas`: contrato de voz — línea central del hero, reparto de
  metáforas por sección y cita de cierre.

### Modified Capabilities
<!-- ninguna: no hay specs previos -->

## Impact

- `index.html` (reordenado: hero, método, encuentro, bio, grupos+precio, preguntas, epígrafe, contacto), `styles.css`
  (reescritura), `img/*.svg` (nuevo), `fonts/` (ya agregado),
  `.github/workflows/deploy-pages.yml` (ya copia `fonts/`).
- `src/dialogo/*`: sin colores literales (verificado), así que el widget se
  re-tematiza desde `styles.css`; `data.ts` se reescribe con regla/escuadra/
  lápiz y se agrega soporte de teclado en la vista.
- Fuera de alcance: Phorma, fotos, precio y horarios, impresión, nuevas
  dependencias. Rollback: git; el contenido de precio y horarios no cambia.
- Riesgo abierto: permiso/fuente de la cita de Oyola (ver tarea 4.4).
