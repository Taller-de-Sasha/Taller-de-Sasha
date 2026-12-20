# Tasks

## 1. Pruebas primero (RED)

- [ ] 1.1 `tests/anotarme.test.ts`: los casos del spec (inscripción válida con fila y aviso, trampa sin fila, 400 por plan/grupo/correo/tamaño, 429 por límite, 405 en GET, 403 con origen ajeno, aviso que falla) contra el handler con stubs de D1 y `send_email`; falla hoy porque `worker/` no existe.
- [ ] 1.2 Contratos TOML de `ah` para los escenarios automatizables de la capacidad `anotarse` (páginas de respuesta y formulario → checks `correo`/`planes` + vitest); `ah check --changes anotarse-con-registro` en rojo por los checks viejos.

## 2. Worker (GREEN)

- [ ] 2.1 `worker/src/index.js`: handler puro (catálogo, validación, honeypot, límite por IP con D1, INSERT, aviso best-effort, páginas de éxito/error) y `fetch` por defecto con passthrough a la origen para rutas ajenas.
- [ ] 2.2 `worker/schema.sql` (tabla `anotaciones`) y `worker/wrangler.jsonc` (binding `DB` de D1, binding `NOTIFICACIONES` `send_email` con `destination_address`, route `taller.saxa.xyz/api/*`).
- [ ] 2.3 `worker/README.md`: checklist de deploy HITL (wrangler login, `d1 create` + migración, verificar destino de Email Routing, `wrangler deploy`, POST de prueba, qué mirar si el aviso no llega).

## 3. Página y checks (GREEN)

- [ ] 3.1 `index.html`: los dos formularios con "Tu correo", campo trampa y `action="/api/anotarme"`; la línea de reserva con `taller@saxa.xyz` como texto; "Cómo sigue" dice que se completa el formulario con el correo y que se avisa cuando el grupo llega a 3.
- [ ] 3.2 `scripts/visual/checks-content.mjs`: `correo` y `planes` piden el POST a `/api/anotarme`, el `input type="email"` y la trampa; la comparación de gemelos sigue pasando.
- [ ] 3.3 Releer `#contacto`, FAQ y flyer por menciones de "mandás el mensaje" o "se abre tu correo"; la voz pasa `sin-personificar`.

## 4. Verificación (REFACTOR)

- [ ] 4.1 `vitest run` y `node scripts/check-visual.mjs` en verde.
- [ ] 4.2 `ah check` (y con el overlay del cambio) y `openspec validate anotarse-con-registro --strict` en verde.
- [ ] 4.3 Issue en `bd` para el deploy HITL (D1 + route + Email Routing), commit local; push y deploy con autorización explícita.
