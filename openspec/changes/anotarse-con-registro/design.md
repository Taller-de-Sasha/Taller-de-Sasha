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
- **Aviso con binding `send_email`** de Email Routing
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
  (recibe `request` y `env` con `DB` y `NOTIFICACIONES`) y el `fetch` por
  defecto. Los tests llaman al handler con stubs de D1 y de `send_email`;
  no hay Miniflare ni red en la suite.
- **JS simple, sin build:** módulo ES plano como el resto del repo (el
  runtime de Workers no necesita transpilar); cabeceras
  Purpose/Responsibilities/Rationale como en el resto de los archivos.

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
- Los dos cambios (`identidad-visual-taller` y este) conviven abiertos; el
  requisito viejo "Anotarse por correo" queda reemplazado de facto y su
  archivo ya tiene tarea (`omb.18`).
