## ADDED Requirements

### Requirement: Paleta solo grises con variante oscura
La página SHALL usar únicamente colores acromáticos (R=G=B) para texto, fondos,
bordes, trazos y acentos, con una rampa clara y una oscura seleccionada por
`prefers-color-scheme`. Los valores SHALL ser los de `ramp.json` del proyecto
michael (fuente única); SHALL NOT usarse el papel cálido `#f9f8f5`.

#### Scenario: Sin matiz en los estilos
- **WHEN** se inspeccionan todos los colores declarados en `styles.css` y en los SVG
- **THEN** cada color tiene los tres canales iguales y no existe el acento `#c2541e` ni `#f9f8f5`

#### Scenario: Modo claro por defecto
- **WHEN** el navegador no reporta preferencia oscura
- **THEN** el fondo es `#F5F5F5` y el texto principal es `#070707`

#### Scenario: Modo oscuro
- **WHEN** el navegador reporta `prefers-color-scheme: dark`
- **THEN** el fondo es `#070707` y el texto principal es `#F5F5F5`

### Requirement: Contraste mínimo
En ambos modos el contraste contra el fondo SHALL ser ≥ 10:1 para ink y strong,
≥ 7:1 para fg, ≥ 4.5:1 para muted y ≥ 3:1 para faint; el texto de lectura SHALL
usar fg o más fuerte, y faint SHALL NOT usarse para texto de contenido.

#### Scenario: Compuertas de contraste
- **WHEN** se calcula el contraste de cada nivel de la rampa contra su fondo
- **THEN** cada nivel cumple su mínimo en el modo claro y en el oscuro

### Requirement: Tipografía embebida
La página SHALL servir IBM Plex Mono desde `fonts/` con `@font-face` y
`font-display: swap`, con la licencia OFL incluida, una pila monoespaciada de
respaldo, y SHALL NOT depender de hosts externos de fuentes.

#### Scenario: Fuentes locales
- **WHEN** se cargan `index.html` y `styles.css`
- **THEN** cada `@font-face` apunta a un archivo existente en `fonts/` y no hay URLs `http` de fuentes

### Requirement: Despliegue de recursos estáticos
El workflow de Pages SHALL copiar `fonts/` y `img/` al artefacto publicado.

#### Scenario: Workflow
- **WHEN** se lee `.github/workflows/deploy-pages.yml`
- **THEN** el paso "Stage site" copia `fonts` e `img` a `_site/`

### Requirement: Ilustraciones sin imágenes raster
Las ilustraciones (veta, melamina, regla, escuadra, serrucho, lápiz) SHALL ser
SVG o CSS; la página SHALL NOT incluir fotos ni imágenes raster. Las
decorativas SHALL llevar `aria-hidden="true"` y SHALL heredar el color con
`currentColor` o variables, para seguir el modo oscuro.

#### Scenario: Sin raster
- **WHEN** se listan los `<img>` y `url()` de `index.html` y `styles.css`
- **THEN** ninguno referencia `.jpg`, `.png` ni `.webp`

#### Scenario: SVG accesibles
- **WHEN** se inspeccionan los SVG decorativos
- **THEN** cada uno tiene `aria-hidden="true"` y no define colores fijos fuera de `currentColor` o `var(--…)`

### Requirement: Progreso y ritmo por secciones
Cada encabezado de sección SHALL llevar un indicador de progreso: un
rectángulo de 2 filas por 4 columnas (8 cuadrados), de los que se pintan tantos
como el número del bloque (el hero es el 1 y no lleva indicador; las siete
secciones son del 2 al 8), por filas y de izquierda a derecha, solo
con CSS y la rampa de grises. El fondo SHALL ser la
cuadrícula sola, sin patrones. `#contacto` SHALL cerrar invertido (fondo
`--ink`, texto `--bg`). El FAQ SHALL ser desplegable (`<details>`, sin
JavaScript) con la primera pregunta abierta.

#### Scenario: Progreso por secciones
- **WHEN** se inspeccionan los encabezados de sección y sus reglas `--n`
- **THEN** hay 7 indicadores `.progreso` y cada sección pinta tantos cuadrados como su número (`#metodo` 2 … `#empresas` 8), sin sellos de texto "NN / 08"

#### Scenario: Contacto invertido
- **WHEN** se inspecciona `#contacto`
- **THEN** su fondo es `--ink`

#### Scenario: FAQ desplegable
- **WHEN** se lee `#preguntas`
- **THEN** hay al menos 8 `<details>`, exactamente uno abierto (¿Tengo que saber programar?) y ninguna lista `<dl>`

### Requirement: Contenido existente preservado
Los grupos, horarios, precio y FAQ SHALL seguir presentes tras el cambio
visual, y la página SHALL NOT cargar JavaScript.

#### Scenario: Estructura intacta
- **WHEN** se inspecciona `index.html`
- **THEN** existen `#metodo`, `#encuentro`, `#sobre-mi`, `#grupos`, `#precio`, `#clinica`, `#preguntas`, `#contacto`, `#empresas` y no hay etiquetas `<script>`
