# Tasks

## 1. Pruebas primero (RED)

- [x] 1.1 `tests/anotarme.test.ts`: los casos del spec (inscripción válida con fila y aviso, trampa sin fila, 400 por plan/grupo/correo/tamaño, 429 por límite, 405 en GET, 403 con origen ajeno, aviso que falla) contra el handler con stubs de D1 y `send_email`; falla hoy porque `worker/` no existe.
- [x] 1.2 Contratos TOML de `ah` para los escenarios automatizables de la capacidad `anotarse` (páginas de respuesta y formulario → checks `correo`/`planes` + vitest); `ah check --changes anotarse-con-registro` en rojo por los checks viejos.

## 2. Worker (GREEN)

- [x] 2.1 `worker/src/index.js`: handler puro (catálogo, validación, honeypot, límite por IP con D1, INSERT, aviso best-effort, páginas de éxito/error) y `fetch` por defecto con passthrough a la origen para rutas ajenas.
- [x] 2.2 `worker/schema.sql` (tabla `anotaciones`) y `worker/wrangler.jsonc` (binding `DB` de D1, binding `NOTIFICACIONES` `send_email` con `destination_address`, route `taller.saxa.xyz/api/*`).
- [x] 2.3 `worker/README.md`: checklist de deploy HITL (wrangler login, `d1 create` + migración, verificar destino de Email Routing, `wrangler deploy`, POST de prueba, qué mirar si el aviso no llega).

## 3. Página y checks (GREEN)

- [x] 3.1 `index.html`: los dos formularios con "Tu correo", campo trampa y `action="/api/anotarme"`; la línea de reserva con `taller@saxa.xyz` como texto; "Cómo sigue" dice que se completa el formulario con el correo y que se avisa cuando el grupo llega a 3.
- [x] 3.2 `scripts/visual/checks-content.mjs`: `correo` y `planes` piden el POST a `/api/anotarme`, el `input type="email"` y la trampa; la comparación de gemelos sigue pasando.
- [x] 3.3 Releer `#contacto`, FAQ y flyer por menciones de "mandás el mensaje" o "se abre tu correo"; la voz pasa `sin-personificar`.

## 4. Idempotencia y boletín (RED→GREEN, revisión Rule of 5)

- [x] 4.1 RED: tests de re-anotación idempotente (fila única por correo+plan, `intentos`, sin segundo aviso, cambio de grupo, mayúsculas, cap 10 → 429) y de `/api/suscribirme` (suscripción, nombre opcional, re-suscripción, trampa/400/429/405/403); fallan en HEAD porque el INSERT no tiene ON CONFLICT y el endpoint no existe.
- [x] 4.2 `worker/src/index.js`: registro FORMAS (ruta → tabla/campos/validación/upsert/aviso/página) con handler común; INSERT … ON CONFLICT con `intentos`, pre-chequeo para el aviso único, cap 10 por fila; RFC 2047 trozado (≤75 por encoded word).
- [x] 4.3 `worker/schema.sql`: `intentos` + `updated_at`, índices únicos (correo, plan) y (correo), tabla `suscripciones_boletin`.
- [x] 4.4 Formulario del boletín en `scripts/blog/pages.mjs` (post e índice) + CSS en `styles.css` + escenario `blog-boletin` en `scripts/visual/checks-blog.mjs`.
- [x] 4.5 Spec delta `boletin` + requisito "Re-anotación idempotente" en `anotarse`; design (FORMAS, idempotencia, entrega manual del boletín); contratos de `ah` nuevos; README con dedup y dos tablas.

## 6. Confirmación al visitante (RED→GREEN)

- [x] 6.1 RED: tests del diálogo SMTP (EHLO/AUTH PLAIN/MAIL/RCPT/DATA, RFC 2047, dot-stuffing) contra socket falso y de la confirmación (solo primer registro, best-effort) en `tests/smtp.test.ts`.
- [x] 6.2 `worker/src/smtp.mjs`: cliente SMTP sobre Web streams + adaptador `cloudflare:sockets` (import lazy); `rfc2047` se muda ahí y `index.js` lo reutiliza; multipart/alternative con HTML base64.
- [x] 6.3 `worker/src/index.js`: `confirmacion(campos)` en las dos formas con HTML de plantillas MJML (placeholders escapados); envío best-effort en la primera inserción si hay `env.SMTP`.
- [ ] 6.4 Secrets `OCI_SMTP_USER`/`OCI_SMTP_PASS` (de chezmoi `[data.oci_email]`, sin pasar por el transcript), deploy y probe de producción.
- [ ] 6.5 Spec deltas (`anotarse` + `boletin`): requisito de confirmación con escenarios (texto + HTML responsive); design con las decisiones (SMTP vs API bloqueada por IAM; MJML solo en build); README con los secrets y `npm run correos`; contratos de `ah`.

## 7. Verificación (REFACTOR)

- [x] 7.1 `vitest run` y `node scripts/check-visual.mjs` en verde.
- [x] 7.2 `ah check` (y con el overlay del cambio) y `openspec validate anotarse-con-registro --strict` en verde.
- [x] 7.3 Issue en `bd` para el deploy HITL (D1 + route + Email Routing), commit local; push y deploy con autorización explícita.
