# anotarse Specification

## Purpose
La capacidad `anotarse` define cómo una persona se anota al taller desde la
página y qué queda registrado del lado del taller, sin depender del cliente de
correo de quien se anota ni de JavaScript en el sitio.

## Requirements

### Requirement: Campo de correo en el formulario
Los formularios de anotación de `#contacto` SHALL pedir el correo de la
persona (`input type="email"` requerido, `autocomplete="email"`) junto al
grupo, el nombre y lo que quiero armar. Cada formulario SHALL llevar su plan
oculto y SHALL mostrar `taller@saxa.xyz` como texto para quien no pueda usar
el formulario.

#### Scenario: Formulario de anotación
- **WHEN** se inspecciona cada formulario popover de `#contacto`
- **THEN** tiene un `input type="email" name="correo"` requerido con
  `autocomplete="email"`, su plan oculto, los tres radios de grupo y muestra
  `taller@saxa.xyz` como texto

#### Scenario: Los dos formularios siguen siendo gemelos
- **WHEN** se comparan los dos formularios quitando plan, título y datos del
  plan
- **THEN** son iguales en todo lo demás (mismo action, mismos campos, mismas
  clases)

### Requirement: Envío sin JavaScript
Cada formulario SHALL enviar por POST `application/x-www-form-urlencoded` a
`/api/anotarme` sin JavaScript, y SHALL llevar un campo trampa (`name="empresa"`,
oculto para personas y visible para robots); la respuesta la muestra el Worker
en su propia página. `#grupos` SHALL seguir sin formularios ni enlaces de
acción.

#### Scenario: Action y trampa
- **WHEN** se inspecciona cada formulario popover de `#contacto`
- **THEN** tiene `action="/api/anotarme"` con `method="post"`, el campo trampa
  oculto `name="empresa"` y ningún `<script>`

### Requirement: Validación del envío
El endpoint `POST /api/anotarme` SHALL validar el plan y el grupo contra el
catálogo (1 mes; Plan de 3 meses — lunes 19 hs, miércoles 10 hs, miércoles
19 hs para quienes programan), el formato del correo y los tamaños de los
campos. Un campo que no valida SHALL responder 400 sin registrar nada. Si la
trampa viene llena, SHALL responder con la página de éxito sin registrar fila
ni mandar aviso.

#### Scenario: Inscripción válida
- **WHEN** llega un POST con plan y grupo del catálogo, nombre, correo válido
  y trampa vacía
- **THEN** responde 200 con la página de éxito, queda una fila en
  `anotaciones` con plan, grupo, nombre, correo, armar, fecha y estado
  "pendiente", y se manda el aviso a `taller@saxa.xyz`

#### Scenario: Envío trampa
- **WHEN** llega un POST con el campo trampa no vacío
- **THEN** responde la página de éxito pero no queda fila ni sale aviso

#### Scenario: Datos que no validan
- **WHEN** el plan o el grupo no están en el catálogo, el correo no es válido
  o un campo excede su tamaño
- **THEN** responde 400 con la página de error y no queda fila

### Requirement: Límite por IP, método y origen
Por IP SHALL admitirse a lo sumo 5 envíos en 10 minutos y el excedente SHALL
responder 429 sin registrar fila. `GET` SHALL responder 405 y un POST con
cabecera Origin o Referer de otro host SHALL responder 403, sin registrar
fila.

#### Scenario: Límite por IP
- **WHEN** una IP ya envió 5 formularios en los últimos 10 minutos
- **THEN** el siguiente POST responde 429 con la página de error y no queda
  fila

#### Scenario: Método y origen
- **WHEN** llega un GET a `/api/anotarme`, o un POST cuyo Origin o Referer
  nombra otro host
- **THEN** el GET responde 405 y el POST con origen ajeno responde 403, sin
  registrar fila

### Requirement: Re-anotación idempotente
Reenviar el formulario con el mismo correo y plan SHALL actualizar la fila
existente en vez de duplicarla: SHALL aumentar `intentos` en 1 y SHALL dejar
grupo, nombre y armar con lo último enviado. SHALL responder la página de
éxito indicando que ya estaba registrada, sin mandar un segundo aviso.

