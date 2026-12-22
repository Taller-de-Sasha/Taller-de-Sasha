## ADDED Requirements

### Requirement: Línea central: cambió el material, el oficio sigue
El hero SHALL mostrar el título "Taller de oficio con HIA", la frase "Cambió el
material. El oficio sigue." y una pregunta que nombre el problema del visitante
("rehacer lo que salió mal"). SHALL dar ejemplos concretos de lo que se trae
(una planilla, un prompt, un script) y nombrar en lenguaje llano las tres
prácticas (definir cómo sabés que está bien, qué parte del trabajo se automatiza, anotar qué
probaste), sin explicar la metáfora madera → melamina, que vive en `#metodo`.
El sello del hero SHALL decir que no hace falta programar, y la línea de
horarios SHALL etiquetar el grupo de quienes programan y mostrar el precio
mensual ($200.000). El hero SHALL ofrecer una sola decisión: un botón primario
(anotarme) que lleva a `#contacto`, el único lugar donde se actúa, y a su lado la fecha límite de
inscripción ("Inscripción hasta el 6 de enero") y el correo como texto. SHALL
no repetir la bio de quien coordina, un selector de audiencia, enlaces a otras
secciones ni la aclaración de consultoría: cada una vive en una sola sección.

#### Scenario: Hero
- **WHEN** se lee el hero
- **THEN** contiene el título, la frase, "rehacer lo que salió mal", los ejemplos "planilla", "prompt" y "script" y "no hace falta programar" en el sello; no contiene "cerámica", "taza", la credencial de quien coordina ni "consultoría" o "urgencia"; su único enlace es el botón primario `.cta`, que lleva a `#contacto`

#### Scenario: Horario de quienes programan
- **WHEN** se lee la línea de horarios del hero
- **THEN** el miércoles 19 hs aparece con "(para quienes programan)", el precio "$200.000", "Inscripción hasta el 6 de enero" y "taller@saxa.xyz"

