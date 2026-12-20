# Proposal

## Why

Hoy "Anotarme" son dos formularios `mailto:`: la inscripción existe solo si la
persona manda el correo desde su cliente. Si no tiene cliente configurado, o no
manda el mensaje, el intento se pierde y del lado del taller no queda registro
de nada. Se reemplaza por un formulario que pide el correo y lo registra del
lado nuestro: un Worker sin estado en Cloudflare (la zona ya proxya
`taller.saxa.xyz` y Email Routing ya está activo) guarda cada inscripción en
D1 y avisa a `taller@saxa.xyz`.

## What Changes

- Los dos formularios popover de `#contacto` ganan el campo "Tu correo"
  (`input type="email"`, requerido) y hacen POST `application/x-www-form-urlencoded`
  a `/api/anotarme`: misma origen, sin CORS, sin JavaScript (el sitio sigue
  siendo HTML y CSS).
- Worker nuevo (`worker/`, Cloudflare Workers) en la ruta
  `taller.saxa.xyz/api/*`: valida plan y grupo contra el catálogo, el formato
  del correo y los tamaños; rechaza el campo trampa (honeypot) y orígenes
  ajenos; limita por IP; inserta la fila en D1 (`anotaciones`) y manda el
  aviso por correo (binding `send_email` de Email Routing) a `taller@saxa.xyz`.
- La respuesta del Worker es una página HTML propia del taller (éxito o
  error, sin JS), con enlace de vuelta: "Quedó registrada tu solicitud" con
  plan, grupo y el correo de la persona.
- El `mailto:` queda como recurso: `taller@saxa.xyz` sigue visible como texto
  en cada formulario, en "Cómo sigue" y en el pie.
- Checks `correo` y `planes` de `scripts/check-visual.mjs` y contratos de
  `ah` actualizados al nuevo action.
- El requisito "Anotarse por correo" del cambio `identidad-visual-taller`
  (decisión "mecánica sin backend") queda reemplazado por esta capacidad; ese
  cambio sigue abierto con su tarea de archivo (`omb.18`).

## Capabilities

### New Capabilities

- `anotarse`: la inscripción al taller — formulario con correo, registro del
  lado del taller (Worker + D1), aviso por correo y páginas de respuesta.

### Modified Capabilities

## Impact

- Nuevo: `worker/` (handler, `wrangler.jsonc`, `schema.sql`, README con
  checklist de deploy), `tests/anotarme.test.ts`.
- Editados: `index.html` (formularios y copy de `#contacto`, "Cómo sigue",
  FAQ), `scripts/visual/checks-content.mjs` (`correo`, `planes`),
  `.espectacular/changes/anotarse-con-registro/` (contratos nuevos).
- Infra (deploy aparte, con autorización): crear la base D1, verificar el
  destino de Email Routing y publicar el route `taller.saxa.xyz/api/*`.
