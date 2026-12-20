# Worker de formularios — `/api/anotarme` y `/api/suscribirme`

POST del formulario "Anotarme" de `index.html` y del formulario "Cada post,
por correo" del blog (sin JavaScript en el sitio): valida, registra la fila en
D1 (`anotaciones`, `suscripciones_boletin`) y avisa a `taller@saxa.xyz` por
SMTP de OCI (la ruta de la sesión 2026-12-11). La respuesta es una página
HTML del propio Worker (éxito o error) con enlace de vuelta.

**Idempotencia:** hay una fila por (correo, plan) en `anotaciones` y por
correo en `suscripciones_boletin` (índices únicos). Un reenvío no duplica:
actualiza la fila con lo último enviado y suma 1 en `intentos`; el aviso y
la confirmación salen solo la primera vez. A los 10 intentos de la misma
fila responde 429 (acota escrituras repetidas).

**Correo por relay en la VM de OCI:** en el primer registro, el worker
envía dos correos (aviso a `taller@saxa.xyz` y confirmación al visitante)
a través de `relay.saxa.xyz` — un túnel de Cloudflare hacia la VM
`oracle-stream`, donde un servicio mínimo (python3 puro,
`/opt/correo-relay/relay.py` + `correo-relay.service`) hace la sumisión
SMTP a OCI desde la red de Oracle.

Motivo: OCI acepta (SMTP 250) las submissions desde la red de Cloudflare
pero las pierde en la entrega, mientras que desde la VM llegan (A/B por
minuto, 2026-12-20). Las credenciales SMTP viven en
`/etc/correo-relay/env` de la VM; el worker solo conoce el endpoint y el
secreto compartido (`RELAY_URL` en vars, `RELAY_SECRET` como secret).
Best-effort: si el relay falla, el registro queda igual.

Las confirmaciones van en multipart/alternative (texto plano + HTML
responsive); los asuntos van cortos y sin plegado (Gmail descarta
encoded words plegadas). El HTML sale de plantillas MJML en `worker/plantillas/*.mjml`,
precompiladas a `worker/src/correos.mjs`:

```bash
npm run correos   # regenerar tras editar una plantilla; nunca editar correos.mjs a mano
```

Espec: `openspec/changes/anotarse-con-registro/specs/anotarse/spec.md`.
Tests: `tests/anotarme.test.ts` (stubs de D1 y de aviso, sin Miniflare).

## Checklist de deploy (HITL)

1. `wrangler login`
2. `wrangler d1 create anotaciones` → copiar el `database_id` que imprime a
   `worker/wrangler.jsonc` (hoy dice `POR-COMPLETAR`).
3. `wrangler d1 execute anotaciones --remote --file schema.sql`
4. Cloudflare → Email Routing: que `taller@saxa.xyz` esté como destino
   verificado (lo está: los MX de la zona ya son `route*.mx.cloudflare.net`).
   El aviso sale por el mismo SMTP de OCI (fila en D1 = registro duro).
5. `wrangler deploy` — publica el route `taller.saxa.xyz/api/*` sobre la zona
   `saxa.xyz` (el host ya está proxyado; verificado por DNS el 2026-12-20).
6. Prueba real:
   ```
   curl -i -X POST https://taller.saxa.xyz/api/anotarme \
     -H 'origin: https://taller.saxa.xyz' \
     --data 'plan=1 mes' --data 'grupo=Lunes 19 hs' \
     --data 'nombre=Prueba' --data 'correo=prueba@example.com' \
     --data 'armar=' --data 'empresa='
   ```
   Esperado: 200 con "Quedó registrada tu solicitud", fila en D1 y aviso en
   `taller@saxa.xyz`. Borrar la fila de prueba después
   (`delete from anotaciones where correo = 'prueba@example.com'`).
7. Si el aviso no llega: mirar el `From` (según configuración de Email
   Routing puede haber que ajustarlo), correr `wrangler tail` y reintentar.
   La fila queda registrada aunque el aviso falle.

## Operación

- Leer las anotaciones:
  `wrangler d1 execute anotaciones --remote --command "select id, created_at, plan, grupo, nombre, correo, armar, intentos, estado from anotaciones order by id desc limit 20"`
- Marcar confirmada una anotación:
  `wrangler d1 execute anotaciones --remote --command "update anotaciones set estado = 'confirmada' where id = N"`
- Leer las suscripciones del boletín:
  `wrangler d1 execute anotaciones --remote --command "select id, created_at, correo, nombre, intentos, estado from suscripciones_boletin order by id desc limit 50"`
- Dar de baja una suscripción:
  `wrangler d1 execute anotaciones --remote --command "update suscripciones_boletin set estado = 'baja' where id = N"`
- Rollback: `wrangler delete` quita el route y el sitio queda como hoy (el
  `mailto:` como texto de reserva ya está en cada formulario).