#### Scenario: Re-anotación igual
- **WHEN** la misma persona envía dos veces el mismo plan y grupo
- **THEN** queda una sola fila con `intentos` 2 y la fecha original, sale un
  solo aviso y la segunda respuesta dice que ya estaba registrada

#### Scenario: Cambio de grupo al re-anotarse
- **WHEN** la misma persona reenvía el mismo plan con otro grupo
- **THEN** la fila única queda con el último grupo y no se duplica

### Requirement: Límite de re-anotaciones
El correo SHALL normalizarse a minúsculas: la misma dirección con distinta
escritura (mayúsculas o minúsculas) SHALL ser la misma fila. Cuando la fila
llega a 10 intentos, un nuevo envío SHALL responder 429 sin actualizarla.

#### Scenario: Mismas mayúsculas, misma fila
- **WHEN** la misma persona reenvía con el correo en MAYÚSCULAS
- **THEN** queda una sola fila y la respuesta dice que ya estaba registrada

#### Scenario: Límite de re-anotaciones
- **WHEN** una fila ya acumula 10 intentos y llega otro envío igual
- **THEN** responde 429 con la página de error y la fila no cambia

### Requirement: Confirmación al visitante
En el primer registro de una persona, el Worker SHALL enviarle a su correo,
a través del relay de correo de la VM del taller (oracle-stream → OCI
SMTP), un correo desde `taller@saxa.xyz`
en multipart/alternative: texto plano y HTML responsive (plantilla MJML
precompilada). El asunto SHALL ser "Recibimos tu anotación", en un único
encoded-word RFC 2047 sin plegado (Gmail descarta asuntos con encoded words
plegadas; los caracteres que excedan la línea van en el cuerpo). El cuerpo
SHALL repetir plan y grupo, decir que se escribe cuando el grupo llega a 3
personas y ofrecer `taller@saxa.xyz`.

#### Scenario: Confirmación al visitante
- **WHEN** la primera inscripción de una persona queda registrada
- **THEN** le llega un correo desde `taller@saxa.xyz` con el asunto
  "Recibimos tu anotación" y el texto con plan y grupo

### Requirement: Confirmación best-effort e idempotente
El envío de la confirmación SHALL ser best-effort: si falla, la fila queda y
la página de éxito no cambia. Un reenvío idempotente SHALL NOT mandar una
segunda confirmación.

#### Scenario: Confirmación best-effort
- **WHEN** el envío SMTP falla en una primera inscripción válida
- **THEN** la fila queda registrada y la respuesta sigue siendo la página
  de éxito, sin cambios visibles

### Requirement: Páginas de confirmación y de error
La respuesta del Worker SHALL ser una página HTML propia del taller, en la
voz del sitio y sin JavaScript, con enlace de vuelta al inicio. La página de
éxito SHALL decir "Quedó registrada tu solicitud", repetir el plan y el grupo
elegidos y el correo de la persona, y decir que se avisa por correo cuando el
grupo llega a 3 personas. La página de error SHALL decir qué corregir y
ofrecer escribir a `taller@saxa.xyz`.

#### Scenario: Página de éxito
- **WHEN** se lee la respuesta de un envío válido
- **THEN** contiene "Quedó registrada tu solicitud", el plan, el grupo, el
  correo de la persona, el enlace al inicio y ningún `<script>`

#### Scenario: Página de error
- **WHEN** el envío no valida o supera el límite
- **THEN** la página de error nombra `taller@saxa.xyz` y enlaza al inicio

### Requirement: Aviso por correo al taller
Cada inscripción registrada (trampa no cuenta) SHALL disparar un correo a
`taller@saxa.xyz` con asunto "Nueva anotación: <plan> · <grupo>" y cuerpo con
nombre, correo, lo que quiere armar y la fecha. Si el aviso falla, la
inscripción SHALL seguir registrada y la respuesta SHALL seguir siendo la
página de éxito.

#### Scenario: Aviso enviado
- **WHEN** se registra una inscripción
- **THEN** sale un correo a `taller@saxa.xyz` cuyo asunto incluye plan y
  grupo y cuyo cuerpo incluye el nombre y el correo de la persona

#### Scenario: Aviso que falla
- **WHEN** el envío del aviso falla
- **THEN** la respuesta sigue siendo la página de éxito y la fila quedó
  registrada
