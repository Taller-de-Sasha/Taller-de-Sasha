# boletin Specification

## Purpose
La capacidad `boletin` define cómo alguien deja su correo desde el blog para
recibir los posts, y qué queda registrado del lado del taller, reusando la
misma mecánica sin JavaScript y sin duplicados de `anotarse`.

## Requirements

### Requirement: Formulario del boletín en el blog
Las páginas del blog (cada post y el índice) SHALL ofrecer el formulario
"Cada post, por correo": POST `application/x-www-form-urlencoded` a
`/api/suscribirme` sin JavaScript, con el correo requerido
(`input type="email"`, `autocomplete="email"`), el nombre opcional, el campo
trampa (`name="empresa"`, oculto) y `taller@saxa.xyz` como texto de reserva.
SHALL no agregar `<script>` al blog.

#### Scenario: Formulario en el blog
- **WHEN** se renderiza una página de post o el índice del blog
- **THEN** contiene el formulario con `action="/api/suscribirme"`, el input de
  correo requerido, el campo trampa, `taller@saxa.xyz` como texto y ningún
  `<script>`

### Requirement: El Worker registra la suscripción
`POST /api/suscribirme` SHALL validar el formato y el tamaño del correo y el
nombre (opcional), con los mismos límites que `anotarme`: campo trampa sin
registrar nada, origen ajeno 403, `GET` 405, 5 envíos por IP en 10 minutos.
SHALL existir una sola fila por correo (índice único): un reenvío SHALL sumar
1 en `intentos`, SHALL dejar el nombre con lo último enviado y SHALL responder
que ya estaba registrada, sin mandar un segundo aviso. A los 10 intentos SHALL
responder 429 sin actualizar.

#### Scenario: Suscripción válida
- **WHEN** llega un POST con correo válido y trampa vacía
- **THEN** responde 200 con la página de éxito, queda una fila en
  `suscripciones_boletin` con correo, nombre (o vacío), fecha e intentos 1, y
  sale el aviso a `taller@saxa.xyz`

#### Scenario: Re-suscripción idempotente
- **WHEN** el mismo correo se suscribe dos veces
- **THEN** queda una sola fila con `intentos` 2, sale un solo aviso y la
  segunda respuesta dice que ya estaba registrada

#### Scenario: Suscripción que no valida
- **WHEN** el correo no es válido o el nombre excede su tamaño
- **THEN** responde 400 con la página de error y no queda fila

#### Scenario: Límite y origen
- **WHEN** una IP ya envió 5 formularios en 10 minutos, o llega un GET, o un
  POST con origen ajeno
- **THEN** responde 429, 405 y 403 respectivamente, sin registrar fila

### Requirement: Confirmación al suscriptor
En la primera suscripción, el Worker SHALL enviarle al suscriptor un correo
desde `taller@saxa.xyz` (SMTP de OCI Email Delivery, 465 TLS) en
multipart/alternative (texto plano más versión HTML responsive, plantilla
MJML precompilada) con asunto "Recibimos tu suscripción al boletín" (sin
plegado: un único encoded-word), el correo repetido y un camino de baja
(escribir a `taller@saxa.xyz`). SHALL NOT prometer envío automático de posts.

#### Scenario: Confirmación al suscriptor
- **WHEN** la primera suscripción de un correo queda registrada
- **THEN** le llega desde `taller@saxa.xyz` el correo "Recibimos tu
  suscripción al boletín" con el correo repetido y el camino de baja

### Requirement: Confirmación del boletín best-effort e idempotente
El envío SHALL ser best-effort: si falla, la fila queda y la página de éxito
no cambia. Una re-suscripción SHALL NOT mandar una segunda confirmación.

#### Scenario: Confirmación del boletín best-effort
- **WHEN** el envío SMTP falla en una primera suscripción válida
- **THEN** la fila queda registrada y la respuesta sigue siendo la página
  de éxito

### Requirement: Páginas del boletín
La página de éxito del boletín SHALL decir "Quedaste suscripta al boletín"
(repetir el correo) o, si ya estaba registrada, "Tu suscripción ya estaba
registrada", y SHALL decir que se avisa por correo cuando hay un post nuevo
(sin prometer envío automático del post). La página de error SHALL ser la
misma que la de `anotarme`, que ofrece escribir a `taller@saxa.xyz`.

#### Scenario: Página de éxito del boletín
- **WHEN** se lee la respuesta de una suscripción válida
- **THEN** contiene "Quedaste suscripta al boletín", el correo de la persona y
  el enlace de vuelta al inicio

#### Scenario: Página de re-suscripción
- **WHEN** el correo ya estaba registrado
- **THEN** la respuesta contiene "ya estaba registrada" y el enlace de vuelta
