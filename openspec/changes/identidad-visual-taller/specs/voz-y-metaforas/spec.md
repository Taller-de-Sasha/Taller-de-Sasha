## ADDED Requirements

### Requirement: Línea central Regla y Escuadra
El hero SHALL mostrar la frase "Regla y Escuadra, no Serrucho y Martillo" y
explicar en una o dos oraciones que el sustrato pasó de madera a melamina y las
prácticas del oficio (medir, escuadrar, verificar) siguen vigentes. SHALL tener
un botón primario (anotarme) y un enlace secundario (ver grupos).

#### Scenario: Hero
- **WHEN** se lee el hero
- **THEN** contiene la frase y las palabras "madera" y "melamina", no contiene "cerámica" ni "taza", y tiene un solo botón primario `.cta`

### Requirement: Estructura de secciones y ids estables
La página SHALL tener, en este orden, las secciones `#metodo`, `#encuentro`,
`#sobre-mi`, `#grupos` (que contiene la subsección `#precio`), `#preguntas` y
`#contacto`, con la cita de cierre inmediatamente antes de `#contacto`. El
encabezado SHALL enlazar a estas anclas y cada ancla SHALL tener
`scroll-margin-top` para no quedar tapada por el encabezado fijo.

#### Scenario: Orden e ids
- **WHEN** se listan los `id` de las secciones de `<main>` en orden
- **THEN** son `metodo`, `encuentro`, `sobre-mi`, `grupos`, `preguntas`, `contacto`, y `precio` existe dentro de `grupos`

#### Scenario: Anclas visibles
- **WHEN** se inspecciona `styles.css`
- **THEN** las secciones ancla definen `scroll-margin-top` mayor o igual a la altura del encabezado

### Requirement: Reparto de metáforas por sección
La carpintería SHALL ser la identidad visual y el vocabulario de `#metodo`; el
taller literario SHALL describir en `#encuentro` la dinámica de cada
encuentro (ronda: alguien trae obra, se lee, el grupo devuelve, el coordinador
propone consignas); la cerámica SHALL aparecer solo en `#grupos`.

#### Scenario: Cerámica acotada
- **WHEN** se buscan "cerámica" y "taza" en `index.html`
- **THEN** cada aparición está dentro de `#grupos`, y ninguna en el hero, en `#metodo`, en `#encuentro` ni en `#preguntas`

#### Scenario: Método como herramientas
- **WHEN** se lee la sección `#metodo`
- **THEN** hay exactamente tres tarjetas que nombran regla (lo que medís: datos y resultados), escuadra (procesos: qué es fijo y qué va a la IA) y lápiz (registro de decisiones)

### Requirement: Widget coherente con el método
Las respuestas del widget del diálogo SHALL describir el método con el mismo
vocabulario que `#metodo` (regla, escuadra y lápiz) y SHALL NOT mencionar
cerámica.

#### Scenario: Vocabulario del widget
- **WHEN** se lee `src/dialogo/data.ts`
- **THEN** menciona regla, escuadra y lápiz, y no contiene "cerámica" ni "taza"

### Requirement: Anotarse por correo
Cada grupo en `#grupos` SHALL tener un enlace `mailto:` a `taller@saxa.xyz` con
asunto y cuerpo prellenados y codificados (`encodeURIComponent`), y el correo
SHALL mostrarse también como texto copiable junto al botón. `#contacto` SHALL
usar `taller@saxa.xyz`.

#### Scenario: Mailto por grupo
- **WHEN** se inspeccionan los enlaces de los grupos
- **THEN** cada uno es `mailto:taller@saxa.xyz?subject=…` con el horario del grupo en el asunto, y no existe `hola@tallerdesasha.com` en la página

#### Scenario: Correo como texto
- **WHEN** se lee `#grupos` y `#contacto`
- **THEN** la dirección `taller@saxa.xyz` aparece como texto visible

### Requirement: Cita de cierre completa
Justo antes de `#contacto`, la página SHALL mostrar como epígrafe la cita de
Leo Oyola ("La canción que cada uno tiene adentro") completa, atribuida y
enlazada, legible en móvil (sin desborde horizontal).

#### Scenario: Cita
- **WHEN** se lee el elemento inmediatamente anterior a `#contacto`
- **THEN** es un `<blockquote>` con el texto íntegro desde "Escribir es como escuchar un cover" hasta "es escribir", con atribución y enlace

#### Scenario: Móvil
- **WHEN** el ancho de pantalla es 360 px
- **THEN** la cita ajusta líneas sin scroll horizontal