### Requirement: Estructura de secciones y ids estables
La página SHALL tener, tras el hero, en este orden, las secciones `#metodo`,
`#encuentro`, `#sobre-mi`, `#grupos` (que contiene las tres tarjetas de
grupos juntas, la del miércoles 19 hs etiquetada "Para quienes programan todos
los días", solo informativa: sin precios, botones ni enlaces de correo),
`#preguntas`, `#contacto` ("Precio y anotarme") y `#empresas`. La Clínica de
Obra 1:1 SHALL describirse al final de `#grupos` (`#clinica`), sin precio,
botones ni enlaces de correo, y SHALL tener su tarjeta con precio y botón en
`#contacto`; SHALL NOT estar en el FAQ. No SHALL existir una sección aparte para quienes programan ni una aparte
para el precio. Cada ancla SHALL tener
`scroll-margin-top` para no quedar tapada por el encabezado fijo.

#### Scenario: Orden e ids
- **WHEN** se listan los `id` de las secciones de `<main>` en orden
- **THEN** son `metodo`, `encuentro`, `sobre-mi`, `grupos`, `preguntas`, `contacto`, `empresas`, `#clinica` está al final de `grupos`, `contacto` tiene su tarjeta de Clínica de Obra, `preguntas` no la menciona, `grupos` tiene tres tarjetas `.slot` sin precios ni `mailto:`, y no existen `#programan` ni `#precio`

#### Scenario: Anclas visibles
- **WHEN** se inspecciona `styles.css`
- **THEN** las secciones ancla definen `scroll-margin-top` mayor o igual a la altura del encabezado

### Requirement: Menú de tres enlaces
El encabezado SHALL enlazar solo a `#grupos` ("Grupos"), `#preguntas`
("Preguntas") y `#contacto` ("Precio y anotarme"), en ese orden, en español y
con el mismo vocabulario que los títulos de sección.

#### Scenario: Menú de tres enlaces
- **WHEN** se lee el `<nav>` del encabezado
- **THEN** tiene exactamente tres enlaces, a `#grupos`, `#preguntas` y `#contacto`, en ese orden

### Requirement: Precio y anotarse en un solo lugar
`#contacto` ("Precio y anotarme") SHALL ser el único lugar donde se actúa y
donde vive el costo. SHALL ofrecer dos tarjetas de plan: "1 mes" ($200.000: 4
encuentros de $50.000; enero tiene 3, $150.000) y "Plan de 3 meses" ($500.000:
12 encuentros, ahorro de $100.000 frente a pagar mes a mes, a usar dentro de 14
semanas, pago único) y una tarjeta de la Clínica de Obra 1:1 ($65.000 por
sesión, con enlace de correo). El botón de cada tarjeta SHALL abrir, sin JavaScript
(atributo `popover`), un formulario con la elección del grupo (lunes 19 hs,
miércoles 10 hs, miércoles 19 hs para quienes programan) y el nombre, cuyo envío
abre el correo con plan, grupo y nombre armados. La seña de $50.000 se descuenta
del total en ambos planes. El hero conserva solo "$200.000 por mes". Fondo
invertido (`--ink`).

#### Scenario: Planes de precio
- **WHEN** se lee `#contacto`
- **THEN** hay dos tarjetas ("1 mes" con $200.000 y "Plan de 3 meses" con 12 encuentros, $500.000, $100.000 de ahorro y 14 semanas), cada una con un botón que abre su formulario `popover`; los dos formularios son iguales salvo plan, título y asunto, son un diálogo con nombre (`role="dialog"` y `aria-labelledby`), llevan su plan oculto, las tres opciones de grupo con el foco inicial en la primera, el correo `taller@saxa.xyz` como texto y un `action` `mailto:taller@saxa.xyz`; `#grupos` no muestra ningún precio

### Requirement: Botón del hero en la primera pantalla
El botón principal del hero SHALL verse entero, sin scrollear, en un celular de
360×740. Para eso el hero SHALL ser corto: como máximo 115 palabras, sin repetir
lo que explica `#metodo`.

#### Scenario: Hero corto en móvil
- **WHEN** se cuentan las palabras visibles del hero
- **THEN** son 115 o menos

### Requirement: Saltar al contenido
El primer elemento del `<body>` SHALL ser un enlace "Saltar al contenido" que
lleva a `<main id="contenido">` y se muestra al recibir el foco del teclado.

#### Scenario: Saltar al contenido
- **WHEN** se inspecciona el comienzo del `<body>`
- **THEN** el primer elemento es `<a class="saltar" href="#contenido">`, `<main>` tiene `id="contenido"` y el CSS muestra `.saltar` con `:focus`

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

### Requirement: La IA es una herramienta, no una persona
El texto público (`index.html`, `llms.txt`, `flyer/mensaje-whatsapp.txt`, `flyer/mensaje-linkedin.txt` y los
posts, borradores incluidos) SHALL describir la IA como una herramienta que las
personas usan: la agencia va a las personas ("usás", "decidís", "revisás") y la
herramienta "genera" o "produce" un resultado. El texto SHALL NOT darle a la IA
un pronombre personal (ella, él) ni un nombre propio; ponerla como sujeto de un
verbo de pensar, sentir, comunicar, escribir o recordar (piensa, entiende, sabe,
decide, dice, responde, escribe, se acuerda, aprende, ayuda, propone);
dirigirse a ella ("le pedís", "le explicás"); ni llamarla con un rol humano o
una metáfora biológica (agente, asistente, copiloto, tutor, chatbot,
alucinación). "IA" SHALL seguir siendo el nombre corriente de la categoría, que
es como la nombra quien lee; la primera mención de un texto SHOULD ser
"herramientas de inteligencia artificial (IA)". Fuente: Bender e Inie, [How to
talk about "AI" without adding to the anthropomorphization](https://buttondown.com/maiht3k/archive/how-to-talk-about-ai-without-adding-to-the/).

#### Scenario: Sin personificar la IA
- **WHEN** se leen `index.html`, `llms.txt`, `flyer/mensaje-whatsapp.txt`, `flyer/mensaje-linkedin.txt` y `posts/*.md`
- **THEN** ninguna oración usa un rol humano para la IA (agente, asistente, copiloto, tutor, chatbot, alucinación), ni la pone, ni a un producto como ChatGPT o Claude, como sujeto de un verbo de pensar, sentir, comunicar, escribir o recordar (antes o después del verbo), ni se dirige a ella con "ella", "él", "le pedís" o "preguntale a la IA"

### Requirement: Anotarse por correo
La inscripción SHALL hacerse solo desde los formularios de `#contacto`, que
envían al correo `taller@saxa.xyz` el plan, el grupo y el nombre. El correo SHALL
mostrarse también como texto copiable junto al botón, para quien no tenga
cliente de correo. `#grupos` no SHALL tener botones ni enlaces `mailto:`.

#### Scenario: Un solo lugar para anotarse
- **WHEN** se inspecciona la página
- **THEN** `#contacto` tiene los formularios con `action` `mailto:taller@saxa.xyz`, `#grupos` no contiene ningún `mailto:` y no existe `hola@tallerdesasha.com`

#### Scenario: Correo como texto
- **WHEN** se lee `#contacto`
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
