## ADDED Requirements

### Requirement: Línea central: cambió el material, el oficio sigue
El hero SHALL mostrar el título "Taller de oficio con IA", la frase "Cambió el
material. El oficio sigue." y una pregunta que nombre el problema del visitante
("rehacer lo que salió mal"). SHALL dar ejemplos concretos de lo que se trae
(una planilla, un prompt, un script) y nombrar en lenguaje llano las tres
prácticas (definir cómo sabés que está bien, qué parte del trabajo se automatiza, anotar qué
probaste), sin explicar la metáfora madera → melamina, que vive en `#metodo`.
El sello del hero SHALL decir que no hace falta programar, y la línea de
horarios SHALL etiquetar el grupo de quienes programan y mostrar el precio
mensual ($200.000). El hero SHALL ofrecer una sola decisión: un botón primario
(anotarme) que abre el correo directo, y a su lado la fecha límite de
inscripción ("Inscripción hasta el 6 de enero") y el correo como texto. SHALL
no repetir la bio de quien coordina, un selector de audiencia, enlaces a otras
secciones ni la aclaración de consultoría: cada una vive en una sola sección.

#### Scenario: Hero
- **WHEN** se lee el hero
- **THEN** contiene el título, la frase, "rehacer lo que salió mal", los ejemplos "planilla", "prompt" y "script" y "no hace falta programar" en el sello; no contiene "cerámica", "taza", la credencial de quien coordina ni "consultoría" o "urgencia"; su único enlace es el botón primario `.cta`, que abre un `mailto:` a `taller@saxa.xyz`

#### Scenario: Horario de quienes programan
- **WHEN** se lee la línea de horarios del hero
- **THEN** el miércoles 19 hs aparece con "(para quienes programan)", el precio "$200.000", "Inscripción hasta el 6 de enero" y "taller@saxa.xyz"

### Requirement: Estructura de secciones y ids estables
La página SHALL tener, tras el hero, en este orden, las secciones `#metodo`,
`#encuentro`, `#sobre-mi`, `#grupos` (que contiene las tres tarjetas de
grupos juntas, la del miércoles 19 hs etiquetada "Para quienes programan todos
los días", sin precios), `#preguntas`, `#precio` (que contiene la subsección
`#clinica`), `#contacto` y `#empresas`. No SHALL existir una sección aparte para quienes
programan. Cada ancla SHALL tener `scroll-margin-top` para no quedar tapada por
el encabezado fijo.

#### Scenario: Orden e ids
- **WHEN** se listan los `id` de las secciones de `<main>` en orden
- **THEN** son `metodo`, `encuentro`, `sobre-mi`, `grupos`, `preguntas`, `precio`, `contacto`, `empresas`, `clinica` existe dentro de `precio`, `grupos` tiene tres tarjetas `.slot` sin ningún precio y no existe `#programan`

#### Scenario: Anclas visibles
- **WHEN** se inspecciona `styles.css`
- **THEN** las secciones ancla definen `scroll-margin-top` mayor o igual a la altura del encabezado

### Requirement: Menú de cuatro enlaces
El encabezado SHALL enlazar solo a `#grupos` ("Grupos"), `#preguntas`
("Preguntas"), `#precio` ("Precio") y `#contacto` ("Anotarme"), en ese orden,
en español y con el mismo vocabulario que los títulos de sección.

#### Scenario: Menú de cuatro enlaces
- **WHEN** se lee el `<nav>` del encabezado
- **THEN** tiene exactamente cuatro enlaces, a `#grupos`, `#preguntas`, `#precio` y `#contacto`, en ese orden

### Requirement: Precio al final, en dos planes
El costo SHALL vivir en la sección `#precio`, entre `#preguntas` y `#contacto`,
y no en `#grupos`. SHALL ofrecer dos tarjetas con su botón de correo: "1 mes"
($200.000: 4 encuentros de $50.000; enero tiene 3, $150.000) y "Plan de 3
meses" ($500.000: 12 encuentros, ahorro de $100.000 frente a pagar mes a mes,
a usar dentro de 14 semanas, pago único). La seña de $50.000 se descuenta del
total en ambos. El hero conserva solo "$200.000 por mes".

#### Scenario: Planes de precio
- **WHEN** se lee `#precio`
- **THEN** hay dos tarjetas ("1 mes" con $200.000 y "Plan de 3 meses" con 12 encuentros, $500.000, $100.000 de ahorro y 14 semanas), cada una con un `mailto:` "Quiero anotarme", y `#grupos` no muestra ningún precio

### Requirement: Reparto de metáforas por sección
La carpintería SHALL ser la identidad visual y el vocabulario de `#metodo`; el
taller literario SHALL describir en `#encuentro` la dinámica de cada
encuentro (ronda: alguien trae obra, se lee, el grupo devuelve, el coordinador
propone consignas). La cerámica SHALL no aparecer: una sola metáfora, la
carpintería, sostiene la página.

#### Scenario: Sin cerámica
- **WHEN** se buscan "cerámica" y "taza" en `index.html`
- **THEN** no aparecen en ninguna parte de la página

#### Scenario: Método como herramientas
- **WHEN** se lee la sección `#metodo`
- **THEN** hay exactamente tres tarjetas que nombran regla (lo que medís: datos y resultados), escuadra (procesos: qué es fijo y qué va a la IA) y lápiz (registro de decisiones)

### Requirement: Anotarse por correo
Cada grupo, en `#grupos`, SHALL tener un enlace `mailto:` a `taller@saxa.xyz` con
asunto y cuerpo prellenados y codificados (`encodeURIComponent`), y el correo
SHALL mostrarse también como texto copiable junto al botón. `#contacto` SHALL
usar `taller@saxa.xyz`.

#### Scenario: Mailto por grupo
- **WHEN** se inspeccionan los enlaces de los grupos
- **THEN** cada uno es `mailto:taller@saxa.xyz?subject=…` con el horario del grupo en el asunto, y no existe `hola@tallerdesasha.com` en la página

#### Scenario: Correo como texto
- **WHEN** se lee `#grupos` y `#contacto`
- **THEN** la dirección `taller@saxa.xyz` aparece como texto visible

### Requirement: Filtro y charla de dudas
`#empresas` SHALL aclarar que la consultoría es aparte del taller y que no sirve
para resolver una urgencia. El FAQ SHALL incluir "¿Cómo sé si es para mí?",
cuya respuesta dice también para quién no es y enlaza `#empresas`; no SHALL
existir una pregunta aparte "¿Para quién no es?". `#contacto` y esa respuesta
SHALL ofrecer un `mailto:` a `taller@saxa.xyz` con asunto "Quiero una charla de
15 min" codificado.

#### Scenario: Filtro visible
- **WHEN** se lee `#empresas` y el FAQ
- **THEN** `#empresas` contiene "consultoría" y "urgencia", y el FAQ tiene "¿Cómo sé si es para mí?" con un enlace a `#empresas` y ninguna pregunta "¿Para quién no es?"

#### Scenario: Charla de dudas
- **WHEN** se inspeccionan `#contacto` y `#preguntas`
- **THEN** ambos contienen un `mailto:` a `taller@saxa.xyz` con asunto codificado "Quiero una charla de 15 min"
