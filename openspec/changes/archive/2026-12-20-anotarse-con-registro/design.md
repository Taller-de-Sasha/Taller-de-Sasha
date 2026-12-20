# Design

## Context

Sitio estático sin JS (GitHub Pages `taller.saxa.xyz` detrás de Cloudflare).
DNS verificado (2026-12-20): los A de `taller.saxa.xyz` son IPs de proxy de
Cloudflare y los MX de `saxa.xyz` son `route*.mx.cloudflare.net` (Email
Routing activo). Los formularios hoy son `mailto:` — decisión "mecánica sin
backend" del cambio `identidad-visual-taller`, que este cambio reemplaza.
Decisiones ya tomadas con Sasha: registro en D1, aviso por correo, página de
respuesta servida por el Worker (sitio sigue sin JS) y preparación completa
con deploy posterior autorizado aparte.

## Goals / Non-Goals

**Goals:**

- Que cada intento de anotación deje registro del lado del taller (D1) y un
  aviso en `taller@saxa.xyz`.
- Mantener el sitio en HTML y CSS puros: el POST es el mecanismo nativo de los
  formularios.
- Cero dependencias nuevas en npm y una suite que sigue corriendo en un
  segundo (stubs en vez de Miniflare).

**Non-Goals:**

- Confirmación automática a la persona que se anota (la respuesta la da
  Sasha a mano cuando confirma el grupo).
- Deduplicación automática de anotaciones repetidas.
- Panel de administración (se lee con `wrangler d1 execute` o el dashboard).
- Turnstile/CAPTCHA (requiere JS en el sitio).
- Retención y limpieza de datos (queda anotado en riesgos).

## Decisions

- **Worker en la ruta `taller.saxa.xyz/api/*`** (misma origen): el POST del
  formulario funciona sin JS y sin CORS; el resto del tráfico pasa de largo al
  origen (Pages). Alternativa descartada: backend aparte o servicio de
  formularios de terceros.
- **D1** para el registro: tabla `anotaciones` (`id`, `created_at`, `plan`,
  `grupo`, `nombre`, `correo`, `armar`, `ip`, `user_agent`,
  `estado` default `"pendiente"`). Lectura con
  `wrangler d1 execute anotaciones --remote --command "select ..."` o
  dashboard. Descartado KV (listar y leer es incómodo) y "solo correo"
  (quedaría sin archivo consultable).
- **Aviso por SMTP de OCI** (la misma ruta que la confirmación; el binding
  `send_email` quedó fuera: acoplado a Email Routing y con parseo MIME
  inestable — "text or html must have content" en producción con el mismo
  raw que antes funcionó; SMTP probado dos veces hoy)
  (`destination_address: taller@saxa.xyz`), gratis y ya activo en la zona.
  El aviso es best-effort: si falla, la fila ya quedó registrada y la
  respuesta no cambia.
- **Cero JS:** el Worker responde con su propia página (éxito/error) en vez
  de un `fetch` inline; un POST de formulario HTML navega a la respuesta, que
  es una página del taller con enlace de vuelta. Descartado el script inline:
  sería el primer JS del sitio, que hoy es una invarianta verificada por
  checks (`estructura`).
- **Anti-basura sin JS:** honeypot (`empresa`), catálogo cerrado de
  plan/grupo, formato y tamaños máximos (nombre 100, armar 300, correo 254),
  chequeo de Origin/Referer ajeno y límite de 5 envíos por IP en 10 minutos
  contando filas en D1. Orígenes propios: `taller.saxa.xyz`, `saxa.xyz`,
  `localhost:8765` (para `just serve`).
- **Handler puro inyectable:** `worker/src/index.js` exporta `handleAnotarme`
  (recibe `request` y `env` con `DB` y `SMTP`) y el `fetch` por
  defecto. Los tests llaman al handler con stubs de D1 y de SMTP;
  no hay Miniflare ni red en la suite.
- **JS simple, sin build:** módulo ES plano como el resto del repo (el
  runtime de Workers no necesita transpilar); cabeceras
  Purpose/Responsibilities/Rationale como en el resto de los archivos.

