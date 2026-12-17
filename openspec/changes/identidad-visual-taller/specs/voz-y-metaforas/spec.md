## ADDED Requirements

### Requirement: Línea central: cambió el material, el oficio sigue
El hero SHALL mostrar el título "Taller de oficio con IA", la frase "Cambió el
material. El oficio sigue." y una pregunta que nombre el problema del visitante
("rehacer lo que hizo mal"). SHALL dar ejemplos concretos de lo que se trae
(una planilla, un prompt, un script) y nombrar en lenguaje llano las tres
prácticas (definir cómo sabés que está bien, qué le dejás a la IA, anotar qué
probaste), sin explicar la metáfora madera → melamina, que vive en `#metodo`.
El sello del hero SHALL decir que no hace falta programar, y la línea de
horarios SHALL etiquetar el grupo de quienes programan. Debajo de los
horarios SHALL ofrecer dos enlaces de audiencia: "Uso IA, no programo"
(`#grupos`) y "Programo todos los días" (`#programan`). SHALL tener un botón
primario (anotarme) y un enlace secundario (ver grupos), y debajo la
credencial de quien coordina (física en la Universidad de Buenos Aires, 10
años en desarrollo de software para sistemas financieros y científicos de I+D).

#### Scenario: Hero
- **WHEN** se lee el hero
- **THEN** contiene el título, la frase, "rehacer lo que hizo mal", los ejemplos "planilla", "prompt" y "script", los dos enlaces de audiencia a `#grupos` y `#programan`, "no hace falta programar" en el sello y la credencial de quien coordina; no contiene "cerámica" ni "taza", y tiene un solo botón primario `.cta`

#### Scenario: Horario de quienes programan
- **WHEN** se lee la línea de horarios del hero
- **THEN** el miércoles 19 hs aparece con "(para quienes programan)"

### Requirement: Estructura de secciones y ids estables
La página SHALL tener, en este orden, las secciones `#metodo`, `#encuentro`,
`#sobre-mi`, `#grupos` (que contiene las subsecciones `#precio` y `#clinica`),
`#programan` (el grupo para quienes programan todos los días),
`#preguntas`, `#contacto` y `#empresas`. El
encabezado SHALL enlazar a estas anclas y cada ancla SHALL tener
`scroll-margin-top` para no quedar tapada por el encabezado fijo.

#### Scenario: Orden e ids
- **WHEN** se listan los `id` de las secciones de `<main>` en orden
- **THEN** son `metodo`, `encuentro`, `sobre-mi`, `grupos`, `programan`, `preguntas`, `contacto`, `empresas`, y `precio` y `clinica` existen dentro de `grupos`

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

### Requirement: Anotarse por correo
Cada grupo, en `#grupos` y en `#programan`, SHALL tener un enlace `mailto:` a `taller@saxa.xyz` con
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
El hero SHALL aclarar en una línea que el taller no es consultoría ni resuelve
urgencias y enlazar `#empresas`. El FAQ SHALL incluir "¿Para quién no es?" y
"¿Cómo sé si es para mí?". `#contacto` y esa respuesta SHALL ofrecer un
`mailto:` a `taller@saxa.xyz` con asunto "Quiero una charla de 15 min"
codificado.

#### Scenario: Filtro visible
- **WHEN** se lee el hero y el FAQ
- **THEN** el hero contiene "consultoría" y "urgencia" y enlaza `#empresas`, y el FAQ tiene "¿Para quién no es?"

#### Scenario: Charla de dudas
- **WHEN** se inspeccionan `#contacto` y `#preguntas`
- **THEN** ambos contienen un `mailto:` a `taller@saxa.xyz` con asunto codificado "Quiero una charla de 15 min"
