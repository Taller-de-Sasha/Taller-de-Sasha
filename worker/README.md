# Worker de anotaciones — `/api/anotarme`

POST del formulario "Anotarme" de `index.html` (sin JavaScript en el sitio):
valida, registra la fila en D1 (`anotaciones`) y avisa a `taller@saxa.xyz` con
el binding `send_email` de Email Routing. La respuesta es una página HTML del
propio Worker (éxito o error) con enlace de vuelta.

Espec: `openspec/changes/anotarse-con-registro/specs/anotarse/spec.md`.
Tests: `tests/anotarme.test.ts` (stubs de D1 y de aviso, sin Miniflare).

## Checklist de deploy (HITL)

1. `wrangler login`
2. `wrangler d1 create anotaciones` → copiar el `database_id` que imprime a
   `worker/wrangler.jsonc` (hoy dice `POR-COMPLETAR`).
3. `wrangler d1 execute anotaciones --remote --file schema.sql`
4. Cloudflare → Email Routing: que `taller@saxa.xyz` esté como destino
   verificado (lo está: los MX de la zona ya son `route*.mx.cloudflare.net`).
   El binding `NOTIFICACIONES` manda solo a ese destino.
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
  `wrangler d1 execute anotaciones --remote --command "select id, created_at, plan, grupo, nombre, correo, armar, estado from anotaciones order by id desc limit 20"`
- Marcar confirmada una anotación:
  `wrangler d1 execute anotaciones --remote --command "update anotaciones set estado = 'confirmada' where id = N"`
- Rollback: `wrangler delete` quita el route y el sitio queda como hoy (el
  `mailto:` como texto de reserva ya está en cada formulario).