- **Idempotencia con contador:** índice único por (correo, plan) en
  `anotaciones` y por correo en `suscripciones_boletin`; el INSERT usa
  `ON CONFLICT DO UPDATE` que suma 1 en `intentos` y deja lo último enviado.
  Un pre-chequeo decide si sale aviso (solo la primera vez). El cap de 10
  intentos por fila acota la escritura repetida que el límite por IP (basado
  en filas) no ve una vez que existe la fila.
- **Generalización (FORMAS):** el worker lleva un registro de formas — ruta,
  tabla, campos, validación, upsert, aviso y página de éxito por forma — y un
  solo handler común. `/api/anotarme` y `/api/suscribirme` son dos entradas;
  agregar otra suscripción es una entrada nueva y una ruta, no un fork del
  handler.
- **Boletín en el blog:** el formulario vive en las plantillas
  (`scripts/blog/pages.mjs`, post e índice), reusando el patrón sin JS;
  check `blog-boletin` en `scripts/visual/checks-blog.mjs`.
- **Confirmación al visitante por SMTP de OCI:** el binding `send_email`
  solo llega a destinos verificados, no a visitantes. La API REST de OCI
  Email Delivery quedó bloqueada por IAM del tenancy (la policy con
  `email-family` sobre `'Default'/'All Domain Users'` no alcanzó al usuario
  de la clave; probado: senders/suppressions/sendEmail → 404
  NotAuthorizedOrNotFound). Se usa el camino ya probado de la sesión
  2026-12-11: credenciales SMTP de nivel usuario (sin IAM), TLS directo al
  465 con `cloudflare:sockets` (`worker/src/smtp.mjs`, diálogo testeado
  contra un socket falso de Web streams). Secrets: `OCI_SMTP_USER`,
  `OCI_SMTP_PASS` vía `wrangler secret put`.
- **MJML solo en build:** las confirmaciones van en multipart/alternative
  (texto + HTML responsive). El HTML sale de plantillas MJML
  (`worker/plantillas/*.mjml`) precompiladas a `worker/src/correos.mjs` con
  `npm run correos` (mjml como devDependency; el runtime del worker sigue
  sin dependencias). Los `{{placeholders}}` sobreviven la compilación y se
  interpolan con valores escapados (`esc()`); el texto plano nunca se escapa.
- **Entrega del boletín, fuera de alcance:** el envío directo a N
  suscriptores no existe (`send_email` solo llegaba al destino verificado y
  salió del worker; SMTP va correo por correo): los
  avisos de post nuevo los manda Sasha a mano (bcc) mientras no haya un
  servicio de envío. El formulario no promete envío automático del post.

## Risks / Trade-offs

- El route exige la zona proxyando el host (verificado por DNS) y que el
  deploy use el zone correcto; queda en el checklist de `worker/README.md`
  (HITL, fuera de este cambio).
- El `From` del aviso depende de la configuración de Email Routing; en el
  deploy hay que verificar que el correo llegue y ajustar si Cloudflare lo
  rechaza.
- Se guardan `ip` y `user_agent` (límite por IP y auditoría mínima). Ley
  25.326 / minimización: revisar retención cuando haya volumen; fuera de
  alcance acá.
- El honeypot filtra el spam básico; un ataque dirigido pide Turnstile, que
  requiere JS en el sitio — decisión para otro cambio si aparece.
- Dos envíos simultáneos con el mismo correo: ambos pasan el pre-chequeo y
  salen dos avisos para una fila (el índice único garantiza una sola fila).
  Raro y benigno; se acepta.
- El `Subject` del aviso se trocea en encoded-words de a 48 bytes de base64
  (RFC 2047): ningún encoded word supera los 75 caracteres de la línea.
- Los dos cambios (`identidad-visual-taller` y este) conviven abiertos; el
  requisito viejo "Anotarse por correo" queda reemplazado de facto y su
  archivo ya tiene tarea (`omb.18`).
